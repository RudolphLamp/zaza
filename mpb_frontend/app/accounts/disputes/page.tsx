import Header from "../../components/header";

export default function Disputes(){
    return (

        <div className="min-h-screen bg-gray-100">
            <Header />

            <div className="bg-white border-b border-gray-300 px-10 py-6">
                <h1 className="text-3xl font-bold tracking-wide text-gray-900 text-center">
                    Disputes
                </h1>
            </div>

            <div className="px-10 py-8 space-y-8">
                <div className="bg-gray-200 border border-gray-300 p-8">

                    <div className="p-8 border-b border-slate-300">
                        <h2 className="text-lg font-bold text-slate-800 mb-6">
                            Step 1: Select Account & Invoice
                        </h2>

                        <div className="grid md:grid-cols-2 gap-12">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Select Account:
                                </label>
                                <select className="select select-bordered w-full bg-white text-black">
                                    <option>Select Account</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Select Invoice:
                                </label>
                                <select className="select select-bordered w-full bg-white text-black">
                                    <option>Select Invoice</option>
                                </select>
                            </div>

                        </div>
                    </div>

                    <div className="p-8 border-b border-slate-300">
                        <h2 className="text-lg font-bold text-slate-800 mb-6">
                            Step 2: Choose dispute category
                        </h2>

                        <div className="flex gap-10">
                            <label className="flex items-center gap-2 text-slate-700">
                                <input type="radio" name="category" className="radio radio-primary"/>
                                Option 1
                            </label>

                            <label className="flex items-center gap-2 text-slate-700">
                                <input type="radio" name="category" className="radio radio-primary"/>
                                Option 2
                            </label>

                            <label className="flex items-center gap-2 text-slate-700">
                                <input type="radio" name="category" className="radio radio-primary"/>
                                Option 3
                            </label>
                        </div>
                    </div>

                    <div className="p-8">
                        <h2 className="text-lg font-bold text-slate-800 mb-6">
                            Step 3: Provide details
                        </h2>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Describe your dispute:
                        </label>
                        <textarea className="textarea textarea-bordered w-full bg-white text-gray-900 placeholder-gray-400" rows={6}/>
                    </div>

                </div>
                <div className = "border border-gray-300">
                    <div className="bg-slate-800 text-white text-center py-3 font-medium">
                        Dispute History and Status
                    </div>

                    <div className="overflow-x-auto bg-gray-200">
                        <table className="table w-full">
                            <thead className="bg-gray-300 text-black">
                                <tr>
                                    <th>Date</th>
                                    <th>Reference Number</th>
                                    <th>Category</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr className="bg-gray-100 text-black">
                                    <td>2026-06-15</td>
                                    <td>REF-12345</td>
                                    <td>Billing Dispute</td>
                                    <td>Pending</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>

    );
}