"use client";
import Link from "next/link";
import { ArrowLeft, Home, Image, Camera } from "lucide-react";
import { use } from "react";

export default function UploadEvidencePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  return (
    <div className="bg-base-200 min-h-screen pb-6">

      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <Link
          href={`/fieldops/work-orders/${id}`}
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
        Upload Evidence
      </h1>

      
      <div className="max-w-2xl mx-auto px-4 space-y-4">

        {/* Upload Area */}
        <div className="bg-base-100 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <Camera size={20} />
            Add Evidence
          </h3>

          <div className="bg-base-200 border-2 border-dashed border-base-300 rounded-xl p-8 flex flex-col items-center justify-center min-h-96 space-y-4">
            <Image size={40} className="opacity-50" />
            <p className="text-sm text-base-content opacity-60 text-center">
              Drag and drop files here or click to browse
            </p>
          </div>
        </div>

        {/* Notes Section */}
        <div className="bg-base-100 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-semibold text-lg">Notes</h3>
          <textarea
            placeholder="Add any notes about the work completed..."
            className="textarea textarea-bordered w-full min-h-32 rounded-xl"
          />
        </div>

        {/* Submit Button */}
        <button className="btn btn-primary w-full">
          Submit Evidence
        </button>

      </div>

    </div>
  );
}
