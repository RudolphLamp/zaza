"use client";

import { useRef } from "react";

interface DropdownOption {
  id: string | number;
  label: string;
  icon?: React.ReactNode; 
}

interface DropdownProps {
  options: DropdownOption[];
  placeholder?: string;
  value?: DropdownOption | null;
  onSelect?: (selected: DropdownOption) => void;
}

export default function Dropdown({ 
  options, 
  placeholder = "Select...", 
  value, 
  onSelect 
}: DropdownProps) {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  const handleSelect = (option: DropdownOption) => {
    onSelect?.(option);
    
    // If you are using the <details> tag (highly recommended for DaisyUI), 
    // this is how you close it programmatically:
    if (detailsRef.current) {
      detailsRef.current.removeAttribute("open");
    }

    // If you are using the <ul>/tabIndex method, force a blur:
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  };

  return (
    /* Using <details> is much more reliable for 'close on select' in DaisyUI */
    <details ref={detailsRef} className="dropdown w-full mb-2">
      <summary className="btn w-full flex justify-between items-center list-none">
        <div className="flex items-center gap-2">
          {/* CRITICAL: We render based DIRECTLY on the prop 'value' */}
          {value?.icon && <span>{value.icon}</span>}
          <span className={value ? "text-base-content" : "text-base-content/50"}>
            {value?.label || placeholder}
          </span>
        </div>
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="ml-2"><path d="m6 9 6 6 6-6"/></svg>
      </summary>

      <ul className="p-2 shadow menu dropdown-content z-[1] bg-base-100 rounded-box w-full border border-base-300">
        {options.map((option) => (
          <li key={option.id}>
            <button
              type="button"
              className={value?.id === option.id ? "active" : ""}
              onClick={() => handleSelect(option)}
            >
              {option.icon && <span>{option.icon}</span>}
              {option.label}
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}