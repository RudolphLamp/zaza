"use client";

import { useState } from "react";
import { getAllUsers } from "./api/api";

export default function UsersPage() {
  const [data, setData] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    try {
      setLoading(true);
      setErr(null);
      const d = await getAllUsers();
      setData(d);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : String(e));
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="p-6">
      <h2 className="text-2xl font-bold mb-4">Users</h2>
      <div className="mb-4">
        <button className="btn btn-primary" onClick={load} disabled={loading}>
          {loading ? "Loading..." : "Load Users"}
        </button>
      </div>
      {err ? <div className="alert alert-error">{err}</div> : null}
      <pre className="rounded-box bg-base-200 p-4">{data ? JSON.stringify(data, null, 2) : "No data"}</pre>
    </main>
  );
}
