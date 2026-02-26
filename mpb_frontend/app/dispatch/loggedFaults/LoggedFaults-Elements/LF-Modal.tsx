interface LFmodalProps {
    modalId: string;

}

export default function LFModal({ modalId }: LFmodalProps) {
    return (
        <dialog id={modalId} className="modal">
            <div className="modal-box bg-gray-300 p-8 shadow-2xl relative">


                <form method="dialog">
                    <button className="btn btn-primary btn-sm absolute right-2 top-2 text-black">
                        x {/** replace with lucide react*/}
                    </button>
                </form>


                <div className="text-black">

                </div>

            </div>


            <form method="dialog" className="modal-backdrop">
                <button>close</button>
            </form>
        </dialog>
    );
}