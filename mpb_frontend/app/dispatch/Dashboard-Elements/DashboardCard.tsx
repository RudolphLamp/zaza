import { ReactNode } from "react";

// will have a children element to pass down functionality 
export enum Size {
    small = "text-xl",
    medium = "text-2xl",
    large = "text-3xl",
}
interface topCardProps {
    placeHolderText?: string
    children?: ReactNode;
    size: Size
    classname?:string
}

export default function DispatchDashboardCard({ placeHolderText, children, size,classname }: topCardProps) {
    return (
        <div className={`card h-full  bg-white p-2 text-black text-center font-bold w-full transition-all duration-300 ease-in-out shadow-sm/30 hover:shadow-lg/30 hover:scale-[1.02] ${classname}`}>
           {/*changed this*/}
            <div className={`card-body ${size} flex flex-col items-center justify-center h-full`}>
                {children}
                {!children && placeHolderText}
            </div>
        </div>
    );
}