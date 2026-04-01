"use client";

import Link from "next/link";
import React, { useEffect, useMemo, useState } from "react";

type LinkedAccount = {
  id: number;
  municipal_account_id: number;
  municipal_account_number: string;
  property_descriptor: string;
  linked_status: "Linked" | "Inactive";
  linked_date: string | null;
};

type LinkFormState = {
  municipalAccountNumber: string;
  propertyDescriptor: string;
};

const emptyFormState: LinkFormState = {
  municipalAccountNumber: "",
  propertyDescriptor: "",
};

// const MOCK_STORAGE_KEY = "linked-accounts-ui-state";
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001";

const seededAccounts: LinkedAccount[] = [
  {
    id: 1,
    municipal_account_id: 1001,
    municipal_account_number: "ACC-20458193",
    property_descriptor: "24 Acacia Street, Pretoria",
    linked_status: "Linked",
    linked_date: "2026-03-12T09:00:00.000Z",
  },
  {
    id: 2,
    municipal_account_id: 1002,
    municipal_account_number: "ACC-67210458",
    property_descriptor: "18 Palm Avenue, Centurion",
    linked_status: "Inactive",
    linked_date: "2026-02-25T11:30:00.000Z",
  },
];

function delay(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function readStoredAccounts(): LinkedAccount[] {
  const rawValue = window.localStorage.getItem(MOCK_STORAGE_KEY);

  if (!rawValue) {
    return seededAccounts;
  }

  try {
    const parsedValue = JSON.parse(rawValue);
    if (!Array.isArray(parsedValue)) {
      return seededAccounts;
    }

    return parsedValue as LinkedAccount[];
  } catch {
    return seededAccounts;
  }
}

function persistAccounts(accounts: LinkedAccount[]) {
  window.localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(accounts));
}

function formatLinkedDate(value: string | null): string {
  if (!value) return "Awaiting confirmation";

  return new Intl.DateTimeFormat("en-ZA", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function statusClasses(status: LinkedAccount["linked_status"]): string {
  switch (status) {
    case "Linked":
      return "bg-success/15 text-success";
    case "Inactive":
      return "bg-base-300 text-base-content/70";
    default:
      return "bg-base-200 text-base-content/70";
  }
}

export default function LinkedAccountsPage() {
  const [accounts, setAccounts] = useState<LinkedAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [accountPendingRemoval, setAccountPendingRemoval] =
    useState<LinkedAccount | null>(null);
  const [formState, setFormState] = useState<LinkFormState>(emptyFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRemovingId, setIsRemovingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    let isCancelled = false;

    async function loadLinkedAccounts() {
      setIsLoading(true);

      try {
        await delay(450);
        if (isCancelled) {
          return;
        }

        const storedAccounts = readStoredAccounts();
        setAccounts(storedAccounts);
      } catch (error) {
        if (isCancelled) {
          return;
        }

        setFeedback({
          type: "error",
          message:
            error instanceof Error
              ? error.message
              : "Failed to load linked accounts.",
        });
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadLinkedAccounts();

    return () => {
      isCancelled = true;
    };
  }, []);

  const accountCountLabel = useMemo(() => {
    if (accounts.length === 1) return "1 account linked";
    return `${accounts.length} accounts linked`;
  }, [accounts.length]);

  const closeModal = () => {
    if (isSubmitting) return;
    setIsModalOpen(false);
    setFormState(emptyFormState);
  };

  const closeRemoveModal = () => {
    if (isRemovingId) return;
    setAccountPendingRemoval(null);
  };

  const openModal = () => {
    setFeedback(null);
    setIsModalOpen(true);
  };

  const handleLinkAccount = async (event: React.FormEvent) => {
    event.preventDefault();
    setFeedback(null);

    const municipalAccountNumber = formState.municipalAccountNumber.trim();
    const propertyDescriptor = formState.propertyDescriptor.trim();

    if (!municipalAccountNumber || !propertyDescriptor) {
      setFeedback({
        type: "error",
        message: "Enter a municipal account number and property descriptor.",
      });
      return;
    }

    const duplicateExists = accounts.some(
      (account) =>
        account.municipal_account_number.toLowerCase() ===
        municipalAccountNumber.toLowerCase()
    );

    if (duplicateExists) {
      setFeedback({
        type: "error",
        message: "That municipal account is already linked on this profile.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await delay(350);

      const nextAccount: LinkedAccount = {
        id: Date.now(),
        municipal_account_id: Math.floor(1000 + Math.random() * 9000),
        municipal_account_number: municipalAccountNumber,
        property_descriptor: propertyDescriptor,
        linked_status: "Linked",
        linked_date: new Date().toISOString(),
      };

      setAccounts((current) => {
        const updatedAccounts = [nextAccount, ...current];
        persistAccounts(updatedAccounts);
        return updatedAccounts;
      });
      setIsModalOpen(false);
      setFormState(emptyFormState);
      setFeedback({
        type: "success",
        message: "Municipal account linked successfully.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof Error ? error.message : "Failed to link account.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveAccount = async (id: number) => {
    setFeedback(null);
    setIsRemovingId(String(id));

    try {
      await delay(300);
      setAccounts((current) => {
        const updatedAccounts = current.filter((account) => account.id !== id);
        persistAccounts(updatedAccounts);
        return updatedAccounts;
      });
      setAccountPendingRemoval(null);
      setFeedback({
        type: "success",
        message: "Linked account removed successfully.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof Error ? error.message : "Failed to remove linked account.",
      });
    } finally {
      setIsRemovingId(null);
    }
  };

  return (
    <>
      <div className="dashboard-mobile-nav">
        <Link href="/users/profile" className="flex items-center gap-3">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-base-content" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </Link>
        <span className="text-xl font-extrabold tracking-tight text-base-content">
          Linked Accounts
        </span>
        <div className="w-6"></div>
      </div>

      <div className="profile-content-pad">
        <header className="mb-10 lg:mb-14 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-base-content/40 mb-3">
              User Area
            </p>
            <h1 className="text-4xl md:text-5xl font-extrabold text-base-content mb-3 tracking-tight">
              Linked Accounts
            </h1>
            <p className="text-lg text-base-content/60 font-medium max-w-2xl">
              Manage the municipal property accounts connected to your profile. Review linked properties, add another account, or remove one you no longer want attached to this user profile.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="badge badge-outline badge-lg px-5 py-4 font-bold border-base-300 text-base-content/70">
              {isLoading ? "Loading accounts..." : accountCountLabel}
            </div>
            <button
              type="button"
              onClick={openModal}
              className="btn btn-neutral rounded-full px-7 font-bold"
            >
              Link New Account
            </button>
          </div>
        </header>

        {feedback ? (
          <div
            className={`mb-8 rounded-[1.75rem] border px-5 py-4 text-sm font-bold ${
              feedback.type === "success"
                ? "border-success/20 bg-success/10 text-success"
                : "border-error/20 bg-error/10 text-error"
            }`}
          >
            {feedback.message}
          </div>
        ) : null}

        <section className="profile-card">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between mb-8">
            <div>
              <h2 className="text-3xl font-extrabold text-base-content mb-2">
                Municipal Accounts
              </h2>
              <p className="text-base-content/60 font-medium max-w-2xl">
                Keep your municipal accounts organized in one place so you can quickly identify each property and its current link status.
              </p>
            </div>
            <button
              type="button"
              onClick={openModal}
              className="btn btn-outline rounded-full px-6 font-bold"
            >
              + Link New Account
            </button>
          </div>

          {isLoading ? (
            <div className="grid gap-4">
              {[0, 1, 2].map((index) => (
                <div
                  key={index}
                  className="rounded-[1.75rem] border border-base-200 bg-base-200/70 p-6 animate-pulse"
                >
                  <div className="h-5 w-40 rounded-full bg-base-300 mb-5"></div>
                  <div className="grid gap-3 md:grid-cols-3">
                    <div className="h-16 rounded-2xl bg-base-300"></div>
                    <div className="h-16 rounded-2xl bg-base-300"></div>
                    <div className="h-16 rounded-2xl bg-base-300"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : accounts.length === 0 ? (
            <div className="rounded-[2rem] border-2 border-dashed border-base-300 bg-base-200/40 px-8 py-14 text-center">
              <div className="w-16 h-16 rounded-full bg-base-100 mx-auto mb-5 flex items-center justify-center shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-base-content/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636a4 4 0 010 5.657l-1.414 1.414a4 4 0 01-5.657 0M5.636 18.364a4 4 0 010-5.657l1.414-1.414a4 4 0 015.657 0M8.5 15.5l7-7" />
                </svg>
              </div>
              <h3 className="text-2xl font-extrabold text-base-content mb-3">
                No linked accounts yet
              </h3>
              <p className="text-base-content/60 font-medium max-w-xl mx-auto mb-6">
                Start the linking flow to connect a municipal property account and make billing and account management available from your user area.
              </p>
              <button
                type="button"
                onClick={openModal}
                className="btn btn-neutral rounded-full px-7 font-bold"
              >
                Link Your First Account
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {accounts.map((account) => {
                const isRemoving = isRemovingId === String(account.id);

                return (
                  <article
                    key={account.id}
                    className="rounded-[2rem] border border-base-200 bg-gradient-to-br from-base-100 via-base-100 to-base-200/35 p-6 md:p-7 shadow-sm"
                  >
                    <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-3 mb-3">
                          <h3 className="text-2xl font-extrabold text-base-content">
                            {account.property_descriptor}
                          </h3>
                          <span className={`badge border-none px-4 py-3 font-bold ${statusClasses(account.linked_status)}`}>
                            {account.linked_status}
                          </span>
                        </div>
                        <p className="text-base-content/55 font-medium mb-4">
                          View the municipal account reference, property descriptor, status, and link date in one place.
                        </p>

                        <div className="flex flex-wrap gap-3">
                          <div className="rounded-full bg-base-200/80 px-4 py-2 text-sm font-bold text-base-content/70">
                            Municipal ID #{account.municipal_account_id}
                          </div>
                          <div className="rounded-full bg-base-200/80 px-4 py-2 text-sm font-bold text-base-content/70">
                            Linked {formatLinkedDate(account.linked_date)}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row xl:flex-col gap-3 xl:min-w-[220px]">
                        <button
                          type="button"
                          onClick={() => {
                            setFeedback(null);
                            setAccountPendingRemoval(account);
                          }}
                          disabled={isRemoving}
                          className="btn btn-ghost text-error hover:bg-error/10 rounded-full px-5 font-bold"
                        >
                          {isRemoving ? "Removing..." : "Unlink / Remove"}
                        </button>
                        <div className="rounded-2xl border border-base-200 bg-base-100/80 px-4 py-3">
                          <p className="text-xs font-bold uppercase tracking-[0.18em] text-base-content/40 mb-1">
                            Account Summary
                          </p>
                          <p className="text-sm font-medium text-base-content/65">
                            Review this linked account before managing billing or property activity.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4 mt-6">
                      <div className="rounded-2xl bg-base-200/70 p-4">
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-base-content/40 mb-2">
                          Account Number
                        </p>
                        <p className="text-base font-extrabold text-base-content break-all">
                          {account.municipal_account_number}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-base-200/70 p-4">
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-base-content/40 mb-2">
                          Property
                        </p>
                        <p className="text-base font-bold text-base-content">
                          {account.property_descriptor}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-base-200/70 p-4">
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-base-content/40 mb-2">
                          Linked Status
                        </p>
                        <p className="text-base font-bold text-base-content">
                          {account.linked_status}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-base-200/70 p-4">
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-base-content/40 mb-2">
                          Linked Date
                        </p>
                        <p className="text-base font-bold text-base-content">
                          {formatLinkedDate(account.linked_date)}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {isModalOpen ? (
        <div className="fixed inset-0 z-[60] bg-neutral/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-[2rem] bg-gradient-to-br from-base-100 via-base-100 to-base-200/50 border border-base-200 shadow-2xl p-6 md:p-8">
            <div className="flex items-start justify-between gap-4 mb-8">
              <div className="max-w-xl">
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-base-content/40 mb-3">
                  Link New Account
                </p>
                <h2 className="text-3xl font-extrabold text-base-content mb-3">
                  Start account linking
                </h2>
                <p className="text-base-content/60 font-medium">
                  Add the municipal account details you want attached to this user profile. Make sure the account number matches the one shown on the bill or statement.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="btn btn-ghost btn-circle"
                aria-label="Close modal"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleLinkAccount} className="space-y-5">
              <div className="grid gap-5 md:grid-cols-[1.1fr,0.9fr]">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-base-content/80 px-1">
                    Municipal Account Number
                  </label>
                  <input
                    type="text"
                    value={formState.municipalAccountNumber}
                    onChange={(event) =>
                      setFormState((current) => ({
                        ...current,
                        municipalAccountNumber: event.target.value,
                      }))
                    }
                    placeholder="e.g. ACC-20458193"
                    className="input bg-base-200 border-none w-full rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-base-content px-6 font-bold h-14 shadow-inner"
                  />
                </div>

                <div className="rounded-[1.5rem] bg-primary text-primary-content p-5 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary-content/70 mb-2">
                      What To Enter
                    </p>
                    <p className="text-sm font-medium leading-6 text-primary-content/90">
                      Use the municipal account number from the resident's bill or statement.
                    </p>
                  </div>
                  <div className="mt-4 text-xs font-bold text-primary-content/70">
                    Billing statements usually display this near the account summary.
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-base-content/80 px-1">
                  Property / Address Descriptor
                </label>
                <input
                  type="text"
                  value={formState.propertyDescriptor}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      propertyDescriptor: event.target.value,
                    }))
                  }
                  placeholder="e.g. 24 Acacia Street, Pretoria"
                  className="input bg-base-200 border-none w-full rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-base-content px-6 font-bold h-14 shadow-inner"
                />
              </div>

              <div className="rounded-2xl bg-base-200/70 px-4 py-4">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-base-content/40 mb-1">
                  Linking Tip
                </p>
                <p className="text-sm font-medium text-base-content/65">
                  Add a clear property description so you can easily tell each linked municipal account apart later.
                </p>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSubmitting}
                  className="btn btn-ghost rounded-full px-6 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn btn-neutral rounded-full px-7 font-bold"
                >
                  {isSubmitting ? "Linking..." : "Link Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {accountPendingRemoval ? (
        <div className="fixed inset-0 z-[70] bg-neutral/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-[2rem] bg-base-100 border border-base-200 shadow-2xl p-6 md:p-8">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-error/10 text-error flex items-center justify-center shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-7.938 4h15.876c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L2.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-base-content/40 mb-2">
                  Confirm Unlink
                </p>
                <h2 className="text-3xl font-extrabold text-base-content mb-2">
                  Remove linked account?
                </h2>
                <p className="text-base-content/60 font-medium">
                  This will remove <span className="font-bold text-base-content">{accountPendingRemoval.municipal_account_number}</span> from this profile.
                </p>
              </div>
            </div>

            <div className="rounded-[1.5rem] bg-base-200/70 px-5 py-4 mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-base-content/40 mb-2">
                Account To Remove
              </p>
              <p className="text-lg font-extrabold text-base-content mb-1">
                {accountPendingRemoval.property_descriptor}
              </p>
              <p className="text-sm font-medium text-base-content/65">
                {accountPendingRemoval.municipal_account_number}
              </p>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
              <button
                type="button"
                onClick={closeRemoveModal}
                disabled={isRemovingId === String(accountPendingRemoval.id)}
                className="btn btn-ghost rounded-full px-6 font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleRemoveAccount(accountPendingRemoval.id)}
                disabled={isRemovingId === String(accountPendingRemoval.id)}
                className="btn btn-error rounded-full px-7 font-bold text-error-content"
              >
                {isRemovingId === String(accountPendingRemoval.id)
                  ? "Removing..."
                  : "Confirm Unlink"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
