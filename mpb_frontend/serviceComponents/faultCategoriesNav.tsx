import React from "react";
import { Zap, Droplets, Trash2, Cone, XCircle } from "lucide-react";

const CATEGORIES = [
  { label: "water", icon: Droplets, color: "blue", bg: "bg-blue-50", text: "text-blue-600", border: "border-blue-100", hover: "hover:bg-blue-50/50" },
  { label: "electricity", icon: Zap, color: "yellow", bg: "bg-yellow-50", text: "text-yellow-600", border: "border-yellow-100", hover: "hover:bg-yellow-50/50" },
  { label: "sanitation", icon: Trash2, color: "gray", bg: "bg-gray-50", text: "text-gray-600", border: "border-gray-200", hover: "hover:bg-gray-50/50" },
  { label: "roads", icon: Cone, color: "orange", bg: "bg-orange-50", text: "text-orange-600", border: "border-orange-100", hover: "hover:bg-orange-50/50" },
];

interface NavProps {
  selectedCategory: string | null;
  onCategoryClick: (category: string) => void;
  onClear: () => void; // Added onClear prop
}

export default function FaultCategoriesNav({ selectedCategory, onCategoryClick, onClear }: NavProps) {
  return (
    <div className="flex flex-row flex-wrap gap-3 mx-2 my-1 text-sm justify-center items-center">
      {CATEGORIES.map(({ label, icon: Icon, bg, text, border, hover }) => {
        const isActive = selectedCategory === label;
        
        return (
          <div key={label} className="tooltip tooltip-bottom md:before:hidden md:after:hidden" data-tip={label}>
            <button 
              onClick={() => onCategoryClick(label)}
              className={`
                flex items-center gap-2 px-3 py-1.5 rounded-md border transition-all duration-200
                text-[10px] md:text-xs font-bold uppercase tracking-wider
                ${isActive 
                  ? `${bg} ${text} ${border} ring-2 ring-offset-1 ring-gray-100 scale-105 shadow-sm` 
                  : `bg-white text-gray-400 border-gray-100 ${hover} hover:text-gray-600 hover:border-gray-200`
                }
              `}
            >
              <Icon size={16} strokeWidth={isActive ? 3 : 2} className={isActive ? text : "text-gray-300"} />
              <span className="hidden md:inline">{label}</span>
            </button>
          </div>
        );
      })}

      {/* Clear Filter Button */}
      {selectedCategory && (
        <div className="tooltip tooltip-bottom md:before:hidden md:after:hidden" data-tip="Clear Filter">
          <button 
            onClick={onClear}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-red-100 bg-red-50 text-red-600 transition-all duration-200 text-[10px] md:text-xs font-bold uppercase tracking-wider hover:bg-red-100"
          >
            <XCircle size={16} strokeWidth={2} />
            <span className="hidden md:inline">Clear</span>
          </button>
        </div>
      )}
    </div>
  );
}