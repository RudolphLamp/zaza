"use client";

import { Info } from "lucide-react";
import React, { useState } from "react";

interface Props {
  text: string;
}

export default function InfoTooltip({ text }: Props) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative flex items-center">
      <div
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        className="cursor-help text-blue-400 hover:text-blue-600 transition-colors"
      >
        <Info size={18} />
      </div>

      {isVisible && (
        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-[100] w-48 p-2 bg-gray-800 text-white text-xs rounded shadow-lg">
          {text}
          {/* Tooltip Arrow */}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-gray-800" />
        </div>
      )}
    </div>
  );
}