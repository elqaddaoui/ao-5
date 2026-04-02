import { Sparkles, MessageCircle, ArrowLeft } from 'lucide-react';

interface ChoicePageProps {
  imagePreview: string;
  spaceType: string;
  onChooseInstant: () => void;
  onChooseChat: () => void;
  onBack: () => void;
}

const spaceLabels: Record<string, string> = {
  'living-room': 'صالون / غرفة المعيشة 🛋️',
  'kitchen': 'المطبخ / الكوزينة 🍳',
  'bedroom': 'غرفة النوم 🛏️',
  'bathroom': 'الحمام / الصابون 🚿',
};

export default function ChoicePage({ imagePreview, spaceType, onChooseInstant, onChooseChat, onBack }: ChoicePageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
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

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white text-sm font-bold">✓</div>
            <span className="text-green-400 text-sm font-medium hidden sm:inline">رفع الصورة</span>
          </div>
          <div className="w-8 h-px bg-purple-500"></div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-white text-sm font-bold">2</div>
            <span className="text-purple-300 text-sm font-medium hidden sm:inline">اختر الطريقة</span>
          </div>
          <div className="w-8 h-px bg-white/20"></div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/40 text-sm font-bold">3</div>
            <span className="text-white/40 text-sm hidden sm:inline">التصميم</span>
          </div>
        </div>

        {/* Uploaded Image Preview */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-4 mb-6">
          <div className="flex items-center gap-4">
            <img
              src={imagePreview}
              alt="Space"
              className="w-24 h-24 object-cover rounded-xl flex-shrink-0"
            />
            <div>
              <p className="text-white/40 text-sm mb-1">الفضاء المختار</p>
              <p className="text-white font-semibold text-lg">{spaceLabels[spaceType] || spaceType}</p>
              <p className="text-green-400 text-sm mt-1">✅ الصورة جاهزة للتحليل</p>
            </div>
          </div>
        </div>

        {/* Choice Question */}
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            كيفاش بغيتي نساعدك؟ 🤔
          </h2>
          <p className="text-purple-200/60 text-lg">اختر الطريقة لي تناسبك</p>
        </div>

        {/* Two Choice Cards */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* Instant Suggestions */}
          <button
            onClick={onChooseInstant}
            className="group bg-white/5 backdrop-blur-xl border-2 border-white/10 hover:border-purple-500 rounded-3xl p-8 text-center transition-all duration-300 hover:bg-purple-500/10 hover:shadow-2xl hover:shadow-purple-500/20 hover:scale-[1.02] active:scale-[0.98]"
          >
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-purple-500/30 group-hover:shadow-purple-500/50 transition-all">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            <h3 className="text-white font-bold text-xl mb-3">
              محتاج مباشرة! ⚡
            </h3>
            <p className="text-purple-200/60 text-sm leading-relaxed">
              غادي نعطيك تصميم كامل وجاهز ديال الفضاء ديالك مع نصائح واقتراحات فورية
            </p>
            <div className="mt-5 inline-flex items-center gap-2 text-purple-400 text-sm font-medium group-hover:text-purple-300 transition-colors">
              تحليل فوري ←
            </div>
          </button>

          {/* Chat Mode */}
          <button
            onClick={onChooseChat}
            className="group bg-white/5 backdrop-blur-xl border-2 border-white/10 hover:border-emerald-500 rounded-3xl p-8 text-center transition-all duration-300 hover:bg-emerald-500/10 hover:shadow-2xl hover:shadow-emerald-500/20 hover:scale-[1.02] active:scale-[0.98]"
          >
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-emerald-500/30 group-hover:shadow-emerald-500/50 transition-all">
              <MessageCircle className="w-10 h-10 text-white" />
            </div>
            <h3 className="text-white font-bold text-xl mb-3">
              لا شكراً، نتهضرو! 💬
            </h3>
            <p className="text-emerald-200/60 text-sm leading-relaxed">
              نتكلمو سوا باش نفهم الاحتياجات ديالك ونعطيك تصميم مخصص ليك بالضبط
            </p>
            <div className="mt-5 inline-flex items-center gap-2 text-emerald-400 text-sm font-medium group-hover:text-emerald-300 transition-colors">
              ابدأ المحادثة ←
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
