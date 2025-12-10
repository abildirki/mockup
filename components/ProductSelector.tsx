import React from 'react';
import { ProductType } from '../types';
import { Shirt, Coffee, ShoppingBag, Smartphone, Book, CircleUserRound } from 'lucide-react';

interface ProductSelectorProps {
  selected: ProductType[];
  onChange: (types: ProductType[]) => void;
}

const PRODUCTS = [
  { type: ProductType.TSHIRT, icon: Shirt, label: 'T-Shirt' },
  { type: ProductType.MUG, icon: Coffee, label: 'Mug' },
  { type: ProductType.TOTE, icon: ShoppingBag, label: 'Tote' },
  { type: ProductType.CAP, icon: CircleUserRound, label: 'Cap' },
  { type: ProductType.NOTEBOOK, icon: Book, label: 'Notebook' },
  { type: ProductType.PHONE_CASE, icon: Smartphone, label: 'Phone' },
];

export const ProductSelector: React.FC<ProductSelectorProps> = ({ selected, onChange }) => {
  const toggleProduct = (type: ProductType) => {
    if (selected.includes(type)) {
      onChange(selected.filter(t => t !== type));
    } else {
      onChange([...selected, type]);
    }
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      {PRODUCTS.map(({ type, icon: Icon, label }) => {
        const isSelected = selected.includes(type);
        return (
          <button
            key={type}
            onClick={() => toggleProduct(type)}
            className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-200
              ${isSelected 
                ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-500/20' 
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
              }`}
          >
            <Icon className={`w-6 h-6 mb-2 ${isSelected ? 'text-blue-500' : 'text-slate-400'}`} />
            <span className="text-xs font-medium">{label}</span>
          </button>
        );
      })}
    </div>
  );
};