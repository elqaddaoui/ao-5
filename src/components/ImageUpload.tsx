import React, { useState, useRef } from 'react';
import { Upload, Camera, Image as ImageIcon, X, ArrowRight, Home, ChefHat, Bath, Sofa } from 'lucide-react';

interface ImageUploadProps {
  onImageUploaded: (imageBase64: string, imageMimeType: string, spaceType: string, previewUrl: string) => void;
  onBack: () => void;
}

const spaceTypes = [
  { id: 'living-room', label: 'صالون / غرفة المعيشة', icon: Sofa, emoji: '🛋️' },
  { id: 'kitchen', label: 'المطبخ / الكوزينة', icon: ChefHat, emoji: '🍳' },
  { id: 'bedroom', label: 'غرفة النوم', icon: Home, emoji: '🛏️' },
  { id: 'bathroom', label: 'الحمام / الصابون', icon: Bath, emoji: '🚿' },
];

export default function ImageUpload({ onImageUploaded, onBack }: ImageUploadProps) {
  const [selectedSpace, setSelectedSpace] = useState<string>('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string>('');
  const [imageMimeType, setImageMimeType] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setImagePreview(result);

      // Extract base64 data (remove data:image/xxx;base64, prefix)
      const base64 = result.split(',')[1];
      setImageBase64(base64);
      setImageMimeType(file.type);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleContinue = () => {
    if (imageBase64 && selectedSpace) {
      onImageUploaded(imageBase64, imageMimeType, selectedSpace, imagePreview!);
    }
  };

  const removeImage = () => {
    setImagePreview(null);
    setImageBase64('');
    setImageMimeType('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={onBack}
            className="text-white/50 hover:text-white transition-colors text-sm flex items-center gap-1"
          >
            ← رجوع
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
            <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-white text-sm font-bold">1</div>
            <span className="text-purple-300 text-sm font-medium hidden sm:inline">رفع الصورة</span>
          </div>
          <div className="w-8 h-px bg-white/20"></div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/40 text-sm font-bold">2</div>
            <span className="text-white/40 text-sm hidden sm:inline">اختر الطريقة</span>
          </div>
          <div className="w-8 h-px bg-white/20"></div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/40 text-sm font-bold">3</div>
            <span className="text-white/40 text-sm hidden sm:inline">التصميم</span>
          </div>
        </div>

        {/* Space Type Selection */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 mb-6">
          <h2 className="text-white font-semibold text-lg mb-4 text-center">🏡 شنو هو الفضاء لي بغيتي تصاوبو؟</h2>
          <div className="grid grid-cols-2 gap-3">
            {spaceTypes.map((space) => (
              <button
                key={space.id}
                onClick={() => setSelectedSpace(space.id)}
                className={`p-4 rounded-2xl border-2 transition-all duration-300 text-center ${
                  selectedSpace === space.id
                    ? 'border-purple-500 bg-purple-500/20 shadow-lg shadow-purple-500/20'
                    : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
                }`}
              >
                <span className="text-3xl mb-2 block">{space.emoji}</span>
                <span className={`text-sm font-medium ${selectedSpace === space.id ? 'text-purple-300' : 'text-white/70'}`}>
                  {space.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Image Upload */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 mb-6">
          <h2 className="text-white font-semibold text-lg mb-4 text-center">📸 دير الصورة ديال الفضاء ديالك</h2>

          {!imagePreview ? (
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-300 ${
                isDragging
                  ? 'border-purple-500 bg-purple-500/10'
                  : 'border-white/20 hover:border-purple-400 hover:bg-white/5'
              }`}
            >
              <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-purple-500/20 flex items-center justify-center">
                  <Upload className="w-8 h-8 text-purple-400" />
                </div>
                <div>
                  <p className="text-white font-medium mb-1">اسحب الصورة هنا أو اضغط للرفع</p>
                  <p className="text-white/40 text-sm">PNG, JPG, WEBP - أقل من 10MB</p>
                </div>
                <div className="flex items-center gap-3">
                  <button className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-sm rounded-xl transition-colors flex items-center gap-2">
                    <ImageIcon className="w-4 h-4" />
                    اختر صورة
                  </button>
                  <button className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-sm rounded-xl transition-colors flex items-center gap-2">
                    <Camera className="w-4 h-4" />
                    التقط صورة
                  </button>
                </div>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          ) : (
            <div className="relative">
              <img
                src={imagePreview}
                alt="Preview"
                className="w-full h-64 object-cover rounded-2xl"
              />
              <button
                onClick={removeImage}
                className="absolute top-3 right-3 w-8 h-8 bg-red-500 hover:bg-red-400 text-white rounded-full flex items-center justify-center shadow-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-3 left-3 px-3 py-1.5 bg-green-500/90 backdrop-blur-sm text-white text-sm font-medium rounded-lg flex items-center gap-1.5">
                ✅ تم رفع الصورة
              </div>
            </div>
          )}
        </div>

        {/* Continue Button */}
        <button
          onClick={handleContinue}
          disabled={!imageBase64 || !selectedSpace}
          className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white font-bold text-lg rounded-2xl transition-all duration-300 shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 active:scale-[0.98] flex items-center justify-center gap-2"
        >
          التالي
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
