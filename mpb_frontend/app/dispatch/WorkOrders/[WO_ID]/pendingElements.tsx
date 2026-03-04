import Link from "next/link";

export default function MachineLink() {
    return (
        <div className="flex items-center gap-3 w-full justify-center">

            <Link
                href={"/FieldOps/Machines"}
                className="btn btn-primary text-white ">
                Assign Machinery
            </Link>

        </div>
    )
}

export function EquipmentLink() {
    return (
        <div className="flex items-center gap-3  w-full justify-center">
            <Link
                href={"/FieldOps/Equipment"}
                className="btn btn-primary text-white ">
                Assign Equipment
            </Link>

        </div>
    )
}
export function AddWorker() {
    return (
        <div className="flex items-center gap-3  w-full justify-center ">
            <Link
                href={"/FieldOps/AddWorker"}
                className="btn btn-primary text-white  ">
                Assign new Worker
            </Link>

        </div>
    )
}

//Assignment-Team-Lead

export function AssignTeamLead() {
    return (
        <div className="flex items-center gap-3 w-full justify-center">
            <Link
                href={"/FieldOps/AssignTeamLead"}
                className="btn btn-primary text-white">
                Assign Team Lead
            </Link>
        </div>
    )
}