"use client";
import { useState } from "react";

export default function SideNavbar() 
{
  const [activeItem, setActiveItem] = useState("Dashboard");

  const menuItems = [
    {
      category: "Home",
      items: [{ name: "Dashboard", href: "/accounts/dashboard" }],
    },
    
    {
      category: "Statements",
      items: [
        { name: "Overview" },
        { name: "Details" },
        { name: "Current" },
        { name: "Updates" },
      ],
    },
    {
      category: "Balance",
      href: "/accounts/balances",
      items: [
        { name: "Summary" },
        { name: "Previous Balance" },
        { name: "Current Statement" },
      ],
    },
    {
      category: "Disputes",
      href: "/accounts/disputes",
      items: [{ name: "Log new dispute" }, { name: "Current disputes" }],
    },
  ];

  const handleItemClick = (itemname: string) => {
    setActiveItem(itemname);
    console.log(`Clicked on ${itemname}`); //for now its just gonna log whatever is clicked....should be changed later...
  };

  return (
    <div className="w-[280px] h-screen bg-white shadow-[4px_0_10px_-3px_rgba(0,0,0,0.1)] p-8 pr-4 sticky top-0 overflow-auto flex flex-col">
      <div className="px-4 mb-8 border-b-2 border-[#6a70b4] pb-4">
        <h2 className="text-2xl font-bold text-[#081634] mb-2">
          Your Accounts
        </h2>
      </div>

      <nav className="flex-1 flex flex-col gap-6">
        {menuItems.map((section, idx) => (
          <div key={idx} className="flex flex-col gap-2">
            <h3 className="text-lg font-semibold text-[#102644] uppercase tracking-wider px-4 mb-2">
              {section.category}
            </h3>

            <div className="flex flex-col gap-1">
              {section.items.map((item) => (
                <button
                  key={item.name}
                  onClick={() => handleItemClick(item.name)}
                  className={`
                    flex items-center gap-3 px-4 py-3 w-full border-none rounded-lg
                    transition-all duration-200 text-left text-[0.95rem]
                    ${activeItem === item.name 
                      ? 'bg-[#add0f2] text-[#040506] font-medium' 
                      : 'bg-transparent text-[#274672] font-normal'
                    }
                  `}
                  onMouseEnter={(e) => {
                    if (activeItem !== item.name) {
                      e.currentTarget.style.backgroundColor = '#516d89';
                      e.currentTarget.style.color = '#ffffff';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (activeItem !== item.name) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.color = '#2b5389';
                    }
                  }}
                >
                  <span className={`text-xl ${activeItem === item.name ? 'opacity-100' : 'opacity-70'}`}>
                    {/* Icon placeholder */}
                  </span>
                  <span className="flex-1">{item.name}</span>
                  {activeItem === item.name && (
                    <span className="w-1 h-1 rounded-full bg-[#3659a5]" />
                  )}
                </button>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </div>
  );
}