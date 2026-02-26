import LFcard from "./LF-Modal";
import LFData, { TRprop } from "./LF-data";
import LFTableHeader, { HeadingTD } from "./LF-TH";


export default function LoggedFaultsTable() {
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
        <>
            <div className=" w-3/4 m-auto overflow-x-auto h-full">
                <table className="table  h-full text-black font-bold table-lg table-pin-cols table-pin-rows">
                    <thead>
                        <tr>
                            <LFTableHeader />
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
                        <LFData rowNumber={0}
                            faultId={mockData.faultId}
                            dateTime={mockData.dateTime}
                            category={mockData.category}
                            status={mockData.status}
                            priority={mockData.priority}
                            location={mockData.location}
                        />
                        {rowCount.map((_, index) => (
                            <LFData key={index} rowNumber={index + 1} />
                        ))}

                    </tbody>
                </table>

            </div>

            <LFcard modalId="work_order_modal" details={mockData} />

        </>
    );
}