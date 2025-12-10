import React from 'react';
import { Mockup } from '../types';
import { Download, Edit2, ZoomIn } from 'lucide-react';

interface MockupGridProps {
  mockups: Mockup[];
  onEdit: (mockup: Mockup) => void;
}

export const MockupGrid: React.FC<MockupGridProps> = ({ mockups, onEdit }) => {
  
  const handleDownload = (mockup: Mockup, e: React.MouseEvent) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.href = mockup.imageUrl;
    link.download = `merchmate-${mockup.productType.toLowerCase().replace(' ', '-')}-${mockup.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {mockups.map((mockup) => (
        <div 
          key={mockup.id} 
          className="group relative bg-slate-50 rounded-xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => onEdit(mockup)}
        >
          <div className="aspect-square w-full overflow-hidden bg-white">
            <img 
              src={mockup.imageUrl} 
              alt={mockup.productType} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          
          {/* Overlay Actions */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
             <div className="flex gap-2 scale-95 group-hover:scale-100 transition-transform">
                <button 
                  onClick={(e) => { e.stopPropagation(); onEdit(mockup); }}
                  className="bg-white text-slate-700 px-4 py-2 rounded-full font-medium shadow-lg hover:bg-blue-50 hover:text-blue-600 flex items-center gap-2"
                >
                  <Edit2 className="w-4 h-4" />
                  Edit
                </button>
                <button 
                  onClick={(e) => handleDownload(mockup, e)}
                  className="bg-white p-2 rounded-full shadow-lg hover:bg-slate-50 text-slate-700"
                  title="Download"
                >
                  <Download className="w-4 h-4" />
                </button>
             </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
             <p className="text-white font-medium text-sm drop-shadow-md">{mockup.productType}</p>
          </div>
        </div>
      ))}
    </div>
  );
};