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
            <div className="modal-box h-fit bg-gray-200 p-2 shadow-2xl relative">

                <LFmodalData prop={details} />

            </div>


            <form method="dialog" className="modal-backdrop">
                <button>close</button>
            </form>
        </dialog>
    );
}