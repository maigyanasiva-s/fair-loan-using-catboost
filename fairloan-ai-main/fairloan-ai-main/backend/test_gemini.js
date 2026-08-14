const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI('AIzaSyCrACi_G-Gzqg0J2BVH50ZyUVH1yV36uR8');
const models = ['gemini-flash-latest', 'gemini-pro-latest', 'gemini-1.5-flash'];

async function testModels() {
    for (const modelName of models) {
        try {
            console.log("Testing:", modelName);
            const model = genAI.getGenerativeModel({ model: modelName });
            const res = await model.generateContent("Say hello");
            console.log("Success:", modelName, "->", res.response.text().trim());
            return;
        } catch (e) {
            console.error("Failed:", modelName, e.message);
        }
    }
}
testModels();
