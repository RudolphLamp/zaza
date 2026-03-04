"use client"
import { useState } from "react";

const availableWorkers = [
    "Alice Johnson",
    "Benedict Smith",
    "Charlie Zondo",
    "Bob Smith",
    "Sphiso Prince",
    "Sophie Baek",
    "Fatima Reddy",

];

interface workerProp {
    names: string[];
}

export default function AssignedWorkers({ names }: workerProp) {
    const [assignedWorkers, setAssignedWorkers] = useState<string[]>(names);
    const [selectedWorker, setSelectedWorker] = useState<string>("");
    const [error, setError] = useState<string>("");

    //adding worker to the assigned list 
    const handleAddWorker = () => {
        if(!selectedWorker) {
            setError("Please select a worker first.");
            return;
        }
        if(assignedWorkers.includes(selectedWorker)){
            setError(`${selectedWorker} is already assigned.`);
            return;
        }
        
        setAssignedWorkers([...assignedWorkers, selectedWorker]);
        setSelectedWorker("");
        setError("");
    };

    const handleRemoveWorker = (name: string) => {
        setAssignedWorkers(assignedWorkers.filter((w) => w !== name));
    };

    const remainingWorkers = availableWorkers.filter(
        (w) => !assignedWorkers.includes(w)
    );


    return (
        <div className="flex flex-col gap-3 p-2 w-full items-center">
            <h1 className=" text-2xl ">Assigned workers</h1>

            {/*List of currently assigned workers */}

            {assignedWorkers.length === 0 && (
                <p className="text-sm text-gray-400">No workers assigned yet.</p>
            )}

            {assignedWorkers.map((workerName, index) =>(
                <div key={index} className="flex items-center justify-between gap-2 w-1/2 bg-gray-50 border border-gray-300 rounded-lg px-4 py-2">
                    <span className="text-sm">{workerName}</span>

                    {/*remove button-cross*/}
                    <button
                    onClick={() => handleRemoveWorker(workerName)}
                    className="btn btn-ghost btn-xs text-red-400 hover:text-red-600"
                    >
                        ✕
                    </button>
                </div>
            ))}

            {/*Divider */}
            <div className="divider w-full">Assign worker to work order </div>

            {/* Dropdown for selecting worker: dropdown and button only show if there are workers left*/}
            
            {remainingWorkers.length > 0 ? (
                <>
            <select
            className="select select-bordered w-1/2 text-white font-bold"
            value={selectedWorker}
            onChange={(e) => {
                setSelectedWorker(e.target.value);
                setError("");
            }}
            >
                <option value="">Select a worker...</option>
                {availableWorkers
                    .filter((w) => !assignedWorkers.includes(w))
                    .map((worker) =>(
                        <option key={worker} value={worker}>
                            {worker}
                        </option>
                    ))}
                
            </select>

            {/*error message */}
            {error && <p className="text-red-500 text-sm">{error}</p>}

            {/*added button*/}
            <button 
                onClick={handleAddWorker}
                className="btn btn-primary btn-sm w-1/2"
            >
                + Add Worker
            </button>

            </>

                ) : (
                    <p className="text-sm text-gray-400">
                        All available workers have been assigned.
                    </p>
                )}
                
                


        </div>
    );
}

