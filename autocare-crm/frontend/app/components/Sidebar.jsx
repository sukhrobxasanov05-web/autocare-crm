"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", key: "dashboard", label: { ru: "Панель управления", uz: "Boshqaruv paneli", en: "Dashboard" } },
  { href: "/clients", key: "clients", label: { ru: "Клиенты", uz: "Mijozlar", en: "Clients" } },
  { href: "/vehicles", key: "vehicles", label: { ru: "Автомобили", uz: "Avtomobillar", en: "Vehicles" } },
  { href: "/services", key: "services", label: { ru: "Услуги", uz: "Xizmatlar", en: "Services" } },
  { href: "/appointments", key: "appointments", label: { ru: "Записи", uz: "Navbatlar", en: "Appointments" } },
  { href: "/settings", key: "settings", label: { ru: "Настройки", uz: "Sozlamalar", en: "Settings" } },
];

const menuTitles = {
  ru: "ГЛАВНОЕ МЕНЮ",
  uz: "ASOSIY MENYU",
  en: "MAIN MENU",
};

export default function Sidebar({ lang = "ru" }) {
  const pathname = usePathname();
  const title = menuTitles[lang] || menuTitles.ru;

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-950 p-6 text-white">
      <h1 className="mb-10 text-2xl font-bold">
        AutoCare<span className="text-blue-500">.</span>
      </h1>

      <p className="mb-4 text-xs text-gray-400">{title}</p>

      <nav className="space-y-2">
        {navItems.map((item) => {
          const isActive =
            item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
          const textLabel = item.label[lang] || item.label.ru;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-lg p-3 text-sm transition ${
                isActive
                  ? "bg-blue-600 font-semibold text-white"
                  : "text-gray-300 hover:bg-slate-900 hover:text-white"
              }`}
            >
              {textLabel}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}