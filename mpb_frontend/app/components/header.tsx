export default function Header (){
  return ( //component must return JSX in React
    <div className="navbar bg-[#0f1f3d] text-white px-10 py-6 shadow-lg">

        <div className="flex items-center gap-5 flex-1">
          <img src="/logo.png" alt="Logo" className="w-auto h-25" />

          <div>
            <h1 className = "text-2xl font-semibold tracking-wide">
              Welcome back, User
            </h1>
            <p className="text-sm text-gray-300 mt-1">
              Municipal Account: 1234567
            </p>
          </div>
    </div>

    <div className="flex-none">
      <button className="btn bg-white text-[#0f1f3d] border-none hover:bg-gray-400 transition duration-200 px-5 py-2 rounded-md shadow-sm">
        Logout
      </button>
    </div>
  </div>

  );
}