import { Search, X } from "lucide-react";

const SearchBox = ({ value, onChange, placeholder = "Search", label = "Search", className = "" }) => (
  <div className={`relative ${className}`}>
    <Search
      size={16}
      aria-hidden="true"
      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
    />
    <input
      type="text"
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      maxLength={50}
      className="w-full rounded-lg border border-line bg-card py-2.5 pl-9 pr-9 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-ink-muted/70"
    />
    {value && (
      <button
        type="button"
        aria-label="Clear search"
        onClick={() => onChange("")}
        className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-ink-muted hover:text-ink"
      >
        <X size={14} aria-hidden="true" />
      </button>
    )}
  </div>
);

export default SearchBox;