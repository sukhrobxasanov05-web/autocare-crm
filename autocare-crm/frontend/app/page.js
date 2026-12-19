"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Header from "./components/Header";
import Main from "./components/Main";
import Footer from "./components/Footer";

const KEYS = {
  clients: "autocare_clients_v1",
  vehicles: "autocare_vehicles_v1",
  appointments: "autocare_appointments_v1",
  services: "autocare_services_history_v1",
};

const text = {
  ru: {
    mainMenu: "ГЛАВНОЕ МЕНЮ",
    dashboard: "Панель управления",
    clients: "Клиенты",
    vehicles: "Автомобили",
    services: "Услуги",
    appointments: "Записи",
    settings: "Настройки",
    subtitle: "Сводка по автомойке, сервисному центру и записям",
    totalClients: "Клиентов в базе",
    totalVehicles: "Автомобилей",
    totalAppointments: "Записей",
    totalRevenue: "Выручка",
    quickActions: "Быстрый переход к разделам",
    openClients: "Открыть базу клиентов",
    openVehicles: "Открыть автомобили",
    openServices: "Открыть услуги и работы",
    openAppointments: "Открыть записи",
  },
  uz: {
    mainMenu: "ASOSIY MENYU",
    dashboard: "Boshqaruv paneli",
    clients: "Mijozlar",
    vehicles: "Avtomobillar",
    services: "Xizmatlar",
    appointments: "Navbatlar",
    settings: "Sozlamalar",
    subtitle: "Avtomoyka, servis markazi va navbatlar bo‘yicha qisqa ma’lumot",
    totalClients: "Mijozlar soni",
    totalVehicles: "Avtomobillar",
    totalAppointments: "Navbatlar",
    totalRevenue: "Tushum",
    quickActions: "Bo‘limlarga tezkor o‘tish",
    openClients: "Mijozlar bazasiga o‘tish",
    openVehicles: "Avtomobillarga o‘tish",
    openServices: "Xizmatlar va ishlarga o‘tish",
    openAppointments: "Navbatlarga o‘tish",
  },
  en: {
    mainMenu: "MAIN MENU",
    dashboard: "Dashboard",
    clients: "Clients",
    vehicles: "Vehicles",
    services: "Services",
    appointments: "Appointments",
    settings: "Settings",
    subtitle: "Overview of car wash, service center & bookings",
    totalClients: "Total Clients",
    totalVehicles: "Vehicles",
    totalAppointments: "Appointments",
    totalRevenue: "Revenue",
    quickActions: "Quick Navigation",
    openClients: "Open Clients",
    openVehicles: "Open Vehicles",
    openServices: "Open Services",
    openAppointments: "Open Appointments",
  },
};

function readStorageArray(key) {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function DashboardPage() {
  const [lang, setLang] = useState("ru");
  const t = text[lang];

  const [stats, setStats] = useState({
    clientsCount: 0,
    vehiclesCount: 0,
    appointmentsCount: 0,
    revenue: 0,
  });

  useEffect(() => {
    const clients = readStorageArray(KEYS.clients);
    const vehicles = readStorageArray(KEYS.vehicles);
    const appointments = readStorageArray(KEYS.appointments);
    const services = readStorageArray(KEYS.services);

    const servicesRevenue = services.reduce(
      (sum, item) => sum + (Number(item?.price) || 0),
      0
    );
    const paidAppointmentsRevenue = appointments
      .filter((item) => item?.isPaid)
      .reduce((sum, item) => sum + (Number(item?.price) || 0), 0);

    setStats({
      clientsCount: clients.length,
      vehiclesCount: vehicles.length,
      appointmentsCount: appointments.length,
      revenue: servicesRevenue + paidAppointmentsRevenue,
    });
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-gray-100">
      <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-950 p-6 text-white">
        <h1 className="mb-10 text-2xl font-bold">
          AutoCare<span className="text-blue-500">.</span>
        </h1>

        <p className="mb-4 text-xs text-gray-400">{t.mainMenu}</p>

        <nav className="space-y-3">
          <Link href="/" className="block rounded-lg bg-blue-600 p-3">
            {t.dashboard}
          </Link>
          <Link href="/clients" className="block p-3 text-gray-300 hover:text-white">
            {t.clients}
          </Link>
          <Link href="/vehicles" className="block p-3 text-gray-300 hover:text-white">
            {t.vehicles}
          </Link>
          <Link href="/services" className="block p-3 text-gray-300 hover:text-white">
            {t.services}
          </Link>
          <Link href="/appointments" className="block p-3 text-gray-300 hover:text-white">
            {t.appointments}
          </Link>
          <Link href="/settings" className="block p-3 text-gray-300 hover:text-white">
            {t.settings}
          </Link>
        </nav>
      </aside>

      <Main>
        <Header
          title={t.dashboard}
          subtitle={t.subtitle}
          lang={lang}
          setLang={setLang}
        />

        <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">{t.totalClients}</p>
            <p className="mt-2 text-2xl font-bold text-gray-900">{stats.clientsCount}</p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">{t.totalVehicles}</p>
            <p className="mt-2 text-2xl font-bold text-gray-900">{stats.vehiclesCount}</p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">{t.totalAppointments}</p>
            <p className="mt-2 text-2xl font-bold text-gray-900">{stats.appointmentsCount}</p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">{t.totalRevenue}</p>
            <p className="mt-2 text-2xl font-bold text-emerald-600">${stats.revenue}</p>
          </div>
        </section>

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-bold text-gray-900">{t.quickActions}</h3>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/clients"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              {t.openClients}
            </Link>
            <Link
              href="/vehicles"
              className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900"
            >
              {t.openVehicles}
            </Link>
            <Link
              href="/services"
              className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900"
            >
              {t.openServices}
            </Link>
            <Link
              href="/appointments"
              className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900"
            >
              {t.openAppointments}
            </Link>
          </div>
        </section>

        <Footer lang={lang} />
      </Main>
    </div>
  );
}