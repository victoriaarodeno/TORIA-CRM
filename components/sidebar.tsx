import Link from "next/link";

const navigation = [
  { name: "Overview", href: "/", icon: "⌂" },
  { name: "Contacts", href: "/contacts", icon: "◎" },
  { name: "Segments", href: "/segments", icon: "▤" },
  { name: "Data Quality", href: "/data-quality", icon: "▥" },
];

export default function Sidebar() {
  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-[#E5DCD0] bg-[#F1EBE2] p-4 text-[#3C3028] lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r lg:p-6">

      <div className="mb-5 mt-2 text-center lg:mb-12 lg:mt-4">
        <h1 className="font-serif text-3xl tracking-[0.3em] lg:text-4xl">
          TORIA
        </h1>

        <p className="mt-2 text-[10px] tracking-[0.2em] text-[#89735E] lg:mt-3">
          CUSTOMER MANAGEMENT
        </p>
      </div>

      <p className="mb-4 hidden text-[10px] font-semibold tracking-widest text-[#89735E] lg:block">
        WORKSPACE
      </p>

      <nav className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex lg:flex-col lg:gap-3">
        {navigation.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className="flex min-w-0 items-center justify-center gap-2 rounded-lg bg-white/40 px-2 py-3 text-xs transition-colors hover:bg-[#D8C9B6] sm:text-sm lg:justify-start lg:gap-4 lg:bg-transparent lg:px-4"
          >
            <span className="text-xl">
              {item.icon}
            </span>

            <span>{item.name}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-auto hidden border-t border-[#D8C9B6] pt-6 lg:block">
        <p className="font-serif text-lg">
          TORIA CRM
        </p>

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
