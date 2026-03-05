import { ReactNode } from "react"

interface containerProps {
    children: ReactNode;
    classname: string
}
export default function CardContainer({ children, classname }: containerProps) {
    return (
        <div className={` flex flex-col md:flex-row items-center justify-center  w-full p-8 lg:px-10 pb-3  gap-y-4 md:gap-y-0 md:gap-x-8   ${classname}`}>
            {children}
        </div>
    )
}