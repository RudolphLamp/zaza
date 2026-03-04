import { ReactNode } from "react";
import { ChevronDown } from 'lucide-react';

interface containerProp {
    children: ReactNode;
}

export default function LFfilterContainer({ children }: containerProp) {
    return (
        <div className="w-3/4 flex flex-row justify-between items-center gap-4 mb-1 mx-auto">
            {children}
        </div>
    );
}
export function LFsearchBar() {
    return (
        <label className="input input-neutral font-black bg-gray-300">
            <svg className="h-[1em] opacity-50" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                <g
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    strokeWidth="2.5"
                    fill="none"
                    stroke="black"
                >
                    <circle cx="11" cy="11" r="8"></circle>
                    <path d="m21 21-4.3-4.3"></path>
                </g>
            </svg>
            <input type="search" required className="text-black font-bold" placeholder="Search" />
        </label>)
}
export function LFsortBy() {
    return (
        <div className="  dropdown dropdown-end  text-black">
            <div className="flex items-center " >
                <p className="text-center font-bold ">Sort by:</p>
                <div tabIndex={0} role="button" className="btn mx-2 m-1 bg-gray-300 text-black">
                    <ChevronDown size={16} />
                </div>    
            </div>
            <ul tabIndex={-1} className="dropdown-content menu outline outline-black bg-gray-300 rounded-box z-200 w-52 p-2 shadow-sm">
                <li><a>None</a></li>
                <li><a>Location</a></li>
                <li><a>Priority</a></li>
                <li><a>Category</a></li>
            </ul>
        </div>
    )
}