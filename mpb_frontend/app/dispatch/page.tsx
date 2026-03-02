import CardContainer, { sizeContainer } from "./Dashboard-Elements/CardContainer";
import DispatchDashboardCard, { Size } from "./Dashboard-Elements/DashboardCard";






// Top level cards [ Total Open Faults, Unassigned Faults, Critical Tasks , Active Teams (TBC) ] ,
// Mid level [Outstanding Work orders]
// Low level [Dispatched Units by Department, Dispatched Units by location]
export default function DispatchDashboard() {


    return (
        <div className="h-screen  bg-gray-200 text-center overflow-y-hidden p-10 w-full">
            <h1 className="text-5xl text-black">Dispatch Dashboard</h1>




            {/* Top Stats level */}


            <CardContainer size={sizeContainer.medium}>
                <DispatchDashboardCard size={Size.small}>
                <div className="flex flex-col items-center justify-center gap-1">
                <p className="text-2xl">📋</p>
                <p className="text-gray-500 text-sm">Total Open Faults</p>
                <p className="text-3xl text-blue-500 font-bold">128</p>
                <p className="text-xs text-gray-400">Currently open</p>
                </div>
            </DispatchDashboardCard>


            <DispatchDashboardCard size={Size.small}>
            <div className="flex flex-col items-center justify-center gap-1">
                <p className="text-2xl">⚒️</p>
                <p className="text-gray-500 text-sm">Unassigned Faults</p>
                <p className="text-3xl text-red-500 font-bold">34</p>
                <p className="text-xs text-gray-400">Awaiting assignment</p>
                </div>
            </DispatchDashboardCard>


            <DispatchDashboardCard size={Size.small}>
                 <div className="flex flex-col items-center justify-center gap-1">
                <p className="text-2xl">🚨</p>
                <p className="text-gray-500 text-sm">Critical Tasks</p>
                <p className="text-3xl text-red-500 font-bold">12</p>
                <p className="text-xs text-gray-400">High priority</p>
                </div>
            </DispatchDashboardCard>


            <DispatchDashboardCard size={Size.small}>
                 <div className="flex flex-col items-center justify-center gap-1">
                <p className="text-2xl">👷‍♂️</p>
                <p className="text-gray-500 text-sm">Active Teams</p>
                <p className="text-3xl text-green-500 font-bold">8</p>
                <p className="text-xs text-gray-400">Currently deployed</p>
                </div>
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
    );
}
