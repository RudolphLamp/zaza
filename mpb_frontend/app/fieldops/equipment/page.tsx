"use client"
import {useState} from "react";
import Link from "next/link";
import {ArrowLeft, Home} from "lucide-react";
import { ComponentType } from "react";
import { GiScrewdriver, GiDrill, GiHammerNails } from "react-icons/gi";
import { FaWrench } from "react-icons/fa";

type Category = "All" | "Power Tools" | "Hand Tools" | "Safety Gear";
interface EquipmentItem {
    id: number;
    name: string;
    category: Category;
    icon: ComponentType<{ size?: number; className?: string }>;
    inUse: boolean;
}

const CATEGORIES: Category[] = ["All", "Power Tools", "Hand Tools", "Safety Gear"];

const EQUIPMENT_ITEMS: EquipmentItem[] = [
        { id: 1, name: "Drill A",     category: "Power Tools", icon: GiDrill, inUse: false},
        { id: 2, name: "Screwdriver", category: "Hand Tools",  icon: GiScrewdriver, inUse: false},
        { id: 3, name: "Drill B",     category: "Power Tools", icon: GiDrill, inUse: false},
        { id: 4, name: "Wrench",      category: "Hand Tools",  icon: FaWrench, inUse: false},
        { id: 5, name: "Drill C",     category: "Power Tools", icon: GiDrill, inUse: false},
        { id: 6, name: "Hammer",      category: "Hand Tools",  icon: GiHammerNails, inUse: false},
];

export default function SelectEquipmentPage() {
  const [search, setSearch]           = useState("");
  const [category, setCategory]       = useState<Category>("All");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const filtered = EQUIPMENT_ITEMS.filter((item) => {
    const matchSearch   = item.name.toLowerCase().includes(search.toLowerCase());
    const matchCategory = category === "All" || item.category === category;
    return matchSearch && matchCategory;
  });

  const toggleSelect = (id: number) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );

  return (
    <div className="bg-base-200 min-h-screen pb-4">

      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <Link href="/fieldops" className="btn btn-sm btn-outline flex items-center gap-1">
          <ArrowLeft size={16} />
          back
        </Link>
        <div className="avatar placeholder">
          <div className="bg-neutral text-neutral-content rounded-full w-9">
            <span className="text-sm font-bold">G</span>
          </div>
        </div>
        <Link href="/fieldops" className="btn btn-circle btn-outline">
          <Home size={20} />
        </Link>
      </div>

      {/* Title */}
      <h1 className="text-center text-3xl font-bold text-base-content mt-1 mb-4">
        Select Equipment
      </h1>

      {/* Search & Filter */}
      <div className="px-4 space-y-3 mb-4">
        <input
          type="text"
          placeholder="Search ..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input input-bordered w-full rounded-full"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as Category)}
          className="select select-bordered rounded-full w-auto"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

    {/* Equipment Grid */}
    <div className="grid grid-cols-3 gap-12 px-4">
      {filtered.map((item) => {
        const Icon = item.icon;
        const isSelected = selectedIds.includes(item.id);
        return (
          <div key={item.id} className={`flex flex-col items-center gap-8 ${
            item.inUse ? "opacity-40" : ""
          }`}>
            <div className="w-75 aspect-square rounded-full bg-base-300 flex items-center justify-center overflow-hidden">
              <Icon size={48} className="text-base-content" />
            </div>

            <p className="text-sm font-medium text-base-content text-center">{item.name}</p>

            {item.inUse ? (
              <span className="badge badge-ghost text-xs">In Use</span>
            ) : (
              <button
                onClick={() => toggleSelect(item.id)}
                className={`btn btn-m rounded-full px-20 ${
                  isSelected ? "btn-neutral" : "btn-outline"
                }`}
              >
                {isSelected ? "✓ Selected" : "Select"}
              </button>
            )}
          </div>
        );
      })}
    </div>

    </div>
  );
}
