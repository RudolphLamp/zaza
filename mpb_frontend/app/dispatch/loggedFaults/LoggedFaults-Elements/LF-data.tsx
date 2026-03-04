"use client"
export interface TRprop {
    rowNumber: number;
    isSelected?: boolean;
    faultId?: string;
    dateTime?: string;
    category?: string;
    location?: string;
    priority?: string;
    status?: string;
}

export default function LFData({
    rowNumber, isSelected, faultId, dateTime, category, location, priority, status
}: TRprop) {

    const getPriorityColor = (priority?: string) => {
        switch(priority) {
            case "Critical":
                return "bg-red-500 text-white";
            case "High":
                return "bg-orange-500 text-white";
            case "Medium":
                return "bg-yellow-500 text-black";
            case "Low":
                return "bg-green-500 text-white";
            default:
                return "bg-gray-300 text-black";
        }
    };

    
    return (
        <tr className="even:bg-black/5 hover:bg-gray-500/50 group">
            <th className="bg-gray-300 group-hover:bg-gray-500">
                {rowNumber}
            </th>


            <DispatchTD>
                <input type="checkbox" className="checkbox checkbox-sm border-black-600 bg-gray-400 checked:border-green-500 checked:bg-green-400 checked:text-green-800"></input>
            </DispatchTD>

            <DispatchTD>{faultId || "cell"}</DispatchTD>
            <DispatchTD>{dateTime || "cell"}</DispatchTD>
            <DispatchTD>{category || "cell"}</DispatchTD>
            <DispatchTD>{location || "cell"}</DispatchTD>


            <DispatchTD>
                <span className={`px-3 py-0.5 rounded-full text-m font-bold ${getPriorityColor(priority)}`}>
                    {priority}
                </span>
            </DispatchTD>

            <DispatchTD>{status || "cell"}</DispatchTD>

            {/* Fixed: Changed align-middle to items-center and added h-full logic */}
            <DispatchTD className="flex justify-center items-center h-full ">
                <button
                    className="btn btn-black btn-sm"
                    onClick={() => {
                        const modal = document.getElementById('work_order_modal') as HTMLDialogElement;
                        modal?.showModal();
                    }}
                >
                    View
                </button>
            </DispatchTD>
        </tr >
    );
}
interface TDProp {
    children: React.ReactNode,
    className?: string
}

export function DispatchTD({ children, className = "" }: TDProp) {
    return (
        <td className={`text-center ${className}`}>
            {children}
        </td>
    );
}
