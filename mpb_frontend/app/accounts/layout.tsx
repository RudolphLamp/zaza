import SideNavbar from "./navbar/SideNavbar";

export default function AccountsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <SideNavbar /> {/* sidebar always visible */}
      <main style={{ flex: 1, padding: "2rem" }}>
        {children} {/* page content renders here */}
      </main>
    </div>
  );
}