"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function SideNavbar() {
  const pathname = usePathname();

  const menuItems = [
    {
      category: "Home",
      items: [{ name: "Dashboard", href: "/accounts/dashboard" }],
    },
    {
      category: "Statements",
      items: [
        { name: "Overview", href: "/accounts/statements" },
        { name: "Details", href: "/accounts/statements/details" },
        { name: "Current", href: "/accounts/statements/current" },
        { name: "Updates", href: "/accounts/statements/updates" },
      ],
    },
    {
      category: "Balance",
      items: [
        { name: "Summary", href: "/accounts/balances" },
        { name: "Previous Balance", href: "/accounts/balances/previous" },
        { name: "Current Statement", href: "/accounts/balances/current" },
      ],
    },
    {
      category: "Disputes",
      items: [
        { name: "Log new dispute", href: "/accounts/disputes" },
        { name: "Current disputes", href: "/accounts/disputes/new" },
      ],
    },
    {
      category: "Payments",
      items: [{ name: "Make Payment", href: "/accounts/payments" }],
    },
  ];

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
              {section.items.map((item) => {
                const isActive = pathname === item.href;

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`
                      flex items-center gap-3 px-4 py-3 w-full rounded-lg
                      transition-all duration-200 text-left text-[0.95rem]
                      ${
                        isActive
                          ? "bg-[#add0f2] text-[#040506] font-medium"
                          : "bg-transparent text-[#274672] font-normal hover:bg-[#516d89] hover:text-white"
                      }
                    `}
                  >
                    <span
                      className={`text-xl ${
                        isActive ? "opacity-100" : "opacity-70"
                      }`}
                    >
                      {/* Icon placeholder */}
                    </span>

                    <span className="flex-1">{item.name}</span>

                    {isActive && (
                      <span className="w-1 h-1 rounded-full bg-[#3659a5]" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </div>
  );
}