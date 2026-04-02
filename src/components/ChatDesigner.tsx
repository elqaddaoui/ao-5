import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Send, Loader2, Image as ImageIcon, Sparkles, RotateCcw } from 'lucide-react';
import { chatWithDesigner, ChatMessage } from '../services/gemini';

interface ChatDesignerProps {
  apiKey: string;
  imageBase64: string;
  imageMimeType: string;
  imagePreview: string;
  spaceType: string;
  onBack: () => void;
}

const spaceLabels: Record<string, string> = {
  'living-room': 'الصالون',
  'kitchen': 'الكوزينة',
  'bedroom': 'غرفة النوم',
  'bathroom': 'الحمام',
};

export default function ChatDesigner({
  apiKey,
  imageBase64,
  imageMimeType,
  imagePreview,
  spaceType,
  onBack,
}: ChatDesignerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showImage, setShowImage] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Send initial greeting
  useEffect(() => {
    const sendGreeting = async () => {
      setLoading(true);
      try {
        const greeting = `مرحبا! أنا شفت الصورة ديال ${spaceLabels[spaceType] || 'الفضاء'} ديالك. بغيتي تقولي شنو لي عجبك فيها وشنو لي بغيتي تبدلو؟`;
        setMessages([{ role: 'model', text: greeting }]);
      } finally {
        setLoading(false);
      }
    };
    sendGreeting();
  }, []);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;

    setInput('');
    const newUserMsg: ChatMessage = { role: 'user', text };
    const updatedMessages = [...messages, newUserMsg];
    setMessages(updatedMessages);

    setLoading(true);
    try {
      const response = await chatWithDesigner(
        apiKey,
        imageBase64,
        imageMimeType,
        messages, // history without current message (will be added inside the function)
        text
      );
      setMessages([...updatedMessages, { role: 'model', text: response }]);
    } catch (err: any) {
      setMessages([
        ...updatedMessages,
        { role: 'model', text: `❌ خطأ: ${err.message || 'حدث خطأ'}. حاول مرة أخرى.` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const resetChat = () => {
    setMessages([
      { role: 'model', text: `مرحبا! نبداو من جديد 🔄\n\nشنو لي بغيتي تبدلو في ${spaceLabels[spaceType] || 'الفضاء'} ديالك؟` },
    ]);
  };

  const quickSuggestions = [
    'شنو الألوان لي تناسب الفضاء ديالي؟ 🎨',
    'كيفاش نحسن الإضاءة؟ 💡',
    'عطيني أفكار بميزانية صغيرة 💰',
    'شنو الأثاث لي خاصني نزيد؟ 🪑',
  ];

  const formatMessage = (text: string) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/^- (.*$)/gm, '<span class="block ml-3 mb-1">• $1</span>')
      .replace(/^(\d+)\. (.*$)/gm, '<span class="block ml-3 mb-1">$1. $2</span>')
      .replace(/\n/g, '<br/>');
  };

  return (
    <div className="h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 flex flex-col">
      {/* Header */}
      <div className="flex-shrink-0 bg-black/30 backdrop-blur-xl border-b border-white/10 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="text-white/50 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white font-semibold text-sm">DesignAI مصمم</h1>
              <p className="text-green-400 text-xs flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block"></span>
                متصل
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowImage(!showImage)}
              className="p-2 text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition-all"
              title="عرض الصورة"
            >
              <ImageIcon className="w-5 h-5" />
            </button>
            <button
              onClick={resetChat}
              className="p-2 text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition-all"
              title="محادثة جديدة"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Image Preview (collapsible) */}
      {showImage && (
        <div className="flex-shrink-0 bg-black/20 border-b border-white/10 p-3">
          <div className="max-w-3xl mx-auto">
            <img
              src={imagePreview}
              alt="Space"
              className="w-full h-32 md:h-48 object-cover rounded-xl"
            />
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-3xl mx-auto space-y-4">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] md:max-w-[75%] rounded-2xl px-4 py-3 ${
                  msg.role === 'user'
                    ? 'bg-purple-600 text-white rounded-br-md'
                    : 'bg-white/10 text-purple-100/90 rounded-bl-md border border-white/5'
                }`}
              >
                {msg.role === 'model' && (
                  <div className="flex items-center gap-1.5 mb-2">
                    <div className="w-5 h-5 rounded-md bg-emerald-500/30 flex items-center justify-center">
                      <Sparkles className="w-3 h-3 text-emerald-400" />
                    </div>
                    <span className="text-emerald-400 text-xs font-medium">DesignAI</span>
                  </div>
                )}
                <div
                  className="text-sm leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: formatMessage(msg.text) }}
                />
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-white/10 rounded-2xl rounded-bl-md px-4 py-3 border border-white/5">
                <div className="flex items-center gap-1.5 mb-2">
                  <div className="w-5 h-5 rounded-md bg-emerald-500/30 flex items-center justify-center">
                    <Sparkles className="w-3 h-3 text-emerald-400" />
                  </div>
                  <span className="text-emerald-400 text-xs font-medium">DesignAI</span>
                </div>
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 text-purple-400 animate-spin" />
                  <span className="text-purple-300/60 text-sm">كنفكر...</span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Quick Suggestions (only when few messages) */}
      {messages.length <= 2 && !loading && (
        <div className="flex-shrink-0 px-4 pb-2">
          <div className="max-w-3xl mx-auto">
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {quickSuggestions.map((suggestion, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setInput(suggestion);
                    setTimeout(() => inputRef.current?.focus(), 100);
                  }}
                  className="flex-shrink-0 px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-purple-500/50 text-white/70 hover:text-white text-xs rounded-xl transition-all whitespace-nowrap"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Input */}
      <div className="flex-shrink-0 bg-black/30 backdrop-blur-xl border-t border-white/10 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-end gap-3">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="اكتب رسالتك هنا..."
              rows={1}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none text-sm"
              dir="auto"
              style={{ maxHeight: '120px' }}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = 'auto';
                target.style.height = Math.min(target.scrollHeight, 120) + 'px';
              }}
            />
          </div>
          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="w-12 h-12 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white rounded-xl flex items-center justify-center transition-all shadow-lg shadow-purple-500/25 active:scale-95 flex-shrink-0"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
