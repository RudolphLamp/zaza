"use client";
//import Header from "../../components/header";
import SideNavbar from "../../components/navbar";

import { useState } from "react";

export default function DashboardPage() {
  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <SideNavbar />

      {/* dashbord - main content(basic part of it) */}
      <div
        style={{
          flex: 1,
          padding: "2rem",
          backgroundColor: "#b5cbe3",
          overflowY: "auto",
        }}
      >
        <h1
          style={{
            fontSize: "2.5rem",
            fontWeight: "bold",
            color: "#1f2937",
            textAlign: "center",
            marginBottom: "2rem",
            letterSpacing: "-0.02em",
          }}
        >
          Dashboard
        </h1>

        {/* overall box structure */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            gap: "1.8rem",
            justifyContent: "center",
            alignItems: "flex-start",
            flexWrap: "wrap",
          }}
        >
          {/* First box on the left */}
          <div
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.4)",
              backdropFilter: "blur(10px)",
              borderRadius: "0.5rem",
              padding: "2rem",
              border: "1px solid rgba(255, 255, 255, 0.3)",
              width: "350px",
              boxShadow:
                "0 0 20px rgba(255, 255, 255, 0.6), 0 4px 6px rgba(0, 0, 0, 0.05)",
              minHeight: "500px",
              minWidth: "500px",
              maxWidth: "500px",
            }}
          >
            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: "600",
                color: "#1f2937",
                marginBottom: "1.5rem",
              }}
            >
              FINANCIAL OVERVIEW
            </h2>

            <div
              style={{
                marginBottom: "2rem",
              }}
            >
              <div style={{ marginBottom: "1rem" }}>
                <p
                  style={{
                    fontSize: "0.875rem",
                    color: "#112142",
                    marginBottom: "0.25rem",
                  }}
                >
                  Municipality
                </p>
                <p
                  style={{
                    fontSize: "1.125rem",
                    fontWeight: "500",
                    color: "#1f2937",
                  }}
                >
                  Antigua
                </p>
              </div>
              <div>
                <p
                  style={{
                    fontSize: "0.875rem",
                    color: "#112142",
                    marginBottom: "0.25rem",
                  }}
                >
                  Address
                </p>
                <p
                  style={{
                    fontSize: "1.125rem",
                    fontWeight: "500",
                    color: "#1f2937",
                  }}
                >
                  123 Main Street
                </p>
              </div>
            </div>

            <div style={{ color: "#020203", fontStyle: "italic" }}>
              {/* following are just in place for now, actual data needs to be connected */}
              • Account Status: Active
              <br />
              • Last Payment: 15 Feb 2026
              <br />
              • Next Due: 15 Mar 2026
              <br />• Payment Method: Credit Card
            </div>

            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: "600",
                color: "#1f2937",
                marginBottom: "1.5rem",
                marginTop: "2rem",
              }}
            >
              Transactions
            </h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "1rem",
                marginBottom: "1rem",
              }}
            ></div>

            {/* The graph below is hard coded for now...It should technically in future be connected to the api.*/}
            <div
              style={{
                marginTop: "2rem",
                marginBottom: "2rem",
                padding: "1rem",
                backgroundColor: "rgba(255, 255, 255, 0.3)",
                borderRadius: "0.5rem",
              }}
            >
              <h3
                style={{
                  fontSize: "1rem",
                  fontWeight: "600",
                  color: "#1f2937",
                  marginBottom: "1rem",
                }}
              >
                Monthly Spending
              </h3>

              {/* January */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  marginBottom: "1rem",
                }}
              >
                <div
                  style={{
                    minWidth: "50px",
                    fontWeight: "500",
                    color: "#1f2937",
                  }}
                >
                  Jan
                </div>
                <div
                  style={{
                    flex: 1,
                    height: "24px",
                    backgroundColor: "rgba(37, 99, 235, 0.2)",
                    borderRadius: "12px",
                    overflow: "hidden",
                    position: "relative",
                  }}
                >
                  <div
                    style={{
                      width: "100%", 
                      height: "100%",
                      backgroundColor: "#2563eb",
                      borderRadius: "12px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "flex-end",
                      paddingRight: "10px",
                      color: "white",
                      fontSize: "0.75rem",
                      fontWeight: "600",
                    }}
                  >
                    R100k
                  </div>
                </div>
              </div>

              {/* February */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  marginBottom: "1rem",
                }}
              >
                <div
                  style={{
                    minWidth: "50px",
                    fontWeight: "500",
                    color: "#1f2937",
                  }}
                >
                  Feb
                </div>
                <div
                  style={{
                    flex: 1,
                    height: "24px",
                    backgroundColor: "rgba(249, 115, 22, 0.2)",
                    borderRadius: "12px",
                    overflow: "hidden",
                    position: "relative",
                  }}
                >
                  <div
                    style={{
                      width: "10%", 
                      height: "100%",
                      backgroundColor: "#f97316",
                      borderRadius: "12px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "flex-end",
                      paddingRight: "10px",
                      color: "white",
                      fontSize: "0.75rem",
                      fontWeight: "600",
                    }}
                  >
                    R10k
                  </div>
                </div>
              </div>

              {/* March */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  marginBottom: "1rem",
                }}
              >
                <div
                  style={{
                    minWidth: "50px",
                    fontWeight: "500",
                    color: "#1f2937",
                  }}
                >
                  Mar
                </div>
                <div
                  style={{
                    flex: 1,
                    height: "24px",
                    backgroundColor: "rgba(34, 197, 94, 0.2)",
                    borderRadius: "12px",
                    overflow: "hidden",
                    position: "relative",
                  }}
                >
                  <div
                    style={{
                      width: "0.1%",
                      height: "100%",
                      backgroundColor: "#22c55e",
                      borderRadius: "12px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "flex-end",
                      paddingRight: "10px",
                      color: "white",
                      fontSize: "0.75rem",
                      fontWeight: "600",
                      minWidth: "20px",
                    }}
                  >
                    R100
                  </div>
                </div>
              </div>

              {/* April */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  marginBottom: "1rem",
                }}
              >
                <div
                  style={{
                    minWidth: "50px",
                    fontWeight: "500",
                    color: "#1f2937",
                  }}
                >
                  Apr
                </div>
                <div
                  style={{
                    flex: 1,
                    height: "24px",
                    backgroundColor: "rgba(168, 85, 247, 0.2)",
                    borderRadius: "12px",
                    overflow: "hidden",
                    position: "relative",
                    border: "1px dashed #a855f7",
                  }}
                >
                  <div
                    style={{
                      width: "0%",
                      height: "100%",
                      backgroundColor: "#a855f7",
                      borderRadius: "12px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "flex-end",
                      paddingRight: "10px",
                      color: "white",
                      fontSize: "0.75rem",
                      fontWeight: "600",
                    }}
                  >
                    R0
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: "1rem",
                  paddingTop: "0.5rem",
                  borderTop: "1px solid rgba(255, 255, 255, 0.3)",
                  fontSize: "0.7rem",
                  color: "#6b7280",
                }}
              >
                <span>R0</span>
                <span>R50k</span>
                <span>R100k</span>
              </div>
            </div>

            <div style={{ color: "#080e18", fontStyle: "italic" }}>
              • Total Transactions: 12
              <br />
              • Average: R27,525
              <br />
              • Highest: R100,000
              <br />• Lowest: R0
            </div>
          </div>


          {/* from below is gonna be the things in the second box on the right */}
          <div
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.4)",
              backdropFilter: "blur(10px)",
              borderRadius: "0.5rem",
              padding: "2rem",
              boxShadow:
                "0 0 20px rgba(255, 255, 255, 0.6), 0 4px 6px rgba(0, 0, 0, 0.05)",
              border: "1px solid rgba(255, 255, 255, 0.3)",
              width: "350px",
              minHeight: "500px",
              minWidth: "500px",
              maxWidth: "500px",
            }}
          >
            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: "600",
                color: "#1f2937",
                marginBottom: "1.5rem",
              }}
            >
              Expenses
            </h2>
          </div>
        </div>
      </div>
    </div>
  );
}
