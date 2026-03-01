import Link from "next/link";
import { Bell } from "lucide-react";

export default function FieldOpsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-base-200">
      <header className="mx-auto flex w-full max-w-md items-center justify-between px-4 py-4 sm:max-w-2xl">
        <Link href="/fieldops" className="text-lg font-semibold">
          Welcome
        </Link>

        <button className="btn btn-ghost btn-circle" aria-label="Notifications">
          <Bell className="h-6 w-6" />
        </button>
      </header>

      <main className="mx-auto w-full max-w-md px-4 pb-8 sm:max-w-2xl">
        {children}
      </main>
    </div>
  );
}