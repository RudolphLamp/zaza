'use client';

import LFcard from "./LF-Modal";
import LFData, { TRprop } from "./LF-data";
import LFTableHeader, { HeadingTD } from "./LF-TH";
import LFfilterContainer, { LFsearchBar, LFsortBy } from "./filteringElements";
import {useState, useMemo} from "react"; //


export default function LoggedFaultsTable() {

    // Mock data
    const mockFaults = [
        {
            rowNumber: 1,
            faultId: "FLT-1024",
            dateTime: "2026-02-26 14:30",
            category: "Electrical",
            location: "Warehouse Sector B",
            priority: "Critical",
            status: "Open",
        },
        {
            rowNumber: 2,
            faultId: "FLT-1023",
            dateTime: "2026-02-25 10:15",
            category: "Mechanical",
            location: "Factory Floor A",
            priority: "High",
            status: "In Progress",
        },
        {
            rowNumber: 3,
            faultId: "FLT-1022",
            dateTime: "2026-02-24 09:00",
            category: "Plumbing",
            location: "Warehouse Sector B",
            priority: "Medium",
            status: "Closed",
    },
    {
            rowNumber: 4,
            faultId: "FLT-1021",
            dateTime: "2026-02-23 15:45",
            category: "Electrical",
            location: "Factory Floor A",
            priority: "Low",
            status: "Closed",
    },
    {
            rowNumber: 5,
            faultId: "FLT-1020",
            dateTime: "2026-02-22 11:20",
            category: "HVAC",
            location: "Warehouse Sector B",
            priority: "High",
            status: "Open",
        },
    ];

    //filter state
    const [locationFilter, setLocationFilter] = useState<string | null>(null);
    const [priorityFilter, setPriorityFilter] = useState<string | null>(null);
    const [categoryFilter, setCategoryFilter] = useState<string | null>(null);

    //Get Unique Data for filter
    const locations = useMemo(
        () => Array.from(new Set(mockFaults.map((f) => f.location))).sort(),
        []
    );

    const priority = useMemo(
        () => Array.from(new Set(mockFaults.map((f) => f.priority))).sort(),
        []
    );

    const categories = useMemo(
        () => Array.from(new Set(mockFaults.map((f) => f.category))).sort(),
        []
    );

    // Filter logic
    const filteredFaults = useMemo(() => {
    return mockFaults.filter((fault) => {
        if (locationFilter && fault.location !== locationFilter) return false;
        if (priorityFilter && fault.priority !== priorityFilter) return false;
        if (categoryFilter && fault.category !== categoryFilter) return false;
        return true;
    });
    }, [locationFilter, priorityFilter, categoryFilter]);

    const resetFilters = () => {
        setLocationFilter(null);
        setPriorityFilter(null);
        setCategoryFilter(null);
    };


    // Creates an array of 50 empty items to map over
    const rowCount = Array.from({ length: 50 });
    let mockData = {
        "rowNumber": 1,
        "faultId": "FLT-1024",
        "dateTime": "2026-02-26 14:30",
        "category": "Electrical",
        "location": "Warehouse Sector B",
        "priority": "Critical",
        "status": "Open"
        
    } as TRprop;

    return (
        <div className="justify-center items-center content-center w-full h-full">

        <LFfilterContainer>
                <LFsearchBar />
                <LFsortBy />
        </LFfilterContainer>

        {/* NEW FILTER SECTION - Location & Category */}
        <div className="w-3/4 mx-auto p-4 bg-gray-200 rounded-lg mb-4 border-2 border-gray-400">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            {/* Location Filter */}
            <div className="flex flex-col gap-2 w-full md:w-auto">
                <label className="font-bold text-sm text-black">Location:</label>
                <select
                    value={locationFilter || ""}
                    onChange={(e) => setLocationFilter(e.target.value || null)}
                    className="select select-bordered select-sm bg-white text-black font-bold w-full md:w-48"
                >
                <option value="">All Locations</option>
                {locations.map((loc) => (
                    <option key={loc} value={loc}>
                        {loc}
                    </option>
                ))}
                </select>
            </div>
            
            {/* Priority Filter */}
            <div className="flex flex-col gap-2 w-full md:w-auto">
                <label className="font-bold text-sm text-black">Priority:</label>
                <select
                    value={priorityFilter || ""}
                    onChange={(e) => setPriorityFilter(e.target.value || null)}
                    className="select select-bordered select-sm bg-white text-black font-bold w-full md:w-48"
                    >       
                <option value="">All Priorities</option>
                {priority.map((pri) => (
                    <option key={pri} value={pri}>
                        {pri}
                    </option>
                ))}
                </select>
            </div>

            {/* Category Filter */}
            <div className="flex flex-col gap-2 w-full md:w-auto">
                <label className="font-bold text-sm text-black">Category:</label>
                <select
                    value={categoryFilter || ""}
                    onChange={(e) => setCategoryFilter(e.target.value || null)}
                    className="select select-bordered select-sm bg-white text-black font-bold w-full md:w-48"
                    >       
                <option value="">All Categories</option>
                {categories.map((cat) => (
                    <option key={cat} value={cat}>
                        {cat}
                    </option>
                ))}
                </select>
            </div>

            {/* Result Count & Reset */}
            <div className="flex items-center gap-4">
                <span className="font-bold text-sm text-black">
                    Results: <span className="text-lg">{filteredFaults.length}</span>
                </span>
                <button
                    onClick={resetFilters}
                    className="btn btn-sm btn-outline bg-gray-300 text-black hover:bg-gray-400"
                >
                Reset
                </button>
                </div>
            </div>

        </div>

            
            <div className="border-2 border-black w-3/4 m-auto h-[70%] overflow-x-auto overflow-y-scroll ">

                <table className="table   text-black font-bold table-lg table-pin-cols table-pin-rows">
                    <thead>
                        <tr>
                            <LFTableHeader />
                            <HeadingTD></HeadingTD>
                            <HeadingTD>Fault ID</HeadingTD>
                            <HeadingTD>Date & Time</HeadingTD>
                            <HeadingTD>Category</HeadingTD>
                            <HeadingTD>Location</HeadingTD>
                            <HeadingTD>Priority</HeadingTD>
                            <HeadingTD>Status</HeadingTD>
                            <HeadingTD>Create Work Order</HeadingTD>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredFaults.map((fault) => (
                            <LFData
                            key={fault.faultId}
                            rowNumber={fault.rowNumber}
                            faultId={fault.faultId}
                            dateTime={fault.dateTime}
                            category={fault.category}
                            status={fault.status}
                            priority={fault.priority}
                            location={fault.location}
                            />
                        ))}
                        
                        {rowCount.map((_, index) => (
                            <LFData key={`empty-${index}`} rowNumber={filteredFaults.length + index + 1} />
                        ))}

                    </tbody>
                </table>

            </div>

            {/* ⬇️ ADD HERE - After the table div, before LFcard */}
            <div className="w-3/4 mx-auto flex justify-end items-center gap-6 py-6">
                <button className="btn btn-outline bg-white border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-white hover:border-yellow-500 px-8 rounded-full">
                    Mark Duplicate
                </button>
                <button className="btn btn-outline  bg-white border-red-500 text-red-500 hover:bg-red-500 hover:text-white hover:border-red-500 px-8 rounded-full">
                    Reject
                </button>
                <button className="btn btn-outline  bg-white border-green-500 text-green-500 hover:bg-green-500 hover:text-white hover:border-green-500 px-8 rounded-full">
                    Approve
                </button>
            </div>

            <LFcard modalId="work_order_modal" details={mockData} />

        </div>
    );
}