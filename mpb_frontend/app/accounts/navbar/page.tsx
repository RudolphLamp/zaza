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
        { name: " Updates" },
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
      category: "Disputes",
      items: [
        { name: "Log new dispute" }, 
        { name: "Current disputes" }],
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
          }}>
            Your Accounts
          </h2>
      </div>

      <nav style = {{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        gap: "1.5rem",
      }}>

        {menuItems.map((section, idx) => (
          <div key={idx} style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>

            <h3 style = {{
              fontSize: "1.15rem",
              fontWeight: "625",
              color: "#102644",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              padding: "0 1rem",
              marginBottom: "0.5rem",
            }}>
              {section.category}
            </h3>

            <div style = {{
              display: "flex",
              flexDirection: "column",
              gap: "0.25rem",
            }}>
              
              {section.items.map((item) => (
                <button
              key={item.name}
              onClick={() => handleItemClick(item.name)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                padding: "0.75 1rem",
                width: "100%",
                border: "none",
                borderRadius: "0.8rem",
                backgroundColor: activeItem === item.name ? '#add0f2' : 'transparent',
                color: activeItem === item.name ? '#040506' : '#274672',
                // maybe it should be the same colour when hovering...yet to decide??
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                fontSize: '0.95rem',
                fontWeight: activeItem === item.name ? '500' : '400',
                textAlign: 'left'
              }}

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
                  <span style={{
                    fontSize: '1.25rem',
                    opacity: activeItem === item.name ? 1 : 0.7
                  }}>
                  </span>
                  <span style={{ flex: 1 }}>{item.name}</span>
                  {activeItem === item.name && (
                    <span style={{
                      width: '4px',
                      height: '4px',
                      borderRadius: '50%',
                      backgroundColor: '#3659a5'
                    }} />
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
              


            
