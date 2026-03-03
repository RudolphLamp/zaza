// This will be the dashboard of the dispatch team, page.tsx

import CardContainer, { sizeContainer } from "./Dashboard-Elements/CardContainer";
import DispatchDashboardCard, { Size } from "./Dashboard-Elements/DashboardCard";
import DispatchChartCard from "./Dashboard-Elements/DispatchChartCard";
import type { DispatchedUnit } from "./Dashboard-Elements/DispatchChartCard";

// ─── Mock Data ────────────────────────────────────────────────────────────────

const MOCK_UNITS: DispatchedUnit[] = [
  { id: "1", teamName: "Team Alpha",   department: "Water",       location: "Zone A", status: "On Site"  },
  { id: "2", teamName: "Team Bravo",   department: "Electricity", location: "Zone B", status: "En Route" },
  { id: "3", teamName: "Team Charlie", department: "Roads",       location: "Zone A", status: "Active"   },
  { id: "4", teamName: "Team Delta",   department: "Sanitation",  location: "Zone C", status: "Returning"},
  { id: "5", teamName: "Team Echo",    department: "Water",       location: "Zone B", status: "On Site"  },
  { id: "6", teamName: "Team Foxtrot", department: "Electricity", location: "Zone D", status: "Active"   },
];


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
                <DispatchChartCard
                    title="Teams Dispatched"
                    data={MOCK_UNITS}
                    filterBy="none"
                    size={Size.large}
                />
            </CardContainer>

            <CardContainer size={sizeContainer.medium}>

                <DispatchChartCard
                    title="Dispatched Units by Department"
                    data={MOCK_UNITS}
                    filterBy="department"
                    size={Size.medium}
                />
                <DispatchChartCard
                    title="Dispatched Units by Location"
                    data={MOCK_UNITS}
                    filterBy="location"
                    size={Size.medium}
                />

            </CardContainer>
        </div>
    )
}
