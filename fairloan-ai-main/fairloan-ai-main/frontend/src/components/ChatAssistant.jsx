import React, { useState, useRef, useEffect } from 'react';
import { explainService } from '../services/api';
import { Send, Bot, User, Sparkles } from 'lucide-react';

const ChatAssistant = ({ loanInfo, explanation }) => {
    const [messages, setMessages] = useState([
        { role: 'assistant', content: "Hi there! I'm your FairLoan AI Assistant. Do you have any questions about this decision or how your metrics affected it?" }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userMsg = input.trim();
        setInput('');
        const newMessages = [...messages, { role: 'user', content: userMsg }];
        setMessages(newMessages);
        setLoading(true);

        try {
            // Only send the conversation history (excluding the first greeting to save tokens if we want, but fine to send all)
            const apiMessages = newMessages.map(m => ({ role: m.role, content: m.content }));
            const response = await explainService.chat(apiMessages, loanInfo, explanation);
            
            setMessages([...newMessages, { role: 'assistant', content: response.data.reply }]);
        } catch (error) {
            console.error(error);
            setMessages([...newMessages, { role: 'assistant', content: "I'm sorry, I'm having trouble connecting to the AI server right now." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 flex flex-col h-[500px]">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-indigo-50 rounded-t-3xl">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-md">
                        <Sparkles size={20} />
                    </div>
                    <div>
                        <h3 className="font-black text-indigo-950">AI Explainability Assistant</h3>
                        <p className="text-xs font-bold text-indigo-700">Powered by Google Gemini Flash</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-slate-800 text-white' : 'bg-indigo-100 text-indigo-700'}`}>
                            {msg.role === 'user' ? <User size={16} /> : <Bot size={18} />}
                        </div>
                        <div className={`p-4 rounded-2xl max-w-[80%] text-sm font-medium leading-relaxed shadow-sm ${msg.role === 'user' ? 'bg-slate-800 text-white rounded-tr-sm' : 'bg-white border border-slate-200 text-slate-700 rounded-tl-sm'}`}>
                            {msg.content}
                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0 text-indigo-700">
                            <Bot size={18} />
                        </div>
                        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm rounded-tl-sm flex gap-1 items-center">
                            <div className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce"></div>
                            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                            <div className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSubmit} className="p-4 border-t border-slate-100 bg-white rounded-b-3xl flex gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about your SHAP metrics or decision..."
                    className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition-all font-medium text-sm"
                    disabled={loading}
                />
                <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    className="p-3 bg-indigo-600 text-white rounded-xl shadow-md hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                    <Send size={20} />
                </button>
            </form>
        </div>
    );
};

export default ChatAssistant;
