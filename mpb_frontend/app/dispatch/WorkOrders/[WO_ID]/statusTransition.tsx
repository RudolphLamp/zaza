"use client"
import { useState } from "react";

type WorkOrderStatus = "Pending" | "In Progress" | "Quality Check" | "Resolved";
const statusFlow: WorkOrderStatus[] = ["Pending", "In Progress", "Quality Check", "Resolved"];


const statusColors: Record<WorkOrderStatus, string> ={
 "Pending": "badge-warning",
 "In Progress": "badge-info",
 "Quality Check": "badge-secondary",
 "Resolved": "badge-success",

};

export default function StatusTransition(){
    const [currentStatus, setCurrentStatus] = useState<WorkOrderStatus>("Pending");
    const currentIndex = statusFlow.indexOf(currentStatus);
    const nextStatus = statusFlow[currentIndex +1];
    const prevStatus = statusFlow[currentIndex -1];

     return (
        <div className="flex flex-col items-center gap-4 p-4 w-full">

        <div className="flex items-center gap-2">
         <span className="text-sm text-gray-500 font-medium">Current Status:</span>
         <span className={`badge badge-lg ${statusColors[currentStatus]}`}>
            {currentStatus}
         </span>
    </div>


{/*status progress bar*/}
    <ul className="steps steps-horizontal w-full">
        {statusFlow.map((status, index) =>(
            <li
                key={status}
                className={`step ${index <= currentIndex ? "step-primary" : ""}`}
                >
                    {status}
                </li>
        ))}
    </ul>

{/*transition buttons */}
    <div className="flex gap-4 mt-2">
        {prevStatus &&(
            <button
                onClick={() => setCurrentStatus(prevStatus)}
                className="btn btn-outline btn-sm"
                >
                  ← Back to {prevStatus}
                </button>
        )}

            {nextStatus &&(
            <button
                onClick={() => setCurrentStatus(nextStatus)}
                className="btn btn-primary btn-sm"
                >
                    Move to {nextStatus} →
                </button>
        )}

{/*resolved message*/}
        {!nextStatus && (
            <div className="badge badge-success badge-lg gap-2">
               ✅ Work Order Resolved 
            </div>
        )}
        
    </div>
</div>
     );
}