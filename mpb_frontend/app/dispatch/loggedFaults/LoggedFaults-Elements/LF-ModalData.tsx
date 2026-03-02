import { TRprop } from "./LF-data";

interface Prop {
    prop: TRprop
}

export default function LFmodalData({ prop }: Prop) {
    return (
        <>
            <form method="dialog">
                <button className="btn bg-slate-800 hover:bg-black btn-circle btn-sm absolute right-4 top-4 text-white border-none z-50">
                    x
                </button>
            </form>

            <fieldset className="fieldset w-full gap-y-5 rounded-box border-2 border-slate-300 p-10 bg-slate-50 text-black">
                <legend className="fieldset-legend text-slate-900 font-black text-2xl px-2">
                    Fault Information
                </legend>

                {/* Main Content Grid */}
                <div className="flex flex-col md:flex-row gap-12 w-full mt-4">

                    {/* LEFT COLUMN: Image & Status */}
                    <div className="flex flex-col gap-4 w-full md:w-2/5">
                        <label className="label font-bold text-slate-600 uppercase text-sm tracking-widest">
                            Fault Evidence
                        </label>
                        <div className="skeleton w-full aspect-video md:aspect-square rounded-lg bg-slate-300 flex items-center justify-center border-2 border-slate-400">
                            <span className="text-slate-500 font-bold text-sm">IMAGE_PLACEHOLDER</span>
                        </div>

                        <div className="mt-4 p-4 bg-slate-200 rounded-md border border-slate-300">
                            <p className="text-xs uppercase text-slate-500 font-bold">Logged Status</p>
                            <p className="text-lg font-bold">{prop.status || "Pending Review"}</p>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: Form Inputs */}
                    <div className="flex flex-col gap-6 w-full md:w-3/5">
                        <div className="grid grid-cols-1 gap-6">
                            <div>
                                <label className="label font-bold text-lg py-1">Fault ID</label>
                                <input type="text" className="input input-bordered input-lg w-full bg-slate-100 font-mono" defaultValue={prop.faultId} readOnly />
                            </div>
                            <div>
                                <label className="label font-bold text-lg py-1">Category</label>
                                <input type="text" className="input input-bordered input-lg w-full bg-slate-100" defaultValue={prop.category} />
                            </div>
                            <div>
                                <label className="label font-bold text-lg py-1">Location</label>
                                <input type="text" className="input input-bordered input-lg w-full bg-slate-100" defaultValue={prop.location} />
                            </div>
                            <div>
                                <label className="label font-bold text-lg py-1">Priority Level</label>
                                <input type="text" className={`input input-bordered input-lg w-full bg-slate-100 font-bold ${prop.priority === "Critical" ? "text-red-600" : "text-black"}`} defaultValue={prop.priority} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* CENTERED BUTTON AT BOTTOM */}
                <div className="w-full flex justify-center mt-10">
                    <button className="btn btn-primary btn-lg px-20 shadow-lg hover:scale-105 transition-transform">
                        Create work order
                    </button>
                </div>
            </fieldset>
        </>
    );
}