"use client";

import Link from "next/link";
import React, { useCallback, useEffect, useMemo, useState } from "react";

type UserRow = {
  userId: string;
  fullName: string;
  email: string;
  southAfricanId: string;
  role: string;
  status: string;
  createdAt: string;
  lastLogin: string;
};

type AdminListApiUser = {
  south_african_id: string;
  first_name: string;
  last_name: string;
  email: string;
  roles: string[];
  account_status: string | null;
  created_at: string | null;
  last_login_at: string | null;
};

type ConfirmAction =
  | {
      type: "role";
      userId: string;
      nextRole: string;
    }
  | {
      type: "status";
      userId: string;
      nextStatus: "Active" | "Suspended";
    }
  | null;

function normalizeStatus(status: string | null): string {
  const normalized = (status || "").trim().toLowerCase();
  if (normalized === "active") return "Active";
  if (normalized === "suspended") return "Suspended";
  if (normalized === "pending") return "Pending";
  if (normalized.length === 0) return "Unknown";
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

function formatDisplayDate(date: string | null, includeTime = false): string {
  if (!date) return "N/A";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "N/A";
  return includeTime ? parsed.toLocaleString() : parsed.toLocaleDateString();
}

// This page will fetch the users first later
export default function AdminPortalPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [sortBy, setSortBy] = useState<"created-desc" | "created-asc" | "role-asc">("created-desc");
  const [users, setUsers] = useState<UserRow[]>([]);
  const [pendingRoleByUser, setPendingRoleByUser] = useState<Record<string, string>>({});
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const [detailsUserId, setDetailsUserId] = useState<string | null>(null);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [uiNotice, setUiNotice] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

  const availableRoleOptions = useMemo(() => {
    const roleSet = new Set(["Admin", "Artisan", "Resident", "Worker"]);
    users.forEach((user) => {
      if (user.role && user.role !== "Unassigned") roleSet.add(user.role);
    });
    return Array.from(roleSet).sort((a, b) => a.localeCompare(b));
  }, [users]);

  const availableStatusOptions = useMemo(() => {
    const statusSet = new Set<string>();
    users.forEach((user) => {
      if (user.status) statusSet.add(user.status);
    });
    return Array.from(statusSet).sort((a, b) => a.localeCompare(b));
  }, [users]);

  const filteredUsers = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const results = users.filter((user) => {
      const matchesSearch =
        normalizedQuery.length === 0 ||
        user.fullName.toLowerCase().includes(normalizedQuery) ||
        user.email.toLowerCase().includes(normalizedQuery) ||
        user.userId.toLowerCase().includes(normalizedQuery) ||
        user.southAfricanId.toLowerCase().includes(normalizedQuery);

      const matchesRole = roleFilter === "All" || user.role === roleFilter;
      const matchesStatus = statusFilter === "All" || user.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });

    const sorted = [...results];

    if (sortBy === "created-desc") {
      sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === "created-asc") {
      sorted.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    } else {
      sorted.sort((a, b) => a.role.localeCompare(b.role));
    }

    return sorted;
  }, [users, searchQuery, roleFilter, statusFilter, sortBy]);

  const confirmUser = useMemo(
    () => (confirmAction ? users.find((user) => user.userId === confirmAction.userId) ?? null : null),
    [users, confirmAction],
  );

  const detailsUser = useMemo(
    () => (detailsUserId ? users.find((user) => user.userId === detailsUserId) ?? null : null),
    [users, detailsUserId],
  );

  const loadUsers = useCallback(async () => {
    setIsLoadingUsers(true);
    setLoadError(null);

    try {
      const accessToken = localStorage.getItem("accessToken");
      if (!accessToken) {
        setLoadError("Your session has expired. Please log in again to view admin users.");
        setUsers([]);
        return;
      }

      const response = await fetch(`${apiBase}/api/users/admin/list`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          setLoadError("Unauthorized access. Please sign in again.");
        } else if (response.status === 403) {
          setLoadError("You do not have permission to view admin user data.");
        } else {
          setLoadError("Unable to load admin users right now. Please try again.");
        }
        setUsers([]);
        return;
      }

      const payload = (await response.json()) as { users?: AdminListApiUser[] };
      const serverUsers = Array.isArray(payload.users) ? payload.users : [];

      const mappedUsers: UserRow[] = serverUsers.map((user) => {
        const resolvedRole = user.roles?.[0] || "Unassigned";
        return {
          userId: user.south_african_id,
          fullName: `${user.first_name} ${user.last_name}`.trim() || user.south_african_id,
          email: user.email,
          southAfricanId: user.south_african_id,
          role: resolvedRole,
          status: normalizeStatus(user.account_status),
          createdAt: formatDisplayDate(user.created_at),
          lastLogin: user.last_login_at ? formatDisplayDate(user.last_login_at, true) : "Never",
        };
      });

      setUsers(mappedUsers);
    } catch (_error) {
      setLoadError("Unable to load admin users right now. Please try again.");
      setUsers([]);
    } finally {
      setIsLoadingUsers(false);
    }
  }, [apiBase]);

  const applyConfirmedAction = async () => {
    if (!confirmAction) return;
    if (!confirmUser) {
      setUiNotice({
        type: "error",
        message: "Action failed. The selected user could not be found.",
      });
      setConfirmAction(null);
      return;
    }

    const accessToken = localStorage.getItem("accessToken");
    if (!accessToken) {
      setUiNotice({
        type: "error",
        message: "Your session has expired. Please sign in again.",
      });
      setConfirmAction(null);
      return;
    }

    setIsActionLoading(true);
    try {
      const endpoint =
        confirmAction.type === "role"
          ? `${apiBase}/api/users/admin/${confirmAction.userId}/role`
          : `${apiBase}/api/users/admin/${confirmAction.userId}/status`;

      const body =
        confirmAction.type === "role"
          ? { role: confirmAction.nextRole }
          : { status: confirmAction.nextStatus.toLowerCase() };

      const response = await fetch(endpoint, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        if (response.status === 401) {
          setUiNotice({
            type: "error",
            message: "Unauthorized. Please sign in again.",
          });
        } else if (response.status === 403) {
          setUiNotice({
            type: "error",
            message: "You do not have permission to perform this admin action.",
          });
        } else if (response.status === 404) {
          setUiNotice({
            type: "error",
            message: "The selected user could not be found.",
          });
        } else {
          setUiNotice({
            type: "error",
            message: "Unable to complete this action right now. Please try again.",
          });
        }
        return;
      }

      const payload = (await response.json()) as { message?: string };
      setUiNotice({
        type: "success",
        message:
          payload.message ||
          (confirmAction.type === "role"
            ? "User role updated successfully."
            : "User status updated successfully."),
      });

      if (confirmAction.type === "role") {
        setPendingRoleByUser((prev) => ({
          ...prev,
          [confirmAction.userId]: confirmAction.nextRole,
        }));
      }

      setConfirmAction(null);
      await loadUsers();
    } catch (_error) {
      setUiNotice({
        type: "error",
        message: "Unable to complete this action right now. Please try again.",
      });
    } finally {
      setIsActionLoading(false);
    }
  };

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    if (!uiNotice) return;
    const noticeTimer = setTimeout(() => setUiNotice(null), 3500);
    return () => clearTimeout(noticeTimer);
  }, [uiNotice]);

  const hasFilters = searchQuery.trim().length > 0 || roleFilter !== "All" || statusFilter !== "All";

  return (
    <>
      {/* Mobile Navbar */}
      <div className="dashboard-mobile-nav">
        <Link href="/dashboard" className="flex items-center gap-3" aria-label="Back">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 text-base-content"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
        </Link>
        <span className="text-xl font-extrabold tracking-tight text-base-content">
          User Management
        </span>
        <div className="w-6" />
      </div>

      {/* Page padding */}
      <div className="p-6 md:p-10 lg:p-14 max-w-[90rem] mx-auto w-full">
        {/* Header */}
        <header className="mb-8 lg:mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold text-base-content mb-2 tracking-tight">
            User and Role Management
          </h1>
          <p className="text-lg text-base-content/60 font-medium">
            Manage users, ID records, and assigned platform permissions.
          </p>
        </header>

        {/* Workspace Card */}
        <section className="bg-base-100 border border-base-300 rounded-[2.5rem] py-6 px-3 md:py-10 md:px-6 shadow-sm w-full max-w-none">
          <div className="mb-6 px-3 md:px-4">
            <h2 className="text-2xl md:text-3xl font-extrabold text-base-content tracking-tight">
              Registered Users
            </h2>
            <p className="text-sm md:text-base text-base-content/60 font-medium mt-1">
              Identity, role assignment, and account activity at a glance.
            </p>
          </div>

          {uiNotice && (
            <div className="px-3 md:px-4 mb-4">
              <div
                className={`alert rounded-2xl ${
                  uiNotice.type === "success" ? "alert-success" : "alert-error"
                }`}
              >
                <span className="font-medium">{uiNotice.message}</span>
              </div>
            </div>
          )}

          {loadError && (
            <div className="px-3 md:px-4 mb-4">
              <div className="alert alert-error rounded-2xl">
                <span className="font-medium">{loadError}</span>
              </div>
            </div>
          )}

          <div className="px-3 md:px-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4">
              <label className="input input-bordered bg-base-100 flex items-center gap-2 rounded-2xl h-12 xl:col-span-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="w-4 h-4 text-base-content/60"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35m0 0A7.5 7.5 0 1 0 6 6a7.5 7.5 0 0 0 10.65 10.65Z" />
                </svg>
                <input
                  type="text"
                  className="grow"
                  placeholder="Search name, email, user ID, or SA ID"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </label>

              <select
                className="select select-bordered bg-base-100 rounded-2xl h-12 font-medium"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="All">All Roles</option>
                {availableRoleOptions.map((roleOption) => (
                  <option key={roleOption} value={roleOption}>
                    {roleOption}
                  </option>
                ))}
              </select>

              <select
                className="select select-bordered bg-base-100 rounded-2xl h-12 font-medium"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                {availableStatusOptions.map((statusOption) => (
                  <option key={statusOption} value={statusOption}>
                    {statusOption}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mt-3">
              <p className="text-sm text-base-content/60 font-medium">
                Showing {filteredUsers.length} of {users.length} {users.length === 1 ? "user" : "users"}
              </p>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-base-content/70">Sort by</span>
                <select
                  className="select select-bordered select-sm bg-base-100 rounded-xl font-medium"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as "created-desc" | "created-asc" | "role-asc")}
                >
                  <option value="created-desc">Created (Newest)</option>
                  <option value="created-asc">Created (Oldest)</option>
                  <option value="role-asc">Role (A-Z)</option>
                </select>
              </div>
            </div>
          </div>

          {isLoadingUsers ? (
            <div className="px-3 md:px-4">
              <div className="rounded-3xl border border-base-300 p-8 md:p-10 bg-base-100">
                <div className="flex items-center gap-3 mb-6">
                  <span className="loading loading-spinner loading-md text-primary" />
                  <p className="font-semibold text-base-content/70">Loading admin users...</p>
                </div>
                <div className="space-y-3">
                  <div className="h-10 bg-base-200 rounded-xl animate-pulse" />
                  <div className="h-10 bg-base-200 rounded-xl animate-pulse" />
                  <div className="h-10 bg-base-200 rounded-xl animate-pulse" />
                </div>
              </div>
            </div>
          ) : loadError ? (
            <div className="px-3 md:px-4">
              <div className="rounded-3xl border border-base-300 p-10 md:p-12 text-center bg-base-100">
                <h3 className="text-xl md:text-2xl font-extrabold text-base-content">Could not load admin users</h3>
                <p className="text-base-content/60 font-medium mt-2">
                  Please check your session and try refreshing the page.
                </p>
              </div>
            </div>
          ) : users.length === 0 ? (
            <div className="px-3 md:px-4">
              <div className="rounded-3xl border border-base-300 p-10 md:p-12 text-center bg-base-100">
                <h3 className="text-xl md:text-2xl font-extrabold text-base-content">No users available yet</h3>
                <p className="text-base-content/60 font-medium mt-2">
                  User records will appear here once they are loaded from the backend.
                </p>
              </div>
            </div>
          ) : (
          <div className="overflow-x-auto rounded-3xl border border-base-300">
            <table className="table table-zebra w-full text-sm md:text-base">
              <thead className="bg-base-200/70 text-base-content">
                <tr>
                  <th className="font-extrabold">Name</th>
                  <th className="font-extrabold">Email</th>
                  <th className="font-extrabold">User / SA ID</th>
                  <th className="font-extrabold">Role</th>
                  <th className="font-extrabold">Status</th>
                  <th className="font-extrabold">Created</th>
                  <th className="font-extrabold">Last Login</th>
                  <th className="font-extrabold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.userId}>
                    <td>
                      <div className="font-bold text-base-content">{user.fullName}</div>
                    </td>
                    <td className="font-medium text-base-content/80">{user.email}</td>
                    <td>
                      <div className="font-semibold text-base-content">{user.userId}</div>
                      <div className="text-xs md:text-sm text-base-content/60">{user.southAfricanId}</div>
                    </td>
                    <td>
                      <span className="badge badge-ghost badge-md font-bold">{user.role}</span>
                    </td>
                    <td>
                      <span
                        className={`badge badge-md font-bold ${
                          user.status === "Active"
                            ? "badge-success"
                            : user.status === "Pending"
                              ? "badge-warning"
                              : "badge-error"
                        }`}
                      >
                        {user.status}
                      </span>
                    </td>
                    <td className="font-medium text-base-content/80">{user.createdAt}</td>
                    <td className="font-medium text-base-content/80">{user.lastLogin}</td>
                    <td>
                      <div className="flex flex-col items-end gap-2 min-w-[230px]">
                        <div className="flex items-center gap-2">
                          <select
                            className="select select-bordered select-xs bg-base-100 rounded-lg font-medium w-28"
                            value={pendingRoleByUser[user.userId] ?? user.role}
                            onChange={(e) =>
                              setPendingRoleByUser((prev) => ({
                                ...prev,
                                [user.userId]: e.target.value,
                              }))
                            }
                          >
                            {availableRoleOptions.map((roleOption) => (
                              <option key={roleOption} value={roleOption}>
                                {roleOption}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            className="btn btn-xs btn-outline rounded-lg"
                            disabled={
                              isActionLoading ||
                              (pendingRoleByUser[user.userId] ?? user.role) === user.role
                            }
                            onClick={() =>
                              setConfirmAction({
                                type: "role",
                                userId: user.userId,
                                nextRole: pendingRoleByUser[user.userId] ?? user.role,
                              })
                            }
                          >
                            Change Role
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            className={`btn btn-xs rounded-lg ${
                              user.status === "Suspended" ? "btn-success" : "btn-warning"
                            }`}
                            disabled={isActionLoading}
                            onClick={() =>
                              setConfirmAction({
                                type: "status",
                                userId: user.userId,
                                nextStatus: user.status === "Suspended" ? "Active" : "Suspended",
                              })
                            }
                          >
                            {user.status === "Suspended" ? "Activate" : "Suspend"}
                          </button>
                          <button
                            type="button"
                            className="btn btn-xs btn-ghost rounded-lg"
                            disabled={isActionLoading}
                            onClick={() => setDetailsUserId(user.userId)}
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center py-10">
                      <p className="text-base-content/60 font-medium mb-3">
                        No users match the current search and filters.
                      </p>
                      {hasFilters && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline rounded-xl"
                          onClick={() => {
                            setSearchQuery("");
                            setRoleFilter("All");
                            setStatusFilter("All");
                          }}
                        >
                          Clear Search and Filters
                        </button>
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          )}
        </section>
      </div>

      {confirmAction && confirmUser && (
        <div className="modal modal-open">
          <div className="modal-box rounded-3xl border border-base-300">
            <h3 className="font-extrabold text-xl text-base-content">
              Confirm Admin Action
            </h3>
            <p className="py-3 text-base-content/80">
              {confirmAction.type === "role"
                ? `Change ${confirmUser.fullName}'s role from ${confirmUser.role} to ${confirmAction.nextRole}?`
                : confirmAction.nextStatus === "Suspended"
                  ? `Suspend ${confirmUser.fullName}'s account? They will lose access until reactivated.`
                  : `Activate ${confirmUser.fullName}'s account and restore access?`}
            </p>
            <p className="text-xs text-base-content/60">
              This action will be sent securely to the backend and may change user access.
            </p>
            <div className="modal-action">
              <button
                type="button"
                className="btn btn-ghost rounded-xl"
                disabled={isActionLoading}
                onClick={() => setConfirmAction(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isActionLoading}
                className={`btn rounded-xl ${
                  confirmAction.type === "status" && confirmAction.nextStatus === "Suspended"
                    ? "btn-warning"
                    : "btn-primary"
                }`}
                onClick={applyConfirmedAction}
              >
                {isActionLoading ? "Applying..." : "Confirm"}
              </button>
            </div>
          </div>
          <button type="button" className="modal-backdrop" onClick={() => setConfirmAction(null)}>
            Close
          </button>
        </div>
      )}

      {detailsUser && (
        <div className="modal modal-open">
          <div className="modal-box rounded-3xl border border-base-300">
            <h3 className="font-extrabold text-xl text-base-content">User Details</h3>
            <div className="mt-4 space-y-2 text-sm md:text-base">
              <p><span className="font-bold">Name:</span> {detailsUser.fullName}</p>
              <p><span className="font-bold">Email:</span> {detailsUser.email}</p>
              <p><span className="font-bold">User ID:</span> {detailsUser.userId}</p>
              <p><span className="font-bold">South African ID:</span> {detailsUser.southAfricanId}</p>
              <p><span className="font-bold">Role:</span> {detailsUser.role}</p>
              <p><span className="font-bold">Status:</span> {detailsUser.status}</p>
              <p><span className="font-bold">Created:</span> {detailsUser.createdAt}</p>
              <p><span className="font-bold">Last Login:</span> {detailsUser.lastLogin}</p>
            </div>
            <div className="modal-action">
              <button type="button" className="btn btn-primary rounded-xl" onClick={() => setDetailsUserId(null)}>
                Close
              </button>
            </div>
          </div>
          <button type="button" className="modal-backdrop" onClick={() => setDetailsUserId(null)}>
            Close
          </button>
        </div>
      )}
    </>
  );
}
