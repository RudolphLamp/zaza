"use client";

import React from "react";
import { useState, useEffect } from "react";
import dynamic from 'next/dynamic';
import Dropdown from "@/components/dropdown";
import ImageUploadDnD from "@/components/imageuploaddnd";
import { CATEGORIES, PRIORITIES, FALLBACK_LOCATION } from "@/src/lib/constants";

// Dynamically imports the map component only on the client (browsers can access window, servers can't to avoid server-side rendering issues
const MapComponent = dynamic(() => import('@/components/map'), { ssr: false }) as any;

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

  // Generate reference number separately to avoid interfering with map mount
  useEffect(() => {
    const generateReferenceNumber = (): string => {
      const REFERENCE_NUMBER_LENGTH = 18;
      const REFERENCE_NUMBER_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
      return Array.from({ length: REFERENCE_NUMBER_LENGTH }, () =>
        REFERENCE_NUMBER_CHARS.charAt(Math.floor(Math.random() * REFERENCE_NUMBER_CHARS.length))
      ).join('');
    };
    setReferenceNumber(generateReferenceNumber());
  }, []);

  //submit fault
  async function submitFault() {
    console.log('Submitting fault data:', faultData);
  }


  return (
    <div className="flex flex-col gap-5">
      {/* Page Title */}
      <div className="padding-4 bg-primary">Log a Fault</div>
      {/* pick a category */}
      <div>
        <h2>Category</h2>
        <Dropdown 
          options={CATEGORIES} 
          value={category}
          onSelect={(selected: any) => setCategory(selected)}
        />
      </div>
      {/* pick the priority */}
      <div className="padding-4 bg-primary">
        <h2>Priority</h2>
        <Dropdown
          placeholder="Select Priority"
          options={PRIORITIES}
          value={priority}
          onSelect={(selected: any) => setPriority(selected)}
        />
      </div >
      {/* description */}
      <div className="padding-4 bg-primary">
        <h2>Description</h2>
        <div>
          {/* textbox for input */}
          <input
            type="text"
            placeholder="Description"
            value={description || ""}
            onChange={(e) => setDescription(e.target.value)}
          ></input>
        </div>
      </div>
      {/* upload images */}
      <div className="padding-4 bg-primary">
        <h2>Upload Images/Videos</h2>
        <button className="btn btn-secondary">add Image or Video</button>
        <ImageUploadDnD onImageChange={setImageUrls} />
      </div>
      {/* pick/confirm location */}
      <div className="padding-4 bg-primary">
        <h2>Location</h2>
        {/* conditional rendering to only show map when it is ready */}
        {loading ? (
          <p>Getting your location...</p>
        ) : location ? (
          <MapComponent key={`${location[0]}-${location[1]}`} location={location} />
        ) : (
          <p>Unable to get location</p>
        )}
      </div>
      {/* Show auto generated reference number for fault to be logged */}
      <div className="padding-4 bg-primary">
        <h2>Reference Number</h2>
        <div>{referenceNumber || "Generating reference number..."}</div>
      </div>
      {/* submit/confirm fault */}
      <div className="padding-4 bg-primary">
        <button
          className="btn btn-primary"
          onClick={submitFault}
        >Confirm</button>
      </div>
    </div>
  );
}
