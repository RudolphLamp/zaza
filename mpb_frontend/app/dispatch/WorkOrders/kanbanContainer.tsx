import { ReactNode } from "react"

interface kanbanContainerProps {
    children?: ReactNode;
}

export default function KanbanContainer({ children }: kanbanContainerProps) {
    return (
        <div className="h-9/10 w-fit md:w-full    flex p-5 gap-x-5 ">
            {children}
        </div>
    )
}
