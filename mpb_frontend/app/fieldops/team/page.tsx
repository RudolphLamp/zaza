import Link from "next/link";
import {ArrowLeft, Home, User, Phone, Mail, MapPin} from "lucide-react";

//this would be the team member card component 
function TeamMemberCard(
{
  name,
  role,
  phone,
  email,
  location,
  status,

}
:
{
  name: string;
  role: string;
  phone: string;
  email: string;
  location: string;
  status: 'available' | 'busy' | 'offline';
})
{
  const statusColors = 
  {
    available: 'badge-success',
    busy: 'badge-warning',
    offline: 'badge-error',
  };

  return (
    <div className = "rounded -2xl bg-base-100 p-5 shadow-sm">
      <div className = "flex items-start justify-between">
        <div className = "flex items-center gap-3">
          {/*the actual avatar or the picture of the member*/}
          <div className = "w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
           <User size={24} className="text-primary" />
          </div>
          
          <div>
            <h3 className="font-semibold text-lg">{name}</h3>
            <p className="text-sm opacity-70">{role}</p>
          </div>
        </div>

          {/* Status Badge */}
        <div className={`badge ${statusColors[status]}`}>
          {status}
        </div>
      </div>

      {/* Contact Info */}
      <div className="mt-4 space-y-2 text-sm">
        <div className="flex items-center gap-2 opacity-70">
          <Phone size={14} />
          <span>{phone}</span>
        </div>
        <div className="flex items-center gap-2 opacity-70">
          <Mail size={14} />
          <span>{email}</span>
        </div>
        <div className="flex items-center gap-2 opacity-70">
          <MapPin size={14} />
          <span>{location}</span>
        </div>
      </div>
    </div>
  ); 
}

function TeamLeaderCard({
  name,
  role,
  phone,
  email,
  status,
}: {
  name: string;
  role: string;
  phone: string;
  email: string;
  status: 'available' | 'busy' | 'offline';
}) {
  const statusColors = {
    available: 'badge-success',
    busy: 'badge-warning',
    offline: 'badge-error',
  };

  return (
    <div className="rounded-2xl bg-primary/5 p-5 shadow-sm border-2 border-primary/20">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          {/* Leader Avatar - slightly larger */}
          <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
            <User size={32} className="text-primary" />
          </div>
          
          <div>
            <p className="text-xs font-semibold text-primary uppercase tracking-wider">
              Team Leader
            </p>
            <h2 className="font-bold text-xl">{name}</h2>
            <p className="text-sm opacity-70">{role}</p>
          </div>
        </div>

        {/* Status Badge */}
        <div className={`badge ${statusColors[status]}`}>
          {status}
        </div>
      </div>

      {/* Contact Info */}
      <div className="mt-4 space-y-2 text-sm">
        <div className="flex items-center gap-2 opacity-70">
          <Phone size={14} />
          <span>{phone}</span>
        </div>
        <div className="flex items-center gap-2 opacity-70">
          <Mail size={14} />
          <span>{email}</span>
        </div>
      </div>
    </div>
  );
}


//main team page 
export default function TeamPage() 
{
  //just some sample data for the team members ( this will be changed once we have our databse and the api sorted out )
  const teamMembers = [
  {
    name: "Mahadio Tlaka",
    role : "Field Technician",
    phone : "085 639 2345",
    email: "mahadiotlaka@gmail.com",
    location: "Lynnwood, Pretoria",
    status: "available" as const
  },
  {
    name: "Nico Theron",
    role: "Plumber",
    phone: "123 568 4567",
    email: "nicotheron@gmail.com",
    location: "Hatfield, Pretoria",
    status: "available" as const
  },
  
];

const teamLeader =
{
  name: "Gabi ",
  role: "Team Leader",
  phone: "126 523 7890",
  email: "gabs@gmail.com",
  location: "Lynnwood, Pretoria",
  status: "available" as const
}

//adding the other members as soon as possible just trying to get the structure of the page correct first and then we can add the rest of the members 

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link
          href="/fieldops"
          className="btn btn-sm btn-outline flex items-center gap-1"
        >
          <ArrowLeft size={20} />
          back
        </Link>

        <h1 className="text-xl font-semibold">My Team</h1>

        <Link href="/fieldops" className="btn btn-circle btn-outline">
          <Home size={20} />
        </Link>
      </div>

       {/* TEAM LEADER SECTION - this will awalys appear at the top */}
      <div className="space-y-2">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider px-1">
          Leader
        </h2>
        <TeamLeaderCard {...teamLeader} />
      </div>

      {/* TEAM MEMBERS SECTION */}
       <div className="space-y-2">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider px-1">
          Team Members ({teamMembers.length})
        </h2>
        
        <div className="space-y-3">
          {teamMembers.map((member, index) => (
            <TeamMemberCard 
              key={index} 
              name={member.name}
              role={member.role}
              phone={member.phone}
              email={member.email}
              location={member.location}
              status={member.status}
            />
          ))}
        </div>
      </div>
    </div>
  );

  //return <div className="p-4">Team</div>;
}