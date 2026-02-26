// This will be the dashboard of the dispatch team 

import CardContainer, { sizeContainer } from "./Dashboard-Elements/CardContainer";
import DispatchDashboardCard, { Size } from "./Dashboard-Elements/DashboardCard";



// Top level cards [ Total Open Faults, Unassigned Faults, Criticla Tasks , Active Teams (TBC) ] , 
// Mid level [Outstanding Work orders]
// Low level [Dispatched Units by Department, Dispatched Units by location]
export default function DispatchDashboard() {

    return (
        <div className="h-screen   bg-gray-200 text-center overflow-y-hidden p-10  w-full">
            <h1 className="text-5xl text-black">Dispatch Dashboard</h1>
            <CardContainer size={sizeContainer.small}>
                <DispatchDashboardCard placeHolderText="Total Open Faults" size={Size.small} >
                </DispatchDashboardCard>

                <DispatchDashboardCard placeHolderText="Unassigned Faults" size={Size.small}>
                </DispatchDashboardCard>

                <DispatchDashboardCard placeHolderText="Active Teams" size={Size.small}>
                </DispatchDashboardCard>
            </CardContainer>

            <CardContainer size={sizeContainer.large}>
                <DispatchDashboardCard placeHolderText="Teams dispatched" size={Size.large}>
                </DispatchDashboardCard>
            </CardContainer>

            <CardContainer size={sizeContainer.medium}>

                <DispatchDashboardCard placeHolderText="Dispatched units by department" size={Size.medium}>
                </DispatchDashboardCard>

                <DispatchDashboardCard placeHolderText="Dispatched units by location" size={Size.medium}>
                </DispatchDashboardCard>

            </CardContainer>
        </div>
    )
}