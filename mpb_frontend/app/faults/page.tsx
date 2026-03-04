"use client";

import React, { useState } from "react";
import FaultCategoriesNav from "@/serviceComponents/faultCategoriesNav";
import Fault from "@/serviceComponents/fault";

// 1. Define the interface to match your Component's expectations
interface FaultData {
  category: string | null;
  priority: string | null;
  description: string | null;
  location: [number, number] | null;
  imageUrls: string[] | null; // Must be string[] or null
  referenceNumber: string | null;
}

// 2. Apply the interface to the array
const MOCK_FAULTS: FaultData[] = [
  {
    category: "water",
    priority: "High",
    description: "Main pipe burst on the corner of 5th and Main.",
    location: [-25.7479, 28.2293],
    imageUrls: null, // Explicitly set to null if no images
    referenceNumber: "REF829304123456789",
  },
  {
    category: "electricity",
    priority: "Medium",
    description: "Street lights have been flickering for three nights.",
    location: [-25.75, 28.235],
    imageUrls: null,
    referenceNumber: "REF112233445566778",
  },
  {
    category: "roads",
    priority: "Low",
    description: "Small pothole forming in the middle of the left lane.",
    location: [-25.752, 28.24],
    imageUrls: [], // Empty array is also valid string[]
    referenceNumber: "REF998877665544332",
  },
  {
    category: "sanitation",
    priority: "High",
    description: "Sewage overflow reported near the community center.",
    location: [-25.76, 28.25],
    imageUrls: null,
    referenceNumber: "REF445566778899001",
  },
];

export default function Faults() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const handleCategoryClick = (category: string) => {
    setActiveCategory((prev) => (prev === category ? null : category));
  };

  const filteredFaults = activeCategory
    ? MOCK_FAULTS.filter((fault) => fault.category === activeCategory)
    : MOCK_FAULTS;

  return (
    <div className="flex flex-col gap-4 mx-5 my-5">
      <div className="p-2 text-3xl font-bold bg-primary-content rounded-md text-primary flex justify-center">
        Faults
      </div>

      <div className="flex justify-end">
        <FaultCategoriesNav
          selectedCategory={activeCategory}
          onCategoryClick={handleCategoryClick}
          onClear={() => setActiveCategory(null)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredFaults.map((fault) => (
          <Fault key={fault.referenceNumber} data={fault} />
        ))}
      </div>

      {filteredFaults.length === 0 && (
        <div className="text-center py-20 bg-gray-50 border-2 border-dashed rounded-lg">
          <p className="text-gray-500 italic">No {activeCategory} faults found.</p>
        </div>
      )}
    </div>
  );
}