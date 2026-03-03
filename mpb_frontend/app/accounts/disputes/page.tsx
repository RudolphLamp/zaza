import Header from "../../components/header";
import Navbar from "../../components/navbar";


export default function Disputes(){
    return (
        // <div className="flex"> //need to wait for navbar to be done so that I can add it in seamlessly
        //     <Navbar />
        // </div>

        <div className="min-h-screen bg-[#f4f6f9]">
            <Header />

            <div className="bg-white border-b border-gray-300 px-10 py-6">
                <h1 className="text-3xl font-bold tracking-wide text-[#434E78] text-center">
                    Disputes
                </h1>
            </div>

            <div className="px-10 py-8 space-y-8">
                <div className="bg-white rounded-xl shadow-md border border-gray-200">

                    <div className="bg-gray-50 rounded-lg p-8 border border-gray-200">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-8 h-8 flex items-center justify-center rounded-full bg-[#434E78] text-white font-bold">
                                1
                            </div>
                            <h2 className="text-lg font-bold text-[#434E78]">
                                Select Account & Invoice
                            </h2>
                        </div>


                        <div className="grid md:grid-cols-2 gap-12">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Select Account:
                                </label>
                                <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#607B8F]">
                                    <option>Select Account</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Select Invoice:
                                </label>
                                <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#607B8F]">
                                    <option>Select Invoice</option>
                                </select>
                            </div>

                        </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-8 border border-gray-200">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-8 h-8 flex items-center justify-center rounded-full bg-[#434E78] text-white font-bold">
                                2
                            </div>
                            <h2 className="text-lg font-bold text-[#434E78]">
                                Choose Dispute Category
                            </h2>
                        </div>


                        <div className="flex gap-10">
                            <label className="flex items-center gap-2 text-gray-700">
                                <input type="radio" name="category" className="radio radio-primary"/>
                                Option 1
                            </label>

                            <label className="flex items-center gap-2 text-gray-700">
                                <input type="radio" name="category" className="radio radio-primary"/>
                                Option 2
                            </label>

                            <label className="flex items-center gap-2 text-gray-700">
                                <input type="radio" name="category" className="radio radio-primary"/>
                                Option 3
                            </label>
                        </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-8 border border-gray-200">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-8 h-8 flex items-center justify-center rounded-full bg-[#434E78] text-white font-bold">
                                3
                            </div>
                            <h2 className="text-lg font-bold text-[#434E78]">
                                Provide Details
                            </h2>
                        </div>

                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Describe your dispute:
                        </label>
                        <textarea className="text-black w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#607B8F]" rows={6}/>

                        <div className="flex justify-end mt-6">
                            <button className="bg-[#E97F4A] hover:bg-[#d96f3d] text-white font-semibold px-8 py-3 rounded-lg shadow-md transition duration-300 ease-in-out transform hover:scale-105">
                                Submit Dispute
                            </button>
                        </div>
                    </div>

                </div>
                <div className = "bg-white rounded-xl shadow-md border border-gray-200">
                    <div className="bg-[#434E78] text-white px-6 py-3 rounded-t-xl">
                        Dispute History and Status
                    </div>

                    <div className="overflow-x-auto">
                        <table className="table w-full">
                            <thead className="bg-[#607B8F] text-white uppercase text-sm">
                                <tr>
                                    <th>Date</th>
                                    <th>Reference Number</th>
                                    <th>Category</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody className="text-black">
                                <tr className="hover:bg-gray-200">
                                    <td>2026-06-15</td>
                                    <td>REF-12345</td>
                                    <td>Billing Dispute</td>
                                    <td>Pending</td>
                                </tr>
                                <tr className="hover:bg-gray-200">
                                    <td>2026-06-15</td>
                                    <td>REF-12345</td>
                                    <td>Billing Dispute</td>
                                    <td>Pending</td>
                                </tr>
                                <tr className="hover:bg-gray-200">
                                    <td>2026-06-15</td>
                                    <td>REF-12345</td>
                                    <td>Billing Dispute</td>
                                    <td>Pending</td>
                                </tr>
                                <tr className="hover:bg-gray-200">
                                    <td>2026-06-15</td>
                                    <td>REF-12345</td>
                                    <td>Billing Dispute</td>
                                    <td>Pending</td>
                                </tr>
                                <tr className="hover:bg-gray-200">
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