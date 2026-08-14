const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const { v4: uuidv4 } = require('uuid');
const axios = require('axios');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI('AIzaSyCrACi_G-Gzqg0J2BVH50ZyUVH1yV36uR8');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5000;
const PYTHON_API = 'http://127.0.0.1:5001';

// Initialize SQLite
const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) console.error("Error opening database " + err.message);
    else {
        // Users table
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            username TEXT UNIQUE,
            password TEXT,
            role TEXT,
            bank TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (!err) {
                // Seed default admin
                db.get(`SELECT * FROM users WHERE username = 'admin'`, (err, row) => {
                    if (!err && !row) {
                        const adminId = "USR-" + uuidv4().substring(0, 8).toUpperCase();
                        db.run(`INSERT INTO users (id, username, password, role) VALUES (?, ?, ?, ?)`,
                            [adminId, 'admin', 'admin123', 'ADMIN']);
                    }
                });
            }
        });

        // Applications table
        db.run(`CREATE TABLE IF NOT EXISTS applications (
            id TEXT PRIMARY KEY,
            userId TEXT,
            data TEXT,
            prediction TEXT,
            probability REAL,
            risk TEXT,
            mitigation_active INTEGER,
            bank TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            // Backward compatibility: add bank column if it doesn't exist
            if (!err) {
                db.run(`ALTER TABLE applications ADD COLUMN bank TEXT`, (alterErr) => {
                    // Ignore error if column already exists
                });
            }
        });
        
        db.run(`CREATE TABLE IF NOT EXISTS feedback (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            applicationId TEXT,
            comments TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
    }
});

// --- ROUTES ---

// Auth endpoints
app.post('/api/auth/register', (req, res) => {
    const { username, password, role, bank } = req.body;
    if (!username || !password || !role) {
        return res.status(400).json({ error: "Missing required fields" });
    }
    if (role === 'ADMIN') {
        return res.status(403).json({ error: "Admin registration is not allowed" });
    }
    if (role === 'LENDER' && !bank) {
        return res.status(400).json({ error: "Lenders must specify a bank" });
    }

    const userId = "USR-" + uuidv4().substring(0, 8).toUpperCase();
    db.run(`INSERT INTO users (id, username, password, role, bank) VALUES (?, ?, ?, ?, ?)`,
        [userId, username, password, role, bank || null],
        function(err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    return res.status(409).json({ error: "Username already exists" });
                }
                return res.status(500).json({ error: err.message });
            }
            res.status(201).json({ id: userId, username, role, bank });
        }
    );
});

app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    
    db.get(`SELECT id, username, role, bank FROM users WHERE username = ? AND password = ?`, [username, password], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(401).json({ error: "Invalid username or password" });
        res.json(row);
    });
});


// Submit new loan application
app.post('/api/loan/apply', async (req, res) => {
    try {
        const userId = req.body.userId || 'anonymous';
        const bank = req.body.bank;
        const applicationData = req.body.data;
        
        // 1. Call python model microservice
        const modelResponse = await axios.post(`${PYTHON_API}/predict`, applicationData);
        const { prediction, probability, risk, mitigation_active } = modelResponse.data;
        
        // 2. Save to db
        const appId = "APP-" + uuidv4().substring(0, 8).toUpperCase();
        
        db.run(`INSERT INTO applications (id, userId, data, prediction, probability, risk, mitigation_active, bank) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [appId, userId, JSON.stringify(applicationData), prediction, probability, risk, mitigation_active ? 1 : 0, bank],
            function(err) {
                if (err) return res.status(500).json({ error: err.message });
                res.status(201).json({ applicationId: appId, prediction, probability, risk });
            }
        );
    } catch (error) {
        console.error("AI Model error:", error.message);
        res.status(500).json({ error: "Failed to process application via AI model" });
    }
});

// Simulate loan application (No DB save)
app.post('/api/loan/simulate', async (req, res) => {
    try {
        const applicationData = req.body;
        // Call python model microservice
        const modelResponse = await axios.post(`${PYTHON_API}/predict`, applicationData);
        res.json(modelResponse.data);
    } catch (error) {
        console.error("AI Model error:", error.message);
        res.status(500).json({ error: "Failed to simulate application" });
    }
});

// Get specific application status
app.get('/api/loan/status/:id', (req, res) => {
    db.get(`SELECT * FROM applications WHERE id = ?`, [req.params.id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(404).json({ error: "Not found" });
        res.json({
            id: row.id,
            prediction: row.prediction,
            probability: row.probability,
            risk: row.risk,
            data: JSON.parse(row.data),
            mitigation_active: !!row.mitigation_active,
            timestamp: row.timestamp
        });
    });
});

// Get local explanation
app.get('/api/explain/local/:id', (req, res) => {
    db.get(`SELECT * FROM applications WHERE id = ?`, [req.params.id], async (err, row) => {
        if (err || !row) return res.status(404).json({ error: "App not found" });
        try {
            const expRes = await axios.post(`${PYTHON_API}/explain/local`, JSON.parse(row.data));
            res.json({ ...expRes.data, decision: row.prediction });
        } catch (e) {
            res.status(500).json({ error: "Failed to get explanation" });
        }
    });
});

// Global metrics and Admin routes map directly to Python
app.get('/api/admin/applications', (req, res) => {
    const bank = req.query.bank;
    if (bank) {
        db.all(`SELECT * FROM applications WHERE bank = ? ORDER BY timestamp DESC`, [bank], (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        });
    } else {
        db.all(`SELECT * FROM applications ORDER BY timestamp DESC`, [], (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        });
    }
});

app.get('/api/explain/global', async (req, res) => {
    try {
        const expRes = await axios.get(`${PYTHON_API}/explain/global`);
        res.json(expRes.data);
    } catch (e) {
        res.status(500).json({ error: "Failed to get global explanation" });
    }
});

app.get('/api/fairness/metrics', async (req, res) => {
    try {
        const expRes = await axios.get(`${PYTHON_API}/fairness/metrics`);
        res.json(expRes.data);
    } catch (e) {
        res.status(500).json({ error: "Failed to get fairness metrics" });
    }
});

app.post('/api/fairness/mitigate', async (req, res) => {
    try {
        const expRes = await axios.post(`${PYTHON_API}/fairness/mitigate`, req.body);
        res.json(expRes.data);
    } catch (e) {
        res.status(500).json({ error: "Failed to toggle mitigation" });
    }
});

app.post('/api/feedback', (req, res) => {
    const { applicationId, comments } = req.body;
    db.run(`INSERT INTO feedback (applicationId, comments) VALUES (?, ?)`, [applicationId, comments], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Feedback submitted" });
    });
});

app.post('/api/chat', async (req, res) => {
    try {
        const { messages, loanInfo, explanation } = req.body;
        
        const systemPrompt = `You are a helpful, empathetic, and professional AI assistant for FairLoan AI.
The student applicant is asking questions about their recent loan application decision.
Here is their application data and decision: ${JSON.stringify(loanInfo)}
Here is the machine learning SHAP explanation (impact of each feature): ${JSON.stringify(explanation)}

Your goal is to explain why they were approved or rejected in simple, friendly terms based ONLY on this data. If they ask about sensitive attributes (like gender, caste, religion, state), reassure them these are used strictly for fairness auditing and bias mitigation (we actively track Demographic Parity and Equal Opportunity), not to penalize them. Suggest actionable steps to improve based on the counterfactuals provided in the explanation data. Keep responses relatively concise and very supportive.`;

        let formattedPrompt = `System Instructions:\n${systemPrompt}\n\nContext: Answer the user's latest question based on the explanation provided.\n\nConversation so far:\n`;
        messages.forEach(m => {
            formattedPrompt += `${m.role.toUpperCase()}: ${m.content}\n`;
        });

        const model = genAI.getGenerativeModel({ 
            model: "gemini-flash-latest"
        });

        const result = await model.generateContent(formattedPrompt);

        res.json({ reply: result.response.text() });
    } catch (error) {
        console.error("OpenAI Error:", error.message);
        res.status(500).json({ error: "Failed to connect to AI assistant" });
    }
});

app.get('/api/admin/feedback', (req, res) => {
    db.all(`SELECT * FROM feedback ORDER BY timestamp DESC`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.listen(PORT, () => {
    console.log(`Node API Server running on port ${PORT}`);
});
