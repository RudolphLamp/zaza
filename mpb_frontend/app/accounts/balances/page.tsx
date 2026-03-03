import Header from "../../components/header";

export default function Balances(){
    return (
        <div className="min-h-screen bg-[#f4f6f9]">
            <Header />

            <div className="bg-white border-b border-gray-300 py-6">
                <h1 className="text-3xl font-bold text-center text-[#434E7E] tracking-wide">
                    Balances
                </h1>
            </div>

            <div className="px-10 py-10 space-y-10">

                <div className="grid md:grid-cols-3 gap-8">
                    <div className="bg-[#607B8F] text-white rounded-xl p-8 shadow-md">
                        <p className="text-sm uppercase tracking-wide opacity-80">
                            Total Balance Due
                        </p>
                        <h2 className="text-3xl font-bold mt-3 text-[#F7E396]">
                            R 21,120.00
                        </h2>
                    </div>

                    <div className="bg-[#607B8F] text-white rounded-xl p-8 shadow-md">
                        <p className="text-sm uppercase tracking-wide opacity-80">
                            Last Payment
                        </p>
                        <h2 className="text-3xl font-bold mt-3 text-[#F7E396]">
                            R 5,000.00
                        </h2>
                    </div>

                    <div className="bg-[#607B8F] text-white rounded-xl p-8 shadow-md">
                        <p className="text-sm uppercase tracking-wide opacity-80">
                            Upcoming Payment
                        </p>
                        <h2 className="text-3xl font-bold mt-3 text-[#F7E396]">
                            R239.00
                        </h2>
                        <p className="mt-3 inline-block bg-white text-[#607B8F] px-3 py-1 rounded-full text-sm font-bold">
                            Due 09 March 2026
                        </p>
                    </div>

                </div>

                <div className="grid md:grid-cols-3 gap-10">

                    <div className="md:col-span-2 bg-white rounded-xl shadow-md border border-gray-200">
                        <div className="bg-[#434E78] text-white px-6 py-4 rounded-t-xl">
                            <h2 className="text-lg font-semibold">
                                Cost Breakdown
                            </h2>
                        </div>

                        <div className="p-6">
                            <div className="overflow-x-auto">
                                <table className="table w-full">
                                    <thead className="bg-[#607B8F] text-white uppercase text-sm">
                                        <tr>
                                            <th>Service</th>
                                            <th>Rate</th>
                                            <th>Total Cost</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-black font-bold">
                                        <tr className="hover:bg-gray-50">
                                            <td>Water</td>
                                            <td>R 120.00</td>
                                            <td>R 1,200.00</td>
                                        </tr>
                                        <tr className="hover:bg-gray-50">
                                            <td>Electricity</td>
                                            <td>R 85.00</td>
                                            <td>R 850.00</td>
                                        </tr>
                                        <tr className="hover:bg-gray-50">
                                            <td>Refuse</td>
                                            <td>R 150.00</td>
                                            <td>R 1,500.00</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-md border border-gray-200">
                        <div className="bg-[#434E78] text-white px-6 py-4 rounded-t-xl">
                            <h2 className="text-lg font-semibold text-center">
                                Actions
                            </h2>
                        </div>

                        <div className="p-8 space-y-6">
                            <button className="w-full py-3 rounded-lg font-semibold text-black bg-[#E97F4A] hover:opacity-90 transition">
                                Pay Now
                            </button>
                            <button className="w-full py-3 rounded-lg font-semibold text-[#434E78] border border-[#434E78] hover:bg-[#434E78] hover:text-white transition">
                                Log Dispute
                            </button>
                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}