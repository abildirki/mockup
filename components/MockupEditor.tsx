import React, { useState } from 'react';
import { Mockup } from '../types';
import { X, Wand2, Download, Save, Loader2, ArrowLeft, Image as ImageIcon } from 'lucide-react';

interface MockupEditorProps {
  mockup: Mockup;
  onClose: () => void;
  onUpdate: (original: Mockup, prompt: string) => Promise<void>;
}

export const MockupEditor: React.FC<MockupEditorProps> = ({ mockup, onClose, onUpdate }) => {
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentImage, setCurrentImage] = useState(mockup.imageUrl);

  // Suggestions for editing
  const suggestions = [
    "Make the background a wooden table",
    "Add a warm sunset lighting effect",
    "Place it on a marble counter",
    "Add a vintage film grain filter",
    "Make it black and white professional studio shot"
  ];

  const handleApplyEdit = async () => {
    if (!prompt.trim()) return;
    
    setIsProcessing(true);
    try {
      await onUpdate(mockup, prompt);
      // We assume onUpdate updates the parent state, but we might also need to update local preview if we want to chain edits in this modal
      // For now, let's assume the parent updates the `mockup` prop, but to be safe and smooth, we can handle image update locally if we returned the new url from onUpdate.
      // However, App.tsx updates the entire mockup object in the list.
    } catch (e) {
      console.error(e);
      // Handle error state
    } finally {
      setIsProcessing(false);
      setPrompt('');
    }
  };

  // When props change (parent updates mockup), update local state
  React.useEffect(() => {
    setCurrentImage(mockup.imageUrl);
  }, [mockup]);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = currentImage;
    link.download = `merchmate-edit-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-6xl h-[90vh] rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row">
        
        {/* Left: Image Canvas */}
        <div className="flex-1 bg-slate-100 relative flex items-center justify-center p-8 overflow-hidden">
          <img 
            src={currentImage} 
            alt="Editing Mockup" 
            className="max-w-full max-h-full object-contain shadow-xl rounded-lg"
          />
          
          <button 
            onClick={onClose}
            className="absolute top-4 left-4 p-2 bg-white/90 hover:bg-white text-slate-700 rounded-full shadow-md transition-all md:hidden"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          {isProcessing && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex flex-col items-center justify-center z-10">
               <Loader2 className="w-12 h-12 animate-spin text-blue-600 mb-4" />
               <p className="text-slate-800 font-semibold text-lg animate-pulse">Refining your design...</p>
               <p className="text-slate-600 text-sm mt-2">Applying: "{prompt}"</p>
            </div>
          )}
        </div>

        {/* Right: Controls */}
        <div className="w-full md:w-[400px] flex flex-col bg-white border-l border-slate-200">
           
           {/* Header */}
           <div className="p-6 border-b border-slate-100 flex justify-between items-center">
             <div>
                <h3 className="text-lg font-bold text-slate-900">Edit Mockup</h3>
                <p className="text-sm text-slate-500">{mockup.productType}</p>
             </div>
             <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
               <X className="w-6 h-6" />
             </button>
           </div>

           {/* Content */}
           <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              <div className="space-y-3">
                <label className="text-sm font-semibold text-slate-900 block">AI Magic Edit</label>
                <div className="relative">
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe how you want to change this image... (e.g., 'Add a vintage filter', 'Put it on a beach')"
                    className="w-full h-32 p-4 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 resize-none text-slate-700 bg-slate-50 text-sm"
                  />
                  <div className="absolute bottom-3 right-3">
                      <Wand2 className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Try these prompts</p>
                <div className="flex flex-wrap gap-2">
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      onClick={() => setPrompt(s)}
                      className="text-xs bg-slate-50 hover:bg-blue-50 hover:text-blue-600 text-slate-600 px-3 py-2 rounded-lg border border-slate-100 transition-colors text-left"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
           </div>

           {/* Footer Actions */}
           <div className="p-6 border-t border-slate-100 bg-slate-50 space-y-3">
              <button
                onClick={handleApplyEdit}
                disabled={!prompt.trim() || isProcessing}
                className={`w-full py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all
                  ${!prompt.trim() || isProcessing 
                    ? 'bg-slate-300 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:shadow-lg hover:-translate-y-0.5'}`}
              >
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                Generate Changes
              </button>

              <button
                onClick={handleDownload}
                className="w-full py-3 rounded-xl font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 flex items-center justify-center gap-2 transition-all"
              >
                <Download className="w-4 h-4" />
                Download Result
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};