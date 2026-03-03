import SideNavbar from "../components/navbar";

export default function AccountsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen">
      <SideNavbar />
      <div className="flex-1 overflow-y-auto">
        {children}
      </div>
    </div>
  );
}