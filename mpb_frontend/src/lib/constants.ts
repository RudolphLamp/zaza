import { createElement } from "react";
import { Zap, Droplets, Trash2, Cone, Info, AlertTriangle, AlertOctagon } from "lucide-react";

// Dropdown options with icons
export const CATEGORIES = [
  { id: 1, label: "Water", icon: createElement(Droplets, { size: 18, className: "text-blue-500" }) },
  { id: 2, label: "Electricity", icon: createElement(Zap, { size: 18, className: "text-yellow-500" }) },
  { id: 3, label: "Sanitation", icon: createElement(Trash2, { size: 18, className: "text-gray-500" }) },
  { id: 4, label: "Roads", icon: createElement(Cone, { size: 18, className: "text-orange-500" }) }
];

export const PRIORITIES = [
  { id: 1, label: "Low", icon: createElement(Info, { size: 18, className: "text-success" }) },
  { id: 2, label: "Medium", icon: createElement(AlertTriangle, { size: 18, className: "text-warning" }) },
  { id: 3, label: "High", icon: createElement(AlertOctagon, { size: 18, className: "text-error" }) }
];

// Fallback location (Cape Town)
export const FALLBACK_LOCATION: [number, number] = [-33.9249, 18.4241];

// Character set for reference number generation
export const REFERENCE_NUMBER_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
export const REFERENCE_NUMBER_LENGTH = 18;
