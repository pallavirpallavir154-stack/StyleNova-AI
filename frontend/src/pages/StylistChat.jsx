import React, { useState, useRef, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Sparkles, Send, Bot, User as UserIcon } from 'lucide-react';

export default function StylistChat() {
  const { token, user } = useSelector((state) => state.auth);
  
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "🌟 Welcome to StyleNova AI Stylist! I am your personal grooming, skin health, and fashion branding advisor. Ask me anything about outfit color matches, skincare ingredients, or preparing for interview appearances! How can I assist you today? ✨"
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [sending, setSending] = useState(false);
  
  const messagesEndRef = useRef(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || sending) return;

    const userMsg = inputMessage;
    setInputMessage('');
    setMessages(prev => [...prev, { sender: 'user', text: userMsg }]);
    setSending(true);

    try {
      const historyPayload = messages.map(m => ({
        role: m.sender === 'bot' ? 'model' : 'user',
        parts: [m.text]
      }));

      const res = await fetch('/api/chatbot/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          message: userMsg,
          history: historyPayload
        })
      });

      if (!res.ok) throw new Error("Chat companion offline");
      const data = await res.json();
      setMessages(prev => [...prev, { sender: 'bot', text: data.response }]);
    } catch (err) {
      setMessages(prev => [...prev, { 
        sender: 'bot', 
        text: "⚠️ System connection issues. I can recommend trying standard skincare layering (Cleanser -> Toner -> Serum -> Cream) or wearing neutral Navy Blue/Grey colors for career interviews. Let me know if you have other questions!" 
      }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 flex flex-col h-[82vh]">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">AI Personal Stylist Chat</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Converse with StyleNova AI about beauty tips, color compatibility, and wardrobe coordination.</p>
      </div>

      {/* Messages Board Container */}
      <div className="flex-grow flex flex-col justify-between rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark overflow-hidden relative shadow-glass-light dark:shadow-glass-dark">
        {/* Background Sparkle Orb */}
        <div className="absolute top-1/3 left-1/3 w-72 h-72 bg-luxury-purple/5 rounded-full filter blur-[80px] pointer-events-none"></div>
        
        {/* Thread */}
        <div className="flex-grow p-6 overflow-y-auto space-y-4">
          {messages.map((msg, idx) => {
            const isBot = msg.sender === 'bot';
            return (
              <div 
                key={idx} 
                className={`flex gap-3 max-w-xl ${isBot ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
              >
                {/* Icon */}
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 border ${
                  isBot 
                    ? 'bg-gradient-to-tr from-luxury-purple to-luxury-pink text-white border-transparent shadow-neon' 
                    : 'bg-luxury-purple/20 text-luxury-purple border-luxury-purple/20'
                }`}>
                  {isBot ? <Bot className="w-4 h-4" /> : <UserIcon className="w-4 h-4" />}
                </div>

                {/* Bubble */}
                <div className={`p-4 rounded-3xl text-sm leading-relaxed ${
                  isBot 
                    ? 'bg-white/50 border border-luxury-purple/5 dark:bg-white/5 dark:border-white/5 text-slate-800 dark:text-slate-200' 
                    : 'bg-luxury-purple text-white shadow-neon-purple'
                }`}>
                  {/* Handle newline formatting */}
                  <p className="whitespace-pre-line">{msg.text}</p>
                </div>
              </div>
            );
          })}
          
          {sending && (
            <div className="flex gap-3 max-w-xl mr-auto">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-luxury-purple to-luxury-pink text-white flex items-center justify-center border-transparent shadow-neon animate-pulse">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-4 rounded-3xl bg-white/50 dark:bg-white/5 border border-luxury-purple/5 text-xs text-slate-400 italic flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 animate-spin text-luxury-pink" /> Stylist is formulating recommendations...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-luxury-purple/10 dark:border-white/5 bg-white/30 dark:bg-black/10 flex gap-3">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Ask about skin undertones, college outfit pairings, or interview coaching..."
            required
            className="flex-grow px-5 py-3.5 bg-white/10 dark:bg-black/20 border border-luxury-purple/15 dark:border-white/10 rounded-2xl focus:outline-none focus:border-luxury-pink/60 text-sm"
          />
          <button
            type="submit"
            disabled={sending || !inputMessage.trim()}
            className="px-5 rounded-2xl bg-gradient-to-r from-luxury-purple to-luxury-pink text-white hover:opacity-95 transition-all shadow-neon flex items-center justify-center"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
}
