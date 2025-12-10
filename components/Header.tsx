import React from 'react';
import { ShoppingBag, Star } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-7xl">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-sm">
            <ShoppingBag className="text-white w-5 h-5" />
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700">
            MerchMate AI
          </span>
        </div>
        <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-1 text-xs font-medium text-amber-600 bg-amber-50 px-3 py-1 rounded-full border border-amber-100">
                <Star className="w-3 h-3 fill-current" />
                <span>Powered by Gemini 2.5</span>
            </div>
            <a href="#" className="text-sm font-medium text-slate-600 hover:text-slate-900">Pricing</a>
            <a href="#" className="text-sm font-medium text-slate-600 hover:text-slate-900">About</a>
        </div>
      </div>
    </header>
  );
};