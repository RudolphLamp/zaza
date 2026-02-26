"use client"
export interface TRprop {
    rowNumber: number;
    faultId?: string;
    dateTime?: string;
    category?: string;
    location?: string;
    priority?: string;
    status?: string;
}

export default function LFData({
    rowNumber, faultId, dateTime, category, location, priority, status
}: TRprop) {
    return (
        <tr className="even:bg-black/5 hover:bg-gray-500/50 group">
            <th className="bg-gray-300 group-hover:bg-gray-500">
                {rowNumber}
            </th>

            <DispatchTD>{faultId || "cell"}</DispatchTD>
            <DispatchTD>{dateTime || "cell"}</DispatchTD>
            <DispatchTD>{category || "cell"}</DispatchTD>
            <DispatchTD>{location || "cell"}</DispatchTD>


                <DispatchTD>
                    {priority === "Critical" ? (
                        <div className="badge badge-error">{priority}</div>
                    ) : (
                        <div className="badge badge-info">{priority || "cell"}</div>
                    )}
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
