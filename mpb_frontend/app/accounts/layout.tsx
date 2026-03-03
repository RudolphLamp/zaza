import SideNavbar from "../components/navbar";
import Header from "../components/header";

export default function AccountsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen">
      <SideNavbar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <div className="h-[2px] bg-[#434E78]" />
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}