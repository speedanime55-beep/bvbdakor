"use client";

import React, { useState, useRef, useEffect } from "react";
import { Sparkles, Send, BrainCircuit, User } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";

interface Message {
  id: string;
  role: "user" | "model";
  content: string;
}

export default function StudyBuddyPage() {
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", role: "model", content: "Hi! I'm your AI Study Buddy. How can I help you today? I can explain concepts, create summaries, or generate quick quizzes for you!" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const toast = useToast();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg: Message = { id: Date.now().toString(), role: "user", content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg.content,
          history: messages.slice(1).map(m => ({ role: m.role, content: m.content }))
        })
      });

      const data = await res.json();
      if (res.ok) {
        setMessages(prev => [...prev, { id: Date.now().toString(), role: "model", content: data.response }]);
      } else {
        toast.error(data.error || "Failed to get response");
      }
    } catch (err) {
      toast.error("Error communicating with AI");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 h-[calc(100vh-4rem)] sm:h-screen flex flex-col max-w-5xl mx-auto">
      <div className="mb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-indigo-500" /> AI Study Buddy
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Powered by Google Gemini & Groq</p>
        </div>
      </div>

      <div className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-xl">
        <div className="flex-1 overflow-y-auto p-4 space-y-6" ref={scrollRef}>
          {messages.map((msg) => (
            <div key={msg.id} className={"flex gap-4 " + (msg.role === 'user' ? 'flex-row-reverse' : 'flex-row')}>
              <div className={"w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center " + (msg.role === 'user' ? 'bg-indigo-600' : 'bg-gradient-to-br from-indigo-500 to-purple-600')}>
                {msg.role === 'user' ? <User className="w-5 h-5 text-white" /> : <BrainCircuit className="w-6 h-6 text-white" />}
              </div>
              <div className={"max-w-[85%] rounded-2xl p-4 " + (msg.role === 'user' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-bl-none')}>
                <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center animate-pulse">
                <BrainCircuit className="w-6 h-6 text-white" />
              </div>
              <div className="bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-2xl rounded-bl-none p-4 flex gap-2 items-center">
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSend} className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
          <div className="relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me to explain a concept or generate a quiz..."
              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl pl-4 pr-12 py-4 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="absolute right-2 p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

