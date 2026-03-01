// Dropdown options with icons
export const CATEGORIES = [
  { id: 1, label: "Water", icon: "💧" },
  { id: 2, label: "Electricity", icon: "⚡" },
  { id: 3, label: "Sanitation", icon: "🚿" },
  { id: 4, label: "Roads", icon: "🛣️" }
];

export const PRIORITIES = [
  { id: 1, label: "Low", icon: "🟢" },
  { id: 2, label: "Medium", icon: "🟡" },
  { id: 3, label: "High", icon: "🔴" }
];

// Fallback location (Cape Town)
export const FALLBACK_LOCATION: [number, number] = [-33.9249, 18.4241];

// Character set for reference number generation
export const REFERENCE_NUMBER_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
export const REFERENCE_NUMBER_LENGTH = 18;
