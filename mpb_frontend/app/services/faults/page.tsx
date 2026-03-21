"use client";

import React, { useState, useEffect } from "react";
import { Search, Plus } from "lucide-react"; // Icons for the search bar
import FaultCategoriesNav from "@/serviceComponents/faultCategoriesNav";
import Fault from "@/serviceComponents/fault";
import Link from "next/link";
import { ApiClient } from "@/public/ApiClient/ApiClient";

const apiClient = new ApiClient();

interface FaultData {
  fault_id: number;
  ref_num: string;
  user_id: number;
  parent_category: string;
  title: string;
  description?: string;
  priority: string;
  status: string;
  latitude?: number;
  longitude?: number;
  address?: string;
  created_at: string;
}

export default function Faults() {
  const [faults, setFaults] = useState<FaultData[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [showOnlyMine, setShowOnlyMine] = useState(false);
  const [searchQuery, setSearchQuery] = useState(""); // Search state
  const [loading, setLoading] = useState(true);

  const MOCK_USER_ID = 1;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    async function fetchFaults() {
      setLoading(true);
      try {
        let endpoint = showOnlyMine
          ? `/api/services/user/${MOCK_USER_ID}/faults`
          : `/api/services/faults`;

        // Add category filter for global list
        if (!showOnlyMine && activeCategory) {
          endpoint += `?parent_category=${activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)}`;
        }

        const data = await apiClient.get<{ response: FaultData[] }>(endpoint);

        let results = data.response || [];
        // Manual category filter for user-specific list
        if (showOnlyMine && activeCategory) {
          results = results.filter(
            (f: FaultData) => f.parent_category.toLowerCase() === activeCategory.toLowerCase(),
          );
        }
        setFaults(results);
      } catch (error) {
        console.error("Fetch error:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchFaults();
  }, [showOnlyMine, activeCategory, apiUrl]);

  // --- SEARCH FILTER LOGIC ---
  const displayedFaults = faults.filter((fault) => {
    const query = searchQuery.toLowerCase();
    const matchesRef = fault.ref_num.toLowerCase().includes(query);
    const matchesLocation = fault.address?.toLowerCase().includes(query);
    const matchesTitle = fault.title.toLowerCase().includes(query);

    return matchesRef || matchesLocation || matchesTitle;
  });

  return (
    <div className="flex flex-col gap-4 mx-5 my-5">
      {/* Header Section */}
      <div className="p-4 bg-primary text-primary-content rounded-md flex flex-col md:flex-row justify-between items-center gap-4 shadow-md">
        <h1 className="text-3xl font-bold">Community Faults</h1>

        <div className="flex items-center gap-4 w-full md:w-auto">
          {/* Search Bar */}
          <div className="relative w-full md:w-64">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
              <Search size={18} className="text-gray-400" />
            </span>
            <input
              type="text"
              className="input input-bordered w-full pl-10 text-black bg-white focus:ring-2 focus:ring-secondary border-none"
              placeholder="Ref # or Address..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-3 bg-white/10 p-2 rounded-lg border border-white/20 shrink-0">
            <span className="text-[10px] uppercase font-bold tracking-widest">My Reports</span>
            <input
              type="checkbox"
              className="toggle toggle-secondary toggle-sm"
              checked={showOnlyMine}
              onChange={() => setShowOnlyMine(!showOnlyMine)}
            />
          </div>
        </div>
      </div>

      {/* Navigation & Stats */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-gray-50 p-2 rounded-md border border-gray-100">
        <div className="flex gap-4 items-center">
          <p className="text-xs font-semibold text-gray-400 px-2 uppercase tracking-tight">
            {loading ? "Loading..." : `${displayedFaults.length} Results Found`}
          </p>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="text-[10px] text-primary underline font-bold uppercase">
              Clear Search
            </button>
          )}
        </div>
        <FaultCategoriesNav
          selectedCategory={activeCategory}
          onCategoryClick={(cat) => setActiveCategory((prev) => (prev === cat ? null : cat))}
          onClear={() => setActiveCategory(null)}
        />
      </div>

      {/* Grid Display */}
      {loading ? (
        <div className="flex justify-center py-20">
          <span className="loading loading-spinner loading-lg text-primary"></span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {displayedFaults.map((fault) => (
            <Fault
              key={fault.ref_num}
              data={{
                category: fault.parent_category,
                priority: fault.priority,
                description: fault.title,
                location: fault.latitude ? [fault.latitude, fault.longitude!] : null,
                referenceNumber: fault.ref_num,
              }}
            />
          ))}
        </div>
      )}

      {!loading && displayedFaults.length === 0 && (
        <div className="text-center py-20 bg-gray-50 border-2 border-dashed rounded-lg">
          <p className="text-gray-500 italic">No matches found for &quot;{searchQuery}&quot;</p>
        </div>
      )}

      {/* Floating Action Button */}
      <Link
        href="/logfault"
        className="fixed bottom-8 right-8 z-50 group flex items-center gap-2 bg-primary text-primary-content p-4 rounded-full shadow-2xl hover:bg-primary-focus transition-all duration-300 hover:scale-110 active:scale-95 border-2 border-white/20">
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 ease-in-out font-bold uppercase tracking-wider text-sm whitespace-nowrap">
          Report Fault
        </span>
        <div className="bg-white/20 p-1 rounded-full">
          <Plus size={24} strokeWidth={3} />
        </div>
      </Link>
    </div>
  );
}
