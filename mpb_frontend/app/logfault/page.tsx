"use client";

import React from "react";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Dropdown from "@/serviceComponents/dropdown";
import ImageUploadDnD from "@/serviceComponents/imageUploadDnD";
import { CATEGORIES, PRIORITIES, FALLBACK_LOCATION } from "@/app/logfault/constants";
import { Info } from "lucide-react";
import InfoTooltip from "@/serviceComponents/infoTooltip";

// Dynamically imports the map component only on the client (browsers can access window, servers can't to avoid server-side rendering issues
const MapComponent = dynamic(() => import("@/serviceComponents/map"), { ssr: false }) as any;

// Type definition for fault data to send to API
interface FaultData {
  category: string | null;
  priority: string | null;
  description: string | null;
  location: [number, number] | null;
  imageUrls: string[] | null;
  referenceNumber: string | null;
}

export default function LogFault() {
  //state to be changed
  const [category, setCategory] = useState<any>(null);
  const [description, setDescription] = useState<string | null>(null);
  const [priority, setPriority] = useState<any>(null);
  const [location, setLocation] = useState<[number, number] | null>(null);
  const [loading, setLoading] = useState(true);
  const [referenceNumber, setReferenceNumber] = useState<string | null>(null);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [longitude, setLongitude] = useState<number>(0);
  const [latitude, setLatitude] = useState<number>(0);

  // Consolidated fault data ready for API
  const faultData: FaultData = {
    category: category?.label || null,
    priority: priority?.label || null,
    description,
    location,
    imageUrls: imageUrls.length > 0 ? imageUrls : null,
    referenceNumber,
  };
  // Get user's current location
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
        },
      );
    }
  }, []);

  // Generate reference number separately to avoid interfering with map mount
  useEffect(() => {
    const generateReferenceNumber = (): string => {
      const REFERENCE_NUMBER_LENGTH = 18;
      const REFERENCE_NUMBER_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
      return Array.from({ length: REFERENCE_NUMBER_LENGTH }, () =>
        REFERENCE_NUMBER_CHARS.charAt(Math.floor(Math.random() * REFERENCE_NUMBER_CHARS.length)),
      ).join("");
    };
    setReferenceNumber(generateReferenceNumber());
  }, []);

  //submit fault
  async function submitFault() {
    console.log("Submitting fault data:", faultData);
  }

  return (
    <div className="flex flex-col gap-3 mx-5 my-5">
      {/* Page Title */}
      <div className="p-2 text-3xl">Log a Fault</div>

      <div className="flex flex-col md:flex-row gap-3 md:justify-center md:items-start">
        <div className="flex flex-col gap-3 rounded-md md:w-[45%] ">
          {/* pick a category */}
          <div className="p-2 bg-primary flex flex-row justify-between rounded-md">
            <div className="flex bg-secondary rounded-md items-center p-2 flex-row justify-between gap-2">
              <label>Category</label>
              <InfoTooltip text="Choose the department responsible for this fault (e.g., Water, Electricity)." />
            </div>
            <div className="flex items-center w-[60%]">
              <Dropdown options={CATEGORIES} value={category} onSelect={(selected: any) => setCategory(selected)} />
            </div>
          </div>

          {/* pick the priority */}
          <div className="p-2 bg-primary flex flex-row justify-between rounded-md">
            <div className="flex bg-secondary rounded-md items-center p-2 flex-row gap-2">
              <label>Priority</label>
              <InfoTooltip text="Choose the priority for this fault (e.g., High, Medium, Low)." />
            </div>
            <div className="flex items-center w-[60%]">
              <Dropdown options={PRIORITIES} value={priority} onSelect={(selected: any) => setPriority(selected)} />
            </div>
          </div>

          {/* description */}
          <div className="p-2 bg-primary flex flex-col gap-1 rounded-md">
            <div className="bg-secondary w-fit p-2 rounded-md flex flex-row gap-2">
              <label className="">Description</label>
              <InfoTooltip text="Provide a short explanation of what the fault entails (e.g. The hosepipe ripped out the foundation due to high anxiety levels and bipolar" />
            </div>
            <div>
              {/* textbox for input */}
              <textarea
                className="textarea textarea-bordered w-full min-h-25 rounded-md"
                placeholder="Type here ..."
                value={description || ""}
                onChange={(e) => setDescription(e.target.value)}></textarea>
            </div>
          </div>

          {/* upload images */}
          <div className="p-2 bg-primary flex gap-2 flex-col rounded-md">
            <div className="flex flex-row justify-between">
              <div className="bg-secondary flex justify-center items-center w-fit p-2 rounded-md flex-row gap-2">
                <label>Images</label>
                <InfoTooltip text="Provide image or video evidence of the fault" />
              </div>
              <button className="btn btn-secondary flex justify-center items-center w-fit p-2 rounded-md">
                upload
              </button>
            </div>
            <ImageUploadDnD onImageChange={setImageUrls} />
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-md md:w-[45%]">
          {/* pick/confirm location */}
          <div className="p-2 bg-primary flex gap-2 flex-col rounded-md">
            <div className="bg-secondary flex justify-center items-center w-fit p-2 rounded-md flex-row gap-2">
              <label>location</label>
              <InfoTooltip text="This shows your current location, and by extension the location of the fault" />
            </div>
            {/* conditional rendering to only show map when it is ready */}
            {loading ? (
              <p>Getting your location...</p>
            ) : location ? (
              <MapComponent key={`${location[0]}-${location[1]}`} location={location} />
            ) : (
              <p>Unable to get location</p>
            )}
            <div>
              <div className="flex flex-row">
                <div>
                  <label>Longitude</label>
                </div>
                <div>{longitude || ""}</div>
              </div>
              <div className="flex flex-row">
                <div>
                  <label>Latitude</label>
                </div>
                <div>{latitude || ""}</div>
              </div>
            </div>
          </div>

          {/* reference number*/}
          <div className="p-2 bg-primary rounded-md flex gap-2 flex-col">
            <div className="bg-secondary flex justify-center items-center w-fit p-2 rounded-md flex-row gap-2">
              <label>Reference Number</label>
              <InfoTooltip text="This number uniquely identifies the fault" />
            </div>
            <div className="bg-white rounded-md text-primary p-2">
              <div>{referenceNumber || "Generating reference number..."}</div>
            </div>
          </div>
        {/* submit/confirm fault */}
        <div className="flex justify-end items-center h-fit">
          <button className="btn btn-primary" onClick={submitFault}>
            Confirm
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}
