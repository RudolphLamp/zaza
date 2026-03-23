"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation"; // For redirection
import dynamic from "next/dynamic";
import Dropdown from "@/serviceComponents/dropdown";
import ImageUploadDnD from "@/serviceComponents/imageUploadDnD";
import { CATEGORIES, FALLBACK_LOCATION } from "@/app/services/logfault/constants";
import InfoTooltip from "@/serviceComponents/infoTooltip";

const MapComponent = dynamic(() => import("@/serviceComponents/map"), { ssr: false }) as any;

export default function LogFault() {
  const router = useRouter();
  
  // State for form fields
  const [category, setCategory] = useState<any>(null);
  const [description, setDescription] = useState<string | null>(null);
  const [location, setLocation] = useState<[number, number] | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false); // New submission state
  
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [longitude, setLongitude] = useState<number>(0);
  const [latitude, setLatitude] = useState<number>(0);

  // Address States
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("");

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  const MOCK_USER_ID = 1;

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLatitude(latitude);
          setLongitude(longitude);
          setLocation([latitude, longitude]);
          setLoading(false);
        },
        (error) => {
          console.error("Error getting location:", error);
          setLocation(FALLBACK_LOCATION);
          setLoading(false);
        }
      );
    }
  }, []);

  async function submitFault() {
    if (!category || !description) {
      alert("Please provide a category and description.");
      return;
    }

    setIsSubmitting(true);

    // Constructing the body as per the API Design (POST /api/services/faults)
    const payload = {
      user_id: MOCK_USER_ID,
      parent_category: category.label, // e.g., "Water"
      subcategory_name: "General",    // Defaulting to "General" if subcat isn't selected
      title: description.slice(0, 50), // Using first 50 chars as title
      description: description,
      priority: "MED",                // Default priority
      address: `${street}, ${city}, ${province}`.trim(),
      latitude: latitude,
      longitude: longitude
    };

    try {
      const response = await fetch(`${apiUrl}/api/services/faults`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (response.ok) {
        console.log("Fault logged successfully:", result.response);
        // Redirect user to the faults listing page
        router.push("/faults");
      } else {
        alert(`Error: ${result.response || "Failed to log fault"}`);
      }
    } catch (error) {
      console.error("Submission error:", error);
      alert("A network error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 mx-5 my-5">
      <div className="p-2 text-3xl font-bold">Log a Fault</div>

      <div className="flex flex-col md:flex-row gap-3 md:justify-center md:items-start">
        {/* Left Column */}
        <div className="flex flex-col gap-3 rounded-md md:w-[45%]">
          <div className="p-2 bg-primary flex flex-row justify-between rounded-md">
            <div className="flex bg-secondary rounded-md items-center p-2 flex-row justify-between gap-2 text-sm font-bold uppercase tracking-tight">
              <label>Category</label>
            </div>
            <div className="flex items-center w-[60%]">
              <Dropdown options={CATEGORIES} value={category} onSelect={setCategory} />
            </div>
          </div>

          <div className="p-2 bg-primary flex flex-col gap-1 rounded-md">
            <div className="bg-secondary w-fit p-2 rounded-md flex flex-row gap-2 text-sm font-bold uppercase tracking-tight">
              <label>Description</label>
            </div>
            <textarea
              className="textarea textarea-bordered w-full min-h-25 rounded-md text-black bg-white"
              placeholder="Provide details about the issue..."
              value={description || ""}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="p-2 bg-primary flex gap-2 flex-col rounded-md">
            <div className="bg-secondary flex justify-center items-center w-fit p-2 rounded-md gap-2 text-sm font-bold uppercase tracking-tight">
              <label>Images</label>
            </div>
            <ImageUploadDnD onImageChange={setImageUrls} />
          </div>
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-3 rounded-md md:w-[45%]">
          <div className="p-4 bg-primary flex gap-3 flex-col rounded-md">
            <div className="bg-secondary flex justify-center items-center w-fit p-2 rounded-md gap-2 text-sm font-bold uppercase tracking-tight">
              <label>Location</label>
            </div>

            {loading ? (
              <div className="h-48 flex items-center justify-center bg-white/10 rounded-lg">
                <span className="loading loading-spinner text-secondary"></span>
              </div>
            ) : (
              <div className="rounded-lg overflow-hidden border border-secondary shadow-sm">
                <MapComponent key={`${location?.[0]}`} location={location} />
              </div>
            )}
            
            <div className="text-[10px] flex flex-row justify-between opacity-70 px-1 font-mono">
              <span>LON: {longitude.toFixed(6)}</span>
              <span>LAT: {latitude.toFixed(6)}</span>
            </div>

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-secondary/50"></div>
              <span className="flex-shrink mx-4 text-[10px] font-black uppercase tracking-widest text-secondary-content/70">
                Or Enter Manually
              </span>
              <div className="flex-grow border-t border-secondary/50"></div>
            </div>

            <div className="flex flex-col gap-2 bg-secondary p-3 rounded-md">
              <input
                type="text"
                placeholder="Street Address"
                className="input input-bordered input-sm w-full bg-white text-black"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="City"
                  className="input input-bordered input-sm w-1/2 bg-white text-black"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Province"
                  className="input input-bordered input-sm w-1/2 bg-white text-black"
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end items-center h-fit">
            <button 
              className={`btn btn-primary w-full md:w-auto shadow-lg ${isSubmitting ? 'loading' : ''}`} 
              onClick={submitFault}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Confirm & Submit"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
