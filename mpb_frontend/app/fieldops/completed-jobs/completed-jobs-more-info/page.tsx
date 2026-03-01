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
        equipmentUsed: ["Jackhammer", "Asphalt Paver", "Compactor"],
        evidence: [
        { name: "Before photo", url: "#", type: "image" },
        { name: "After photo", url: "#", type: "image" },
        { name: "Work report", url: "#", type: "document" }
    ],
    notes: "Fixed 3 large potholes on Main Street. Used 2 tons of asphalt. Road reopened after 2 hours."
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
  };

  export default function JonDetailPage()
  {
    const params = useParams();
    const jobId = params.is as string;

    const job = jobDetailsData[jo] //finish off from here - laptop is flat 
  }
