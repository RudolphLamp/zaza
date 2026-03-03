export default function Header() {
  return (
    <div className="bg-white px-3 py-1 border-b border-gray-200 flex items-center justify-between">

      <div className="flex items-center gap-5">
        <img src="/logo2.png" alt="Logo" className="h-30 w-auto" />

        <div>
          <h1 className="text-2xl font-bold text-[#434E78] tracking-wide">
            Welcome back, Bob
          </h1>
          <p className="text-sm text-gray-900 mt-2 font-semibold">
            Municipal Account: 1234567
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-[#607B8F] flex items-center justify-center text-white font-semibold">
          B
        </div>
        <button className="bg-[#434E78] text-white hover:bg-[#3a4368] transition px-5 py-2 rounded-lg font-medium shadow-lg shadow-[#434E78]/90">
          Logout
        </button>
      </div>

    </div>
  );
}
