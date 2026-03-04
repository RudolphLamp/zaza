import StatusTransition from "./statusTransition"
import KanbanContainer from "../kanbanContainer"
import KanbanElement from "../kanbanElement"
import AssignedWorkers from "./assignWorkers"
import DescriptionBox from "./descriptionBox"
import FileInput from "./filebox"
import MachineLink, { AddWorker, AssignTeamLead, EquipmentLink } from "./pendingElements"

interface WO_Prop {
  params: Promise<{ WO_ID: string }>
}

export default async function WorkOrderManagement({ params }: WO_Prop) {
  const { WO_ID } = await params


  return (
    <div className="min-h-screen h-screen w-full overflow-x-auto bg-white">
      <h1 className="text-black text-3xl text-center  md:text-3xl  w-full h/1/10 md:text-left p-5">Work Order management for ID:{WO_ID}</h1>
      <StatusTransition/>
      <KanbanContainer>

        <KanbanElement title="Pending">
          <AssignedWorkers names={["Billy", "Bob"]}>
          </AssignedWorkers>
          <AddWorker />
          <br />

          <AssignTeamLead/>
          <br/>
          <DescriptionBox legend="Pending State Information" />
          <FileInput />

          <div className="join join-vertical lg:join-horizontal mt-5 w-full">
            <MachineLink />
            <EquipmentLink />
          </div>


        </KanbanElement>
        <KanbanElement title="In progress">
          <DescriptionBox legend="In Progress Information" />
        </KanbanElement>
        <KanbanElement title="Quality Check">
          <DescriptionBox legend="Quality Check Information" />
        </KanbanElement>
        <KanbanElement title="Resolved">
          <DescriptionBox legend="Resolved State Information" />
          <FileInput />
        </KanbanElement>

      </KanbanContainer>
    </div>
  )
}
