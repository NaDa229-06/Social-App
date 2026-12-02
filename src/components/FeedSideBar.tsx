import { FiBookmark, FiFileText, FiGlobe, FiZap } from "react-icons/fi";

export type FeedTab = "feed" | "mine" | "community" | "saved";

const items = [
  { key: "feed", label: "Feed", icon: FiFileText },
  { key: "mine", label: "My Posts", icon: FiZap },
  { key: "community", label: "Community", icon: FiGlobe },
  { key: "saved", label: "Saved", icon: FiBookmark },
] as const;

interface FeedSidebarProps {
  active: FeedTab;
  onChange: (tab: FeedTab) => void;
  /** Compact horizontal tab bar used on small / medium screens */
  horizontal?: boolean;
}

export default function FeedSidebar({ active, onChange, horizontal = false }: FeedSidebarProps) {
  return (
    <nav
      className={
        horizontal
          ? "no-scrollbar flex gap-1 overflow-x-auto rounded-2xl bg-white p-1.5 shadow-md"
          : "flex flex-col gap-1 rounded-2xl bg-white p-3 shadow-md"
      }
    >
      {items.map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          type="button"
          onClick={() => onChange(key)}
          className={`flex items-center rounded-xl font-semibold whitespace-nowrap transition-colors ${
            horizontal
              ? "flex-1 justify-center gap-2 px-3 py-2 text-sm"
              : "gap-3 px-4 py-3 text-left"
          } ${
            active === key
              ? "bg-blue-50 text-blue-600"
              : "text-gray-700 hover:bg-gray-100"
          }`}
        >
          <Icon size={horizontal ? 16 : 20} className="shrink-0" />
          {label}
        </button>
      ))}
    </nav>
  );
}
