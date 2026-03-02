"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Home, Calendar, MapPin, AlertCircle, Package, FileText, Camera } from "lucide-react";

const jobDetails = {
    "WO-1":
    {
        id: "WO-1",
        title: "Potholes Fixed",
        location: "Location A",
        dateAssigned: "16 Jan 2026",
        dateCompleted: "20 Jan 2026",
        priority: "Medium",
        equipmentUsed: ["Jackhammer", "Asphalt Paver", "Compactor","Truck"],
        evidence: [
        { name: "Before photo", url: "#", type: "image" },
        { name: "After photo", url: "#", type: "image" },
        { name: "Work report", url: "#", type: "document" }
    ],
    notes: "Fixed 3 large potholes on Main Street. Used 2 kgs of asphalt. Road reopened after 2 hours."
    },
     "WO-2": 
    {
        id: "WO-2",
        title: "Electricity on main street fixed",
        location: "Location B",
        dateAssigned: "15 Jan 2026",
        dateCompleted: "17 Jan 2026",
        priority: "High",
        equipmentUsed: ["Voltage Tester", "Cable Stripper", "Safety Gear"],
        evidence: [
        { name: "Faulty cable", url: "#", type: "image" },
        { name: "Repair completion", url: "#", type: "image" }
    ],
    notes: "Replaced damaged underground cable. Power restored to 50 businesses."
  },
  "WO-3": 
  {
        id: "WO-3",
        title: "Sewage pipe maintenance",
        location: "Location C",
        dateAssigned: "14 Jan 2026",
        dateCompleted: "16 Jan 2026",
        priority: "High",
        equipmentUsed: ["Pipe Wrench", "Plunger", "Inspection Camera"],
        evidence: [
        { name: "Blockage location", url: "#", type: "image" },
        { name: "Repair video", url: "#", type: "video" }
    ],
    notes: "Cleared major blockage in main sewage line. Used high-pressure water jetting."
  },
  "WO-4": 
  {
        id: "WO-4",
        title: "Some problem fixed",
        location: "Location D",
        dateAssigned: "13 Jan 2026",
        dateCompleted: "15 Jan 2026",
        priority: "Low",
        equipmentUsed: ["Basic Tool Kit"],
        evidence: [
        { name: "Some problemm was fixed ", url: "#", type: "image" }
        ],
    notes: "Routine maintenance completed."
  }
};

  export default function JobDetailPage()
  {
    const params = useParams();
    const jobId = params.id as string;

    const job = jobDetails[jobId as keyof typeof jobDetails];

    if(!job){
      return (
      <div className="min-h-screen bg-base-200 p-4">
        <div className="flex items-center justify-between mb-6">
          <Link href="/fieldops/completed-jobs" className="flex items-center gap-1">
            <ArrowLeft size={20} />
            <span>back</span>
          </Link>
          <h1 className="text-xl font-semibold">Job Not Found</h1>
          <div className="w-10"></div>
        </div>
        <p>The job you're looking for doesn't exist.</p>
      </div>
    );
    }

     return (
    <div className="min-h-screen bg-base-200 p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link
          href="/fieldops/completed-jobs"
          className="btn btn-sm btn-outline flex items-center gap-1"
        >
          <ArrowLeft size={16} />
          back
        </Link>
        <h1 className="text-xl font-semibold">Job Information</h1>
        <Link href="/fieldops" className="btn btn-circle btn-outline">
          <Home size={18} />
        </Link>
      </div>

      {/* Main Content */}
      <div className="space-y-6">
        {/* Title Section */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <div className="text-sm text-gray-500 mb-1">{job.id}</div>
          <h2 className="text-2xl font-bold">{job.title}</h2>
        </div>

        {/* Details Grid */}
        <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <FileText size={20} />
            Details
          </h3>
          
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <MapPin size={18} className="text-gray-500 mt-0.5" />
              <div>
                <div className="text-sm text-gray-500">Location</div>
                <div>{job.location}</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar size={18} className="text-gray-500 mt-0.5" />
              <div className="flex-1">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-500">Date Assigned</div>
                    <div>{job.dateAssigned}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Date Completed</div>
                    <div>{job.dateCompleted}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <AlertCircle size={18} className="text-gray-500 mt-0.5" />
              <div>
                <div className="text-sm text-gray-500">Priority</div>
                <div>
                  <span className={`badge ${
                    job.priority === 'High' ? 'badge-error' :
                    job.priority === 'Medium' ? 'badge-warning' :
                    'badge-info'
                  }`}>
                    {job.priority}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Equipment Used */}
        <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <Package size={20} />
            Equipment Used
          </h3>
          
          <div className="flex flex-wrap gap-2">
            {job.equipmentUsed.map((item, index) => (
              <span key={index} className="badge badge-outline badge-lg p-3">
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Uploaded Evidence */}
        <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <Camera size={20} />
            Uploaded Evidence
          </h3>
          
          {job.evidence.length > 0 ? (
            <div className="space-y-2">
              {job.evidence.map((item, index) => (
                <Link 
                  key={index}
                  href={item.url}
                  className="flex items-center gap-3 p-3 bg-base-200 rounded-lg hover:bg-base-300 transition-colors"
                >
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    {item.type === 'image' ? '📷' : item.type === 'video' ? '🎥' : '📄'}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">{item.name}</div>
                    <div className="text-xs text-gray-500">{item.type}</div>
                  </div>
                  <span className="text-blue-600">View →</span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No evidence uploaded</p>
          )}
          
          {/* Upload More Button */}
          <button className="btn btn-outline w-full mt-4">
            + Upload More Evidence
          </button>
        </div>

        {/* Notes */}
        <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-semibold text-lg">Notes</h3>
          <p className="text-gray-700 leading-relaxed">{job.notes}</p>
          
          {/* Add Note Button */}
          <button className="btn btn-ghost btn-sm">
            + Add Note
          </button>
        </div>
      </div>
    </div>
  );
}
