"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Home, User, Check, X } from "lucide-react";
import { useState } from "react";

//just use mock data for now until we have the backend sorted out
const teamMembers = [
  { id: "1", name: "Mahadio Tlaka", role: "Electrician", present: true },
  { id: "2", name: "Nico Theoron", role: "Plumber", present: false },
  { id: "3", name: "Antony van Straten", role: "Assistant", present: true },
  { id: "4", name: "Retshepile Nkwana", role: "Driver", present: false },
  { id: "5", name: "Gabriela Berimbau", role: "Technician", present: true},
  { id: "6", name: "Kudakwashe Mujuru", role: "Plumber", present: false },
  { id: "7", name: "Abhay Rooplall", role: "Technician", present: true },
  { id: "8", name: "Warona Moleboge", role: "Electrician", present: false },
  { id: "9", name: "Franky Liu", role: "Assistant", present: true },
  { id: "10", name: "Josua Louw", role: "Plumber", present: false },

];

function WorkerCard({ 
  worker, 
  onToggle 
}: { 
  worker: typeof teamMembers[0];
  onToggle: (id: string) => void;
}) {
  return (
    <div className="flex items-center justify-between p-4 bg-white rounded-lg shadow-sm">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
          <User size={20} className="text-gray-600" />
        </div>
        <div>
          <div className="font-medium">{worker.name}</div>
          <div className="text-sm text-gray-500">{worker.role}</div>
        </div>
      </div>
      
      <button
        onClick={() => onToggle(worker.id)}
        className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
          worker.present 
            ? 'bg-green-100 text-green-600' 
            : 'bg-red-100 text-red-600'
        }`}
      >
        {worker.present ? <Check size={20} /> : <X size={20} />}
      </button>
    </div>
  );
}

export default function RollCallPage() {
  const params = useParams();
  const workOrderId = params.id as string;
  const [workers, setWorkers] = useState(teamMembers);

  const toggleWorker = (id: string) => {
    setWorkers(workers.map(w => 
      w.id === id ? { ...w, present: !w.present } : w
    ));
  };

  const presentCount = workers.filter(w => w.present).length;

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Link 
          href={`/fieldops/work-orders/${workOrderId}`}
          className="flex items-center gap-1 text-gray-600"
        >
          <ArrowLeft size={20} />
          <span>back</span>
        </Link>
        <h1 className="text-xl font-semibold">Roll Call</h1>
        <Link href="/fieldops" className="text-gray-600">
          <Home size={20} />
        </Link>
      </div>

      {/* Work Order Info */}
      <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
        <div className="text-sm text-gray-500">Work Order: {workOrderId}</div>
        <div className="font-medium">Fix Leaking Pipe</div>
      </div>

      {/* Progress */}
      <div className="mb-4 flex justify-between items-center">
        <span className="text-sm font-medium">
          {presentCount} of {workers.length} present
        </span>
        <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-green-500 transition-all"
            style={{ width: `${(presentCount / workers.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Worker List */}
      <div className="space-y-3 mb-6">
        {workers.map(worker => (
          <WorkerCard 
            key={worker.id} 
            worker={worker} 
            onToggle={toggleWorker}
          />
        ))}
      </div>

      {/* Start Button */}
      <Link
      //Static ID for now purely for navigation
        href={`/fieldops/work-orders/1/upload-evidence`}
        // href={`/fieldops/work-orders/${workOrderId}/in-progress`}
        className="btn btn-primary w-full"
      >
        START WORK ({presentCount} workers present)
      </Link>
    </div>
  );
}