"use client"
import { Suspense, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Home } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { useRef, ComponentType } from "react";
import { GiScrewdriver, GiDrill, GiHammerNails, GiGloves, GiBoots } from "react-icons/gi";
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
  { id: 1,  name: "Drill A",       category: "Power Tools", icon: GiDrill,       inUse: false },
  { id: 2,  name: "Screwdriver A", category: "Hand Tools",  icon: GiScrewdriver, inUse: false },
  { id: 3,  name: "Drill B",       category: "Power Tools", icon: GiDrill,       inUse: false },
  { id: 4,  name: "Wrench A",      category: "Hand Tools",  icon: FaWrench,      inUse: false },
  { id: 5,  name: "Drill C",       category: "Power Tools", icon: GiDrill,       inUse: false },
  { id: 6,  name: "Hammer A",      category: "Hand Tools",  icon: GiHammerNails, inUse: true  },
  { id: 7,  name: "Wrench B",      category: "Hand Tools",  icon: FaWrench,      inUse: false },
  { id: 8,  name: "Drill D",       category: "Power Tools", icon: GiDrill,       inUse: false },
  { id: 9,  name: "Hammer B",      category: "Hand Tools",  icon: GiHammerNails, inUse: false },
  { id: 10, name: "Safety Gloves", category: "Safety Gear", icon: GiGloves,      inUse: false },
  { id: 11, name: "Boots",         category: "Safety Gear", icon: GiBoots,       inUse: false },
  { id: 12, name: "Boots",         category: "Safety Gear", icon: GiBoots,       inUse: false },
];

export default function SelectEquipmentPage() {
  return (
    <Suspense fallback={<div>Loading equipment...</div>}>
      <SelectEquipmentContent />
    </Suspense>
  );
}

function SelectEquipmentContent() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const modalRef     = useRef<HTMLDialogElement>(null);

  const [equipmentItems, setEquipmentItems] = useState<EquipmentItem[]>(EQUIPMENT_ITEMS);
  const [search, setSearch]                 = useState("");
  const [category, setCategory]             = useState<Category>("All");
  const [selectedIds, setSelectedIds]       = useState<number[]>([]);

  // If returnTo is set, this page was opened from a work order
  const returnTo = searchParams.get("returnTo");

  const filtered = equipmentItems.filter((item) => {
    const matchSearch   = item.name.toLowerCase().includes(search.toLowerCase());
    const matchCategory = category === "All" || item.category === category;
    return matchSearch && matchCategory;
  });

  const toggleSelect = (id: number) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );

  const handleFinish = () => {
    if (selectedIds.length === 0) return;

    // Mark selected items as inUse
    setEquipmentItems((prev) =>
      prev.map((item) =>
        selectedIds.includes(item.id) ? { ...item, inUse: true } : item
      )
    );

    if (returnTo) {
      // Came from a work order — ask if they want to also select a vehicle or go back
      modalRef.current?.showModal();
    } else {
      // Normal happy path — continue to vehicles
      router.push(`/fieldops/vehicles?equipment=${selectedIds.join(",")}`);
    }
  };

  const handleSkip = () => {
    if (returnTo) {
      router.push(`/fieldops/work-orders/${returnTo}`);
    } else {
      router.push("/fieldops/vehicles?equipment=");
    }
  };

  const handleGoToVehicles = () => {
    modalRef.current?.close();

    router.push(`/fieldops/vehicles?equipment=${selectedIds.join(",")}&returnTo=${returnTo}`);
  };

  const handleGoBackToWorkOrder = () => {
    modalRef.current?.close();
    router.push(`/fieldops/work-orders/${returnTo}?equipment=${selectedIds.join(",")}`);
  };

  return (
    <div className="bg-base-200 min-h-screen pb-6">

      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <Link
          href={returnTo ? `/fieldops/work-orders/${returnTo}` : "/fieldops"}
          className="btn btn-sm btn-outline flex items-center gap-1"
        >
          <ArrowLeft size={16} />
          back
        </Link>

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
            <div
              key={item.id}
              className={`flex flex-col items-center gap-8 ${
                item.inUse ? "opacity-40 pointer-events-none" : ""
              }`}
            >
              <div className="w-75 aspect-square rounded-full bg-base-300 flex items-center justify-center overflow-hidden">
                <Icon size={48} className="text-base-content" />
              </div>

              <p className="text-sm font-medium text-base-content text-center">
                {item.name}
              </p>

              {item.inUse ? (
                <span className="badge badge-ghost text-xs">In Use</span>
              ) : (
                <button
                  onClick={() => toggleSelect(item.id)}
                  className={`btn btn-sm rounded-full px-10 ${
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

      {/* Selected count */}
      <p className="text-sm text-base-content opacity-60 text-center mt-8">
        {selectedIds.length} item{selectedIds.length !== 1 ? "s" : ""} selected
      </p>

      {/* Finish / Skip */}
      <div className="flex justify-center items-center mt-4 gap-2">
        <button
          onClick={handleFinish}
          disabled={selectedIds.length === 0}
          className="btn btn-neutral btn-wide rounded-2xl text-lg disabled:opacity-40"
        >
          Finish
        </button>
        {selectedIds.length === 0 && (
          <button
            onClick={handleSkip}
            className="btn btn-ghost btn-sm rounded-2xl text-base-content opacity-60"
          >
            Skip — no equipment needed
          </button>
        )}
      </div>

      {/* Modal — only shown when coming from a work order (returnTo is set) */}
      <dialog ref={modalRef} className="modal">
        <div className="modal-box space-y-4">

          <h3 className="font-bold text-xl text-base-content">What would you like to do next?</h3>
          <p className="text-sm text-base-content opacity-60">
            Your equipment selection has been saved. Would you like to also select a vehicle, or go back to the work order?
          </p>

          <div className="modal-action flex-col gap-3">
            {/* Primary action - continue to vehicles */}
            <button
              className="btn btn-neutral w-full rounded-xl"
              onClick={handleGoToVehicles}
            >
              Also Select a Vehicle
            </button>

            {/* Secondary action - return to work order */}
            <button
              className="btn btn-outline w-full rounded-xl"
              onClick={handleGoBackToWorkOrder}
            >
              Go Back to Work Order
            </button>
          </div>

        </div>

        {/* Click outside to close */}
        <form method="dialog" className="modal-backdrop">
          <button>close</button>
        </form>
      </dialog>

    </div>
  );
}