import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Send, Sparkles, Navigation } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { CITIES } from '@/services/csvDataService';

interface Message {
  role: 'user' | 'ai';
  text: string;
}

export default function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', text: 'Initiating Neural Net... Hello! I am your automated Smart City Oracle. Ask me about routes, EV schedules, or analytics across our 38 districts.' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const { busSchedules } = useData();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isOpen, isTyping]);

  // Very basic semantic matching engine
  const processQuery = (query: string): string => {
    const q = query.toLowerCase();
    
    if (q.includes('hi') || q.includes('hello')) {
      return "Greetings! How can I optimize your transit today?";
    }
    
    // Check if they mentioned a specific district
    const mentionedDistrict = CITIES?.find((c: string) => q.includes(c.toLowerCase()));
    
    if (mentionedDistrict) {
      const routes = busSchedules.filter(b => b.District === mentionedDistrict);
      if (routes.length > 0) {
         return `I found ${routes.length} active bus schedules associated with the ${mentionedDistrict} district hub. You can view detailed breakdowns on the Live Tracking interface!`;
      }
      return `${mentionedDistrict} is fully supported in our 38-district database, but I'm currently not seeing active bus routes pinging from there right this second.`;
    }

    if (q.includes('bus') || q.includes('route')) {
      return `Our network currently spans ${busSchedules.length} active routes across Tamil Nadu. Try asking about a specific district like "Buses in Madurai".`;
    }
    
    if (q.includes('ev') || q.includes('electric')) {
      return "Tamil Nadu is leading the charge with sustainable transport! Head over to our EV Hub to view real-time charging stations and carbon offsets.";
    }

    if (q.includes('help')) {
      return "You can ask me things like 'Find routes in Chennai', 'Where is the EV hub?', or 'Show me buses in Tiruppur'.";
    }

    return "I am currently running a lightweight NLP model. Could you rephrase that? Try asking about a district name or bus route!";
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setInput('');
    setIsTyping(true);
    
    // Simulate network delay for AI processing
    setTimeout(() => {
       const reply = processQuery(userMessage);
       setIsTyping(false);
       setMessages(prev => [...prev, { role: 'ai', text: reply }]);
    }, 800 + Math.random() * 600);
  };

  return (
    <>
      {/* Floating Action Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-cyan-500 hover:bg-cyan-400 text-white flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.6)] border-2 border-cyan-300/30 transition-colors"
          >
            <Bot className="w-6 h-6" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-200 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-100"></span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed bottom-6 right-6 z-50 w-[350px] max-w-[calc(100vw-48px)] h-[500px] max-h-[calc(100vh-48px)] flex flex-col rounded-2xl border border-cyan-500/30 bg-background/80 backdrop-blur-xl shadow-2xl overflow-hidden"
          >
            {/* Ambient Background Glow inside the chat */}
            <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-cyan-500/10 rounded-full blur-[60px] pointer-events-none" />

            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border/50 bg-muted/30">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-heading font-bold text-foreground">Aura Assistant</h3>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono">Online</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-md hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Message Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }} 
                    animate={{ opacity: 1, y: 0 }}
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                      msg.role === 'user' 
                        ? 'bg-cyan-500/20 text-cyan-50 border border-cyan-500/30 rounded-br-sm'
                        : 'bg-muted/40 text-foreground border border-border/50 rounded-bl-sm'
                    }`}
                  >
                    {msg.role === 'ai' && i === 0 && <Sparkles className="inline-block w-3 h-3 mr-1.5 text-amber-400 mb-0.5" />}
                    {msg.text}
                  </motion.div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex justify-start">
                  <motion.div 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="bg-muted/40 border border-border/50 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1.5"
                  >
                    <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" />
                  </motion.div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-3 bg-muted/20 border-t border-border/50">
              <form onSubmit={handleSend} className="relative flex items-center">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about districts or routes..."
                  className="w-full bg-background/50 border border-border/60 rounded-xl pl-4 pr-12 py-2.5 text-sm focus:outline-none focus:border-cyan-400/50 transition-colors placeholder:text-muted-foreground/50"
                />
                <button 
                  type="submit"
                  disabled={!input.trim()}
                  className="absolute right-1.5 p-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-white disabled:opacity-50 disabled:hover:bg-cyan-500 transition-colors"
                >
                  <Navigation className="w-4 h-4 transform rotate-45 -translate-y-[1px] -translate-x-[1px]" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
