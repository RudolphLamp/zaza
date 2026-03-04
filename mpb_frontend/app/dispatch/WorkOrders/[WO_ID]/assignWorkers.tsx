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

    // The worker designated as Team Lead (null if none assigned yet)
    const [teamLead, setTeamLead] = useState<string | null>(null);

    // Currently selected worker in the Team Lead dropdown
    const [selectedTeamLead, setSelectedTeamLead] = useState<string>("");

    //adding worker to the assigned list 
    const handleAddWorker = () => {
        if (!selectedWorker) {
            setError("Please select a worker first.");
            return;
        }
        if (assignedWorkers.includes(selectedWorker)) {
            setError(`${selectedWorker} is already assigned.`);
            return;
        }
        setAssignedWorkers([...assignedWorkers, selectedWorker]);
        setSelectedWorker("");
        setError("");
    };

    // Removes a worker — also clears team lead if that worker was the team lead
    const handleRemoveWorker = (name: string) => {
        setAssignedWorkers(assignedWorkers.filter((w) => w !== name));
        if (teamLead === name) setTeamLead(null);
    };

    // Assigns the selected worker as Team Lead
    const handleAssignTeamLead = () => {
        if (!selectedTeamLead) return;
        setTeamLead(selectedTeamLead);
        setSelectedTeamLead("");
    };

    // Removes the current Team Lead designation
    const handleRemoveTeamLead = () => {
        setTeamLead(null);
    };

    const remainingWorkers = availableWorkers.filter(
        (w) => !assignedWorkers.includes(w)
    );

    return (
        <div className="flex flex-col gap-3 p-2 w-full items-center">
            <h1 className="text-2xl">Assigned workers</h1>

            {assignedWorkers.length === 0 && (
                <p className="text-sm text-gray-400">No workers assigned yet.</p>
            )}

            {assignedWorkers.map((workerName, index) => (
                <div key={index} className="flex items-center justify-between gap-2 w-1/2 bg-gray-50 border border-gray-300 rounded-lg px-4 py-2">
                    <span className="text-sm">{workerName}</span>

                    {/* Team Lead badge — only shown on the designated team lead */}
                    {teamLead === workerName && (
                        <span className="badge badge-warning text-xs font-bold">Team Lead</span>
                    )}

                    <button
                        onClick={() => handleRemoveWorker(workerName)}
                        className="btn btn-ghost btn-xs text-red-400 hover:text-red-600"
                    >
                        ✕
                    </button>
                </div>
            ))}

            <div className="divider w-full">Assign worker to work order</div>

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
                            .map((worker) => (
                                <option key={worker} value={worker}>
                                    {worker}
                                </option>
                            ))}
                    </select>

                    {error && <p className="text-red-500 text-sm">{error}</p>}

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

            {/* ── Team Lead Assignment (FR 2.1.1 Task 3) ────────────────────── */}
            {assignedWorkers.length > 0 && (
                <>
                    <div className="divider w-full">Assign Team Lead</div>

                    {/* Show current team lead if one is assigned */}
                    {teamLead ? (
                        <div className="flex items-center justify-between gap-2 w-1/2 bg-yellow-50 border border-yellow-300 rounded-lg px-4 py-2">
                            <span className="text-sm font-semibold">{teamLead}</span>
                            <span className="badge badge-warning text-xs font-bold">Team Lead</span>
                            {/* Button to remove team lead designation */}
                            <button
                                onClick={handleRemoveTeamLead}
                                className="btn btn-ghost btn-xs text-red-400 hover:text-red-600"
                            >
                                ✕
                            </button>
                        </div>
                    ) : (
                        <>
                            {/* Dropdown to pick a team lead from assigned workers */}
                            <select
                                className="select select-bordered w-1/2 text-white font-bold"
                                value={selectedTeamLead}
                                onChange={(e) => setSelectedTeamLead(e.target.value)}
                            >
                                <option value="">Select a team lead...</option>
                                {assignedWorkers.map((worker) => (
                                    <option key={worker} value={worker}>
                                        {worker}
                                    </option>
                                ))}
                            </select>

                            {/* Assign team lead button */}
                            <button
                                onClick={handleAssignTeamLead}
                                disabled={!selectedTeamLead}
                                className="btn btn-primary btn-sm w-1/2"
                            >
                                Assign Team Lead
                            </button>
                        </>
                    )}
                </>
            )}
        </div>
    );
}