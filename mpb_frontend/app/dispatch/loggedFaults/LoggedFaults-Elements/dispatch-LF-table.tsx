import LFData from "./LF-data";

// logged faults table 
export default function LoggedFaultsTable() {
    return (
        <div className=" h-full m-auto overflow-x-auto py-10">

            <table className="table  text-black font-bold table-lg table-pin-cols table-pin-rows">
                <thead className="">
                    <tr>
                        <th></th>
                        <td>Fault ID</td>
                        <td>Date & Time</td>
                        <td>Category</td>
                        <td>location</td>
                        <td>Priority</td>
                        <td>Status</td>

                    </tr>
                </thead>
                <tbody>

                    <LFData />
                    <LFData />
                    <LFData />
                    <LFData />

                </tbody>
            </table>

        </div>
    )
}