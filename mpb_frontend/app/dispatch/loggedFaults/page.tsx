// This will be the dashboard of the dispatch team 
import LoggedFaultsTable from "./LoggedFaults-Elements/dispatch-LF-table";

// Top level cards [ Total Open Faults, Unassigned Faults, Criticla Tasks , Active Teams (TBC) ] , 
// Mid level [Outstanding Work orders]
// Low level [Dispatched Units by Department, Dispatched Units by location]
export default function LoggedFaults() {

    return (
        <div className="h-screen bg-gray-200 justify-center content-center w-full text-center overflow-y-hidden ">
            <h1 className="text-4xl text-black">Fault center</h1>
            <div className="h-full p-10">
                <LoggedFaultsTable />
            </div>

        </div>
    )
}