/**
 * Auth utilities for handling user sessions and role-based redirection.
 */

/**
 * Returns the appropriate dashboard route based on the highest-priority user role.
 * 
 * @param roles - An array of role names assigned to the user.
 * @returns The destination path for redirection.
 */
export function getRouteByRoles(roles: string[]): string {
  if (roles.includes("Admin")) return "/dashboard";
  if (roles.includes("Artisan")) return "/dispatch";
  if (roles.includes("Worker")) return "/fieldops";
  if (roles.includes("Resident")) return "/dashboard";
  return "/dashboard";
}
