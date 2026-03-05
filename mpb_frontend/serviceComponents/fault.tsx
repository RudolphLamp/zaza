import React from "react";
import { MapPin, Hash, ExternalLink } from "lucide-react";
import Link from "next/link";

interface FaultSummaryProps {
  data: {
    category: string | null;
    priority: string | null;
    description: string | null;
    location: [number, number] | null;
    referenceNumber: string | null;
  };
}

export default function Fault({ data }: FaultSummaryProps) {
  const { category, priority, description, location, referenceNumber } = data;

  const categoryStyles: { [key: string]: string } = {
    water: "bg-blue-50 text-blue-600 border-blue-100",
    electricity: "bg-yellow-50 text-yellow-600 border-yellow-100",
    sanitation: "bg-gray-50 text-gray-600 border-gray-200",
    roads: "bg-orange-50 text-orange-600 border-orange-100",
  };

  const activeCategoryStyle = category 
    ? categoryStyles[category.toLowerCase()] 
    : "bg-gray-50 text-gray-400 border-gray-100";

  return (
    /* h-40 provides a clean, consistent height for text-only cards */
    <div className="bg-white border border-gray-200 rounded-md overflow-hidden duration-200 flex flex-col h-35 hover:shadow-sm">
      
      {/* 1. Header with Reference and Badges */}
      <div className="p-2 flex flex-row justify-between items-center border-b border-gray-50 bg-gray-50/50">
        <div className="flex items-center gap-1 text-primary font-bold">
          <Hash size={14} className="text-gray-400" />
          <span className="text-xs tracking-tight">{referenceNumber || "NO-REF"}</span>
        </div>
        
        <div className="flex gap-2">
          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${activeCategoryStyle}`}>
            {category || "General"}
          </span>
          <span
            className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
              priority === "High"
                ? "bg-red-50 text-red-600 border-red-100"
                : priority === "Medium"
                  ? "bg-orange-50 text-orange-600 border-orange-100"
                  : "bg-green-50 text-green-600 border-green-100"
            }`}
          >
            {priority || "Low"}
          </span>
        </div>
      </div>

      {/* 2. Content Section */}
      <div className="p-3 flex-grow flex flex-col justify-between">
        <div className="relative">
          {/* line-clamp-3 allows a bit more text since images are gone */}
          <p className="text-gray-600 text-sm leading-relaxed overflow-hidden line-clamp-3">
            {description || "No description provided..."}
          </p>
          <div className="absolute bottom-0 left-0 w-full h-4 bg-gradient-to-t from-white to-transparent pointer-events-none" />
        </div>

        {/* 3. Footer: Location & Action */}
        <div className="flex flex-row justify-between items-center pt-2">
          <div className="flex items-center gap-1 text-[11px] text-gray-400 font-mono">
            <MapPin size={14} className="text-secondary" />
            <span className="truncate max-w-[150px]">
              {location ? `${location[0].toFixed(4)}, ${location[1].toFixed(4)}` : "No GPS"}
            </span>
          </div>

          <Link 
            href={{
              pathname: '/trackfault',
              query: { ref: referenceNumber },
            }}
            className="btn btn-primary btn-xs h-7 min-h-0 px-3 rounded-md flex items-center gap-1 normal-case text-[11px]"
          >
            View
            <ExternalLink size={10} />
          </Link>
        </div>
      </div>
    </div>
  );
}