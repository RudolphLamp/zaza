import { TRprop } from "./LF-data";
interface Prop {
    prop: TRprop
}
export default function LFmodalData({ prop }: Prop) {

    return (
        <>
            <form method="dialog">

                <button className="btn bg-white btn-circle btn-sm absolute right-2 top-2 text-black">
                    x {/** replace with lucide react*/}
                </button>
            </form>
            <fieldset className="fieldset h-full gap-y-5 rounded-box w-full border-3 p-4 text-black">


                <legend className="fieldset-legend text-black font-bold text-lg">
                    Fault Details
                </legend>


                <label className="label font-semibold">Fault ID</label>
                <input
                    type="text"
                    className="input input-neutral w-full bg-gray-200 "
                    defaultValue={prop.faultId || "N/A"}
                    readOnly
                />

                <label className="label font-semibold">Category</label>
                <input
                    type="text"
                    className="input input-neutral w-full bg-gray-200"
                    placeholder="Category"
                    defaultValue={prop.category}
                />

                <label className="label font-semibold">Location</label>
                <input
                    type="text"
                    className="input input-neutral w-full bg-gray-200"
                    placeholder="Site Location"
                    defaultValue={prop.location}
                />

                <label className="label font-semibold">Priority Level</label>
                <input
                    type="text"
                    className="input input-neutral w-full bg-gray-200"
                    placeholder="High/Medium/Low"
                    defaultValue={prop.priority}
                />
            </fieldset>
        </>
    );
}