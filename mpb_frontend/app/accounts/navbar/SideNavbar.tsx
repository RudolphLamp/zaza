"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function SideNavbar() {
  const pathname = usePathname(); // current URL path
  const [activeItem, setActiveItem] = useState(pathname || "/accounts/dashboard");

  useEffect(() => {
    // update active item if URL changes
    setActiveItem(pathname);
  }, [pathname]);

  const menuItems = [
    { category: "Home", items: [{ name: "Dashboard", href: "/accounts/dashboard" }] },
    {
      category: "Statements",
      items: [
        { name: "Overview", href: "/accounts/statements/overview" },
        { name: "Details", href: "/accounts/statements/details" },
        { name: "Current", href: "/accounts/statements/current" },
        { name: "Updates", href: "/accounts/statements/updates" },
      ],
    },
    {
      category: "Balance",
      items: [
        { name: "Summary", href: "/accounts/balance/summary" },
        { name: "Previous Balance", href: "/accounts/balance/previous" },
        { name: "Current Statement", href: "/accounts/balance/current" },
      ],
    },
    {
      category: "Disputes",
      items: [
        { name: "Log new dispute", href: "/accounts/disputes/log" },
        { name: "Current disputes", href: "/accounts/disputes/current" },
      ],
    },
  ];

  const handleItemClick = (href: string) => {
    setActiveItem(href);
    console.log(`Navigating to ${href}`);
  };

  return (
    <div
      style={{
        width: "280px",
        height: "100vh",
        backgroundColor: "#ffffff",
        boxShadow: "4px 0 10px -3px rgba(0, 0, 0, 0.1)",
        padding: "2rem 1rem",
        display: "flex",
        flexDirection: "column",
        position: "sticky",
        top: 0,
        overflow: "auto",
      }}
    >
      <div
        style={{
          padding: "0 1rem",
          marginBottom: "5rem",
          borderBottom: "2px solid #6a70b4",
          paddingBottom: "1rem",
        }}
      >
        <h2
          style={{
            fontSize: "1.5rem",
            fontWeight: "700",
            color: "#081634",
            marginBottom: "0.5rem",
          }}
        >
          Your Accounts
        </h2>
      </div>

      <nav
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: "1.5rem",
        }}
      >
        {menuItems.map((section, idx) => (
          <div key={idx} style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <h3
              style={{
                fontSize: "1.15rem",
                fontWeight: "625",
                color: "#102644",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                padding: "0 1rem",
                marginBottom: "0.5rem",
              }}
            >
              {section.category}
            </h3>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.25rem",
              }}
            >
              {section.items.map((item) => (
                <Link key={item.name} href={item.href || "#"} passHref>
                  <button
                    onClick={() => handleItemClick(item.href || "")}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.75rem",
                      padding: "0.75rem 1rem",
                      width: "100%",
                      border: "none",
                      borderRadius: "0.8rem",
                      backgroundColor: activeItem === item.href ? "#add0f2" : "transparent",
                      color: activeItem === item.href ? "#040506" : "#274672",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                      fontSize: "0.95rem",
                      fontWeight: activeItem === item.href ? "500" : "400",
                      textAlign: "left",
                    }}
                    onMouseEnter={(e) => {
                      if (activeItem !== item.href) {
                        e.currentTarget.style.backgroundColor = "#516d89";
                        e.currentTarget.style.color = "#ffffff";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (activeItem !== item.href) {
                        e.currentTarget.style.backgroundColor = "transparent";
                        e.currentTarget.style.color = "#274672";
                      }
                    }}
                  >
                    <span style={{ flex: 1 }}>{item.name}</span>
                    {activeItem === item.href && (
                      <span
                        style={{
                          width: "4px",
                          height: "4px",
                          borderRadius: "50%",
                          backgroundColor: "#3659a5",
                        }}
                      />
                    )}
                  </button>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </div>
  );
}