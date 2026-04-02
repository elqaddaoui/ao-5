import { useState, useEffect } from 'react';
import { ArrowLeft, Loader2, RefreshCw, MessageCircle, Copy, Check } from 'lucide-react';
import { getInstantSuggestions } from '../services/gemini';

interface InstantResultsProps {
  apiKey: string;
  imageBase64: string;
  imageMimeType: string;
  imagePreview: string;
  spaceType: string;
  onBack: () => void;
  onSwitchToChat: () => void;
}

export default function InstantResults({
  apiKey,
  imageBase64,
  imageMimeType,
  imagePreview,
  spaceType,
  onBack,
  onSwitchToChat,
}: InstantResultsProps) {
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const fetchSuggestions = async () => {
    setLoading(true);
    setError('');
    setResult('');
    try {
      const text = await getInstantSuggestions(apiKey, imageBase64, imageMimeType, spaceType);
      setResult(text);
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء التحليل');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuggestions();
  }, []);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatText = (text: string) => {
    // Convert markdown-like formatting to HTML
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-purple-300">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/^### (.*$)/gm, '<h3 class="text-xl font-bold text-white mt-6 mb-2">$1</h3>')
      .replace(/^## (.*$)/gm, '<h2 class="text-2xl font-bold text-white mt-8 mb-3">$1</h2>')
      .replace(/^# (.*$)/gm, '<h1 class="text-3xl font-bold text-white mt-8 mb-4">$1</h1>')
      .replace(/^- (.*$)/gm, '<li class="ml-4 text-purple-100/80 mb-1">• $1</li>')
      .replace(/^(\d+)\. (.*$)/gm, '<li class="ml-4 text-purple-100/80 mb-1">$1. $2</li>')
      .replace(/`(#[0-9A-Fa-f]{6})`/g, '<code class="px-2 py-0.5 bg-white/10 rounded text-sm" style="border-left: 4px solid $1">$1</code>')
      .replace(/\n\n/g, '</p><p class="text-purple-100/70 mb-3 leading-relaxed">')
      .replace(/\n/g, '<br/>');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 p-4 md:p-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className="text-white/50 hover:text-white transition-colors text-sm flex items-center gap-1"
          >
            <ArrowLeft className="w-4 h-4" />
            رجوع
          </button>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏠</span>
            <span className="text-white font-bold text-xl">
              Design<span className="text-purple-400">AI</span>
            </span>
          </div>
        </div>

        {/* Image Preview */}
        <div className="mb-6">
          <img
            src={imagePreview}
            alt="Space"
            className="w-full h-48 md:h-64 object-cover rounded-2xl border border-white/10"
          />
        </div>

        {/* Results */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8">
          {loading && (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="relative">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center animate-pulse">
                  <Loader2 className="w-10 h-10 text-white animate-spin" />
                </div>
              </div>
              <p className="text-white font-semibold text-lg mt-6">كنحلل الفضاء ديالك... ✨</p>
              <p className="text-purple-200/50 text-sm mt-2">هاد الشي كياخد شوية ثواني</p>
              <div className="flex gap-1 mt-4">
                <div className="w-2 h-2 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 rounded-full bg-pink-500 animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          )}

          {error && (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-red-500/20 flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">❌</span>
              </div>
              <p className="text-red-400 font-semibold text-lg mb-2">حدث خطأ</p>
              <p className="text-red-300/70 text-sm mb-6">{error}</p>
              <button
                onClick={fetchSuggestions}
                className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white font-medium rounded-xl transition-colors flex items-center gap-2 mx-auto"
              >
                <RefreshCw className="w-4 h-4" />
                حاول مرة أخرى
              </button>
            </div>
          )}

          {result && !loading && (
            <>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Sparkle />
                  اقتراحات التصميم
                </h2>
                <button
                  onClick={copyToClipboard}
                  className="p-2 text-white/40 hover:text-white transition-colors rounded-lg hover:bg-white/10"
                  title="نسخ"
                >
                  {copied ? <Check className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5" />}
                </button>
              </div>

              <div
                className="prose prose-invert max-w-none"
                dangerouslySetInnerHTML={{
                  __html: `<p class="text-purple-100/70 mb-3 leading-relaxed">${formatText(result)}</p>`,
                }}
              />

              <div className="flex flex-col sm:flex-row gap-3 mt-8 pt-6 border-t border-white/10">
                <button
                  onClick={fetchSuggestions}
                  className="flex-1 py-3 bg-white/10 hover:bg-white/20 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  إعادة التحليل
                </button>
                <button
                  onClick={onSwitchToChat}
                  className="flex-1 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  تحدث مع المصمم
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Sparkle() {
  return <span className="text-2xl">✨</span>;
}
