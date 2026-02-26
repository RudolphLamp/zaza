// This will be the dashboard of the dispatch team 

import DispatchDashboardCard, { Size } from "./DashboardElements/DashboardCard";



// Top level cards [ Total Open Faults, Unassigned Faults, Criticla Tasks , Active Teams (TBC) ] , 
// Mid level [Outstanding Work orders]
// Low level [Dispatched Units by Department, Dispatched Units by location]
export default function DispatchDashboard() {

    return (
        <div className="h-screen w-full bg-gray-200 ">
            <div className=" flex w-full md:h-[25%] p-10 pb-5  gap-x-5  ">
                <DispatchDashboardCard placeHolderText="Total Open Faults" size={Size.small} ></DispatchDashboardCard>
                <DispatchDashboardCard placeHolderText="Unassigned Faults" size={Size.small}></DispatchDashboardCard>
                <DispatchDashboardCard placeHolderText="Active Teams" size={Size.small}></DispatchDashboardCard>
            </div>
            <div className=" flex w-full md:h-[40%] p-10 pb-5  gap-x-5  ">
                <DispatchDashboardCard placeHolderText="Teams dispatched" size={Size.large}></DispatchDashboardCard>
            </div>
            <div className=" flex w-full md:h-[35%] p-10   gap-x-5  ">
                <DispatchDashboardCard placeHolderText="Dispatched units by department" size={Size.medium}  ></DispatchDashboardCard>
                <DispatchDashboardCard placeHolderText="Dispatched units by location" size={Size.medium}  ></DispatchDashboardCard>
            </div>
        </div>
    )
}