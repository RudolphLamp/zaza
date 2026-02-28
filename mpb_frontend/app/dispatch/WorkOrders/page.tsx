import KanbanContainer from "./kanbanContainer";
import KanbanElement from "./kanbanElement";
import WoCard from "./WO_Card";

export default async function WorkOrderManagement() {


    return (
        <div className="min-h-screen h-screen w-full overflow-x-auto bg-gray-300">
            <h1 className="text-black text-5xl w-full h/1/10 text-left p-5">Work Order management</h1>
            <KanbanContainer>
                <KanbanElement>
                    <WoCard id="1" />
                    <WoCard id="2" />
                    <WoCard id="3" />
                    <WoCard id="4" />
                    <WoCard id="5" />
                    <WoCard id="6" />
                </KanbanElement>
                <KanbanElement> in progress</KanbanElement>
                <KanbanElement> quality check</KanbanElement>
                <KanbanElement> review </KanbanElement>
            </KanbanContainer>
        </div>
    )
}
