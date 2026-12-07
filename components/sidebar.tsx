import Link from "next/link";

const navigation = [
  { name: "Overview", href: "/", icon: "⌂" },
  { name: "Contacts", href: "/contacts", icon: "◎" },
  { name: "Segments", href: "/segments", icon: "▤" },
  { name: "Data Quality", href: "/data-quality", icon: "▥" },
];

export default function Sidebar() {
  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col border-r border-[#E5DCD0] bg-[#F1EBE2] p-6 text-[#3C3028]">
      <div className="mb-12 mt-4 text-center">
        <h1 className="font-serif text-4xl tracking-[0.3em]">
          TORIA
        </h1>
        <p className="mt-3 text-[10px] tracking-[0.2em] text-[#89735E]">
          CUSTOMER MANAGEMENT
        </p>
      </div>

      <p className="mb-4 text-[10px] font-semibold tracking-widest text-[#89735E]">
        WORKSPACE
      </p>

      <nav className="space-y-3">
        {navigation.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className="flex items-center gap-4 rounded-lg px-4 py-3 text-sm transition-colors hover:bg-[#D8C9B6]"
          >
            <span className="text-xl">{item.icon}</span>
            <span>{item.name}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-auto border-t border-[#D8C9B6] pt-6">
        <p className="font-serif text-lg">TORIA CRM</p>
        <p className="mt-2 text-xs text-[#89735E]">
          Single source of truth
        </p>
        <p className="mt-4 text-[10px] text-[#89735E]">
          Academic project · 2026
        </p>
      </div>
    </aside>
  );
}
