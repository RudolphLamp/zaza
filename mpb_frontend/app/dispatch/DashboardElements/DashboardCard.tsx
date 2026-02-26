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
}

export default function DispatchDashboardCard({ placeHolderText, children, size }: topCardProps) {
    return (
        <div className="card bg-gray-300  p-5 text-black text-center  font-bold w-full">
            <div className={`card-body ${size}`} >

                {children}

                {!children && placeHolderText}
            </div>
        </div>

    );
}