import React, { useState } from 'react';
import { Header } from './components/Header';
import { LogoUploader } from './components/LogoUploader';
import { ProductSelector } from './components/ProductSelector';
import { MockupGrid } from './components/MockupGrid';
import { MockupEditor } from './components/MockupEditor';
import { generateMockups, editMockup } from './services/geminiService';
import { Mockup, ProductType } from './types';
import { Loader2, Wand2 } from 'lucide-react';

const App: React.FC = () => {
  const [logo, setLogo] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [mockups, setMockups] = useState<Mockup[]>([]);
  const [selectedProductTypes, setSelectedProductTypes] = useState<ProductType[]>([]);
  const [editingMockup, setEditingMockup] = useState<Mockup | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleLogoUpload = (base64: string) => {
    setLogo(base64);
    // Reset state on new logo
    setMockups([]);
    setEditingMockup(null);
    setError(null);
  };

  const handleGenerate = async () => {
    if (!logo || selectedProductTypes.length === 0) {
      setError("Please upload a logo and select at least one product.");
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      // Generate mockups in parallel for better UX, but handle individually to show progress if we wanted complex UI
      const results = await generateMockups(logo, selectedProductTypes);
      setMockups(results);
    } catch (err) {
      console.error(err);
      setError("Failed to generate mockups. Please try again or check your API key.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEditMockup = (mockup: Mockup) => {
    setEditingMockup(mockup);
  };

  const handleCloseEditor = () => {
    setEditingMockup(null);
  };

  const handleUpdateMockup = async (originalMockup: Mockup, prompt: string) => {
    // Optimistic update or loading state handled in Editor component usually, 
    // but here we manage global state updates
    try {
        const updatedImage = await editMockup(originalMockup.imageUrl, prompt);
        
        const updatedMockup: Mockup = {
            ...originalMockup,
            imageUrl: updatedImage,
            timestamp: Date.now()
        };

        setMockups(prev => prev.map(m => m.id === originalMockup.id ? updatedMockup : m));
        setEditingMockup(updatedMockup); // Keep editor open with new image
    } catch (e) {
        console.error("Failed to edit", e);
        throw e; // Propagate to editor to show error
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow container mx-auto px-4 py-8 max-w-7xl">
        {/* Top Section: Upload and Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          
          <div className="lg:col-span-4 space-y-6">
            <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm">1</span>
                Upload Logo
              </h2>
              <LogoUploader onUpload={handleLogoUpload} currentLogo={logo} />
            </section>

            <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
               <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm">2</span>
                Select Products
              </h2>
              <ProductSelector 
                selected={selectedProductTypes} 
                onChange={setSelectedProductTypes} 
              />
            </section>

            <button
              onClick={handleGenerate}
              disabled={!logo || selectedProductTypes.length === 0 || isGenerating}
              className={`w-full py-4 px-6 rounded-xl font-bold text-white shadow-lg transition-all duration-200 flex items-center justify-center gap-2
                ${(!logo || selectedProductTypes.length === 0 || isGenerating) 
                  ? 'bg-slate-300 cursor-not-allowed text-slate-500 shadow-none' 
                  : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 hover:shadow-blue-200 hover:-translate-y-0.5'}`}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating Magic...
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5" />
                  Generate Mockups
                </>
              )}
            </button>
            
            {error && (
              <div className="p-4 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
                {error}
              </div>
            )}
          </div>

          {/* Main Content: Results Grid */}
          <div className="lg:col-span-8">
             <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 min-h-[600px]">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-slate-900">Your Mockups</h2>
                  {mockups.length > 0 && (
                    <span className="text-sm text-slate-500">{mockups.length} designs generated</span>
                  )}
                </div>
                
                {mockups.length === 0 ? (
                  <div className="h-96 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                    {isGenerating ? (
                        <div className="text-center">
                            <Loader2 className="w-10 h-10 animate-spin mx-auto mb-4 text-blue-500" />
                            <p className="text-slate-600 font-medium">Creating your merch...</p>
                            <p className="text-xs text-slate-400 mt-2">This might take a few seconds</p>
                        </div>
                    ) : (
                        <div className="text-center p-8">
                            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Wand2 className="w-8 h-8 text-slate-300" />
                            </div>
                            <p>Upload a logo and hit Generate to start</p>
                        </div>
                    )}
                  </div>
                ) : (
                  <MockupGrid mockups={mockups} onEdit={handleEditMockup} />
                )}
             </div>
          </div>
        </div>
      </main>

      {/* Full Screen Editor Modal */}
      {editingMockup && (
        <MockupEditor 
          mockup={editingMockup} 
          onClose={handleCloseEditor}
          onUpdate={handleUpdateMockup}
        />
      )}
    </div>
  );
};

export default App;