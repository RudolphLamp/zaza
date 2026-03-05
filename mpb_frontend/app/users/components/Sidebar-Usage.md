# Sidebar Component Usage Guide

The `Sidebar` component provides a consistent, multi-team navigation menu across the application. It is integrated globally into the root `app/layout.tsx` and automatically manages its visibility based on the current route.

## Location

`app/users/components/Sidebar.tsx`

## Features

- **Multi-Team Support:** Includes collapsible sections for **User**, **Field Ops**, **Services**, and **Accounts**.
- **Collapsible Menus:** Uses DaisyUI's `menu` and `details/summary` for a clean, organized layout.
- **Global Integration:** Automatically included in `app/layout.tsx` for all internal pages.
- **Active Highlighting:** Uses `usePathname()` to automatically highlight the current active link.

## Global Integration

The sidebar is managed in `app/layout.tsx` using a visibility list. It is automatically hidden on the following pages:

- Landing Page (`/`)
- Login (`/users/login`)
- Register (`/users/register`)
- Reset Password (`/users/reset-password`)
- OTP (`/users/otp`)

## Props

The `Sidebar` component accepts the following optional prop:

- `activePath` (string): Manually override the active link highlighting. If not provided, it defaults to the current browser pathname.

## Usage Example

Since the sidebar is global, you typically don't need to add it to your individual pages. Just ensure your page content is wrapped in the appropriate layout structure if you're creating a new high-level route.

### Example: Adding a New Page

If you add a new route in `/app/accounts/dashboard/page.tsx`, the sidebar will appear automatically because it is not in the "no-sidebar" list in `layout.tsx`.

```tsx
import React from "react";

export default function AccountsDashboard() {
  return (
    <>
      <h1 className="text-4xl font-extrabold">Accounts Dashboard</h1>
      {/* Content goes here */}
    </>
  );
}
```

## Styling Notes

- **DaisyUI:** Relies on DaisyUI `menu`, `bg-base-100`, and `text-base-content` classes.
- **Custom Scrollbar:** Includes a subtle, thin scrollbar for the navigation area when content overflows.
- **Responsive:** Automatically adapts to light and dark modes based on the global theme.
