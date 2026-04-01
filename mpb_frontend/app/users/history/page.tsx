"use client";

import Link from "next/link";
import React, { useEffect, useState, useCallback } from "react";


/**
 * Shape returned by GET /api/users/activity-history
 * Backend uses UPPER_SNAKE_CASE actions and "ok" | "failed" status.
 */
type ActivityItem = {
  id: number;
  action: string;
  description: string;
  performedAt: string;
  actor?: string;
  status?: "ok" | "failed";
};

type ApiResponse = {
  status: "success";
  data: ActivityItem[];
};


/**
 * Maps the backend UPPER_SNAKE_CASE action keys to human-readable labels.
 * Matches the ACTION_DESCRIPTION_MAP in ActivityHandlers.ts.
 */
const ACTION_LABEL_MAP: Record<string, string> = {
  USER_REGISTERED:              "Registered",
  USER_REGISTERED_AND_VERIFIED: "Registered & Verified",
  USER_LOGIN:                   "Login",
  USER_LOGIN_VIA_OTP:           "Login via OTP",
  USER_LOGOUT:                  "Logout",
  USER_PASSWORD_RESET:          "Password Reset",
  USER_PROFILE_UPDATED:         "Profile Updated",
  PROFILE_UPDATE:               "Profile Updated",
  ACCOUNT_LINKED:               "Account Linked",
  ACCOUNT_UNLINKED:             "Account Unlinked",
  ADMIN_USER_ROLE_CHANGED:      "Role Changed",
  ADMIN_USER_STATUS_CHANGED:    "Status Changed",
};

/**
 * Icon paths for each action category — keeps the SVG logic
 * out of the render and makes new actions easy to add.
 */
const ACTION_ICON: Record<string, React.ReactNode> = {
  USER_REGISTERED:              <IconUserPlus />,
  USER_REGISTERED_AND_VERIFIED: <IconUserPlus />,
  USER_LOGIN:                   <IconLogin />,
  USER_LOGIN_VIA_OTP:           <IconLogin />,
  USER_LOGOUT:                  <IconLogout />,
  USER_PASSWORD_RESET:          <IconKey />,
  USER_PROFILE_UPDATED:         <IconPencil />,
  PROFILE_UPDATE:               <IconPencil />,
  ACCOUNT_LINKED:               <IconLink />,
  ACCOUNT_UNLINKED:             <IconUnlink />,
  ADMIN_USER_ROLE_CHANGED:      <IconShield />,
  ADMIN_USER_STATUS_CHANGED:    <IconShield />,
};


function formatAction(action: string): string {
  return ACTION_LABEL_MAP[action] ?? action.replace(/_/g, " ").toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}


function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-ZA", {
    month:  "short",
    day:    "numeric",
    year:   "numeric",
    hour:   "2-digit",
    minute: "2-digit",
  });
}

function getActionIcon(action: string): React.ReactNode {
  return ACTION_ICON[action] ?? <IconActivity />;
}

