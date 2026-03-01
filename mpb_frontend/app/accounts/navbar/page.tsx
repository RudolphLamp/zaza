"use client";
import { useState } from "react";

export default function SideNavbar() {
  const [activeItem, setActiveItem] = useState("Dashboard");

  const baritems = [
    {
      category: "Home",
      items: [{ name: "Dashboard", href: "/accounts/dashboard" }],
    },
    {
      category: "Statements",
      items: [
        { name: "Overview" },
        { name: " Details" },
        { name: "Current" },
        { name: "Updates" },
      ],
    },
    {
      category: "Balance",
      items: [
        { name: "Summary" },
        { name: "Previous Balance" },
        { name: "Current Statement" },
      ],
    },
    {
      categoryy: "Disputes",
      items: [{ name: "Log new dispute" }, { name: "Current disputes" }],
    },
  ];
  const handleItemClick = (itemname: string) => {
    setActiveItem(itemname);
    console.log(`Clicked on ${itemname}`); //for now its just gonna log whatever is clicked....should be changed later...
  };
  return (
    <div
      style={{
        width: "280px",
        height: "100vh",
        backgroundColor: "#f0f0f0",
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
          marginBottom: "2rem",
          borderBottom: "2px solid #6a70b4",
          paddingBottom: "1.5rem",
        }}
      >
        <h2
          style={{
            fontSize: "1.5rem",
            fontWeight: "bold",
            color: "#2563eb",
            marginBottom: "0.25rem",
          }}
          
        ></h2>
        
      </div>
    </div>
  );
}
