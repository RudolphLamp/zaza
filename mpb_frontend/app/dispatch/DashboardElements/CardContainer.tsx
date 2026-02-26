import { ReactNode } from "react"
export enum sizeContainer {
    small = " md:h-[20%]",
    medium = "md:h-[30%]",
    large = "md:h-[45%]",
}
interface containerProps {
    children: ReactNode;
    size: sizeContainer
}
export default function CardContainer({ children, size }: containerProps) {

    return (
        <div className={` flex w-full  p-8 lg:px-10 pb-3  gap-x-8   ${size}  `}>
            {children}
        </div>
    )
}