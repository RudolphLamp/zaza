interface workerProp {
    names: string[];
}

export default function AssignedWorkers({ names }: workerProp) {
    return (
        <div className="flex flex-col gap-2 p-2 w-full items-center">
            <h1 className=" text-2xl ">Assigned workers</h1>
            {names.map((workerName, index) => (
                <WorkerInput key={index} name={workerName} />
            ))}
        </div>
    );
}

interface worker {
    name: string;
}

function WorkerInput({ name }: worker) {
    return (
        <label className="input validator flex items-center gap-2 text-2xl h-10 w-1/2 border-gray-300 bg-gray-50 cursor-default">
            <svg
                className="h-[1em] opacity-50"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
            >
                <g
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    strokeWidth="2.5"
                    fill="none"
                    stroke="currentColor"
                >
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                </g>
            </svg>
            <input
                type="text"
                value={name}
                readOnly
                className="bg-transparent border-none focus:outline-none cursor-default"
                placeholder="Username"
            />
        </label>
    );
}