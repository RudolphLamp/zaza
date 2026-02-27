import { data } from "autoprefixer";
import { TRprop } from "./LF-data";
import LFmodalData from "./LF-ModalData";

interface LFmodalProps {
    modalId: string;
    details: TRprop
}

export default function LFModal({ modalId, details }: LFmodalProps) {
    return (
        <dialog id={modalId} className="modal">
            {/* max-w-7xl gives it plenty of room; w-11/12 ensures it stays responsive */}
            <div className="modal-box  min-w-1/2 h-fit bg-gray-200 p-2 shadow-2xl relative">
                <LFmodalData prop={details} />
            </div>

            <form method="dialog" className="modal-backdrop">
                <button>close</button>
            </form>
        </dialog>
    );
}