import React, { useRef } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';

interface LogoUploaderProps {
  onUpload: (base64: string) => void;
  currentLogo: string | null;
}

export const LogoUploader: React.FC<LogoUploaderProps> = ({ onUpload, currentLogo }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        onUpload(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUpload(''); // Clear in parent
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div 
      className="relative group cursor-pointer"
      onClick={() => inputRef.current?.click()}
    >
      <input 
        type="file" 
        accept="image/*" 
        className="hidden" 
        ref={inputRef}
        onChange={handleFileChange}
      />
      
      {currentLogo ? (
        <div className="relative w-full aspect-square bg-slate-50 rounded-xl border border-slate-200 overflow-hidden flex items-center justify-center">
            <img 
                src={currentLogo} 
                alt="Uploaded Logo" 
                className="max-w-[80%] max-h-[80%] object-contain" 
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                 <button 
                    onClick={handleClear}
                    className="absolute top-2 right-2 p-1.5 bg-white/90 hover:bg-white rounded-full shadow-sm text-slate-500 hover:text-red-500 transition-colors"
                 >
                    <X className="w-4 h-4" />
                 </button>
            </div>
            <div className="absolute bottom-3 left-0 right-0 text-center">
                <span className="text-xs font-medium bg-white/90 px-3 py-1 rounded-full shadow-sm text-slate-600">Click to change</span>
            </div>
        </div>
      ) : (
        <div className="w-full aspect-square border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center gap-3 bg-slate-50 hover:bg-slate-100 hover:border-blue-400 transition-all">
          <div className="w-12 h-12 bg-white rounded-full shadow-sm flex items-center justify-center text-blue-500 mb-1">
             <Upload className="w-6 h-6" />
          </div>
          <div className="text-center px-4">
            <p className="text-sm font-medium text-slate-700">Click to upload</p>
            <p className="text-xs text-slate-400 mt-1">PNG, JPG up to 5MB</p>
          </div>
        </div>
      )}
    </div>
  );
};