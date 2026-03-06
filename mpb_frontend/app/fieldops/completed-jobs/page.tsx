import Link from "next/link";
import {ArrowLeft, ChevronRight, Home} from "lucide-react";

function CompletedJobCard(
  {
    id,
    title,
    location,
    status,
  }: 
  {
    id : string;
    title : string;
    location : string;
    status : string;

  })
  {
    return (
      <Link href = { `/fieldops/completed-jobs/completed-jobs-more-info/${id}`} >
         <div className="rounded-2xl bg-base-100 p-5 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
       <div className="flex justify-between items-center">
          <div>
              <div className="font-semibold">{id}</div>
              <div>{title}</div>
              <div className="text-sm opacity-70">Location: {location}</div>
              <div className="text-sm mt-1">Status: {status}</div>
          </div>
    {/* the click here link which gives you more information about the job that you have completed*/}
    <div className="flex items-center text-blue-600">
      <span className = "text-sm mr-1">More info</span>
      <ChevronRight size={20} />
      </div>
    </div>
    </div>
        </Link>
    );
  }


export default function CompletedJobsPage() 
{
  return (
    <div className="min-h-screen bg-base-200 p-4 space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/fieldops"
          className="btn btn-sm btn-outline flex items-center gap-1"
        >
          <ArrowLeft size={20} />
          back
        </Link>

        <h1 className="text-xl font-semibold">My Completed Jobs</h1>

        <Link href="/fieldops" className="btn btn-circle btn-outline">
          <Home size={20} />
        </Link>
      </div>

      <div className="space-y-4">
        <CompletedJobCard
          id="WO-1"
          title="Fix Leaking Pipe"
          location="Location A"
          status="Completed"
        />
        <CompletedJobCard
          id="WO-2"
          title="Fix Power Cable"
          location="Location B"
          status="Completed"
        />
        <CompletedJobCard
          id="WO-3"
          title="Road Maintenance"
          location="Location X"
          status="Completed"
        />
      </div>
    </div>

  );
  //return <div className="p-4">Completed Jobs</div>;
}