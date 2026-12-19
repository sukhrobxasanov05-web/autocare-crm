"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Header from "../components/Header";
import Main from "../components/Main";
import Footer from "../components/Footer";

const STORAGE_KEY = "autocare_settings_v1";

const text = {
  ru: {
    mainMenu: "ГЛАВНОЕ МЕНЮ",
    dashboard: "Панель управления",
    clients: "Клиенты",
    vehicles: "Автомобили",
    services: "Услуги",
    appointments: "Записи",
    settings: "Настройки",
    subtitle: "Параметры сервиса, роль сотрудника и Telegram-уведомления",
    stationSettings: "Настройки сервиса",
    stationName: "Название автомойки / СТО",
    address: "Адрес",
    workingHours: "График работы",
    role: "Текущая роль",
    telegramNotify: "Отправлять напоминания о следующем ТО в Telegram",
    save: "Сохранить настройки",
    savedMsg: "Настройки сохранены!",
    errorName: "Укажите название сервиса!",
  },
  uz: {
    mainMenu: "ASOSIY MENYU",
    dashboard: "Boshqaruv paneli",
    clients: "Mijozlar",
    vehicles: "Avtomobillar",
    services: "Xizmatlar",
    appointments: "Navbatlar",
    settings: "Sozlamalar",
    subtitle: "Servis sozlamalari, xodim roli va Telegram xabarnomalari",
    stationSettings: "Servis sozlamalari",
    stationName: "Avtomoyka / STO nomi",
    address: "Manzil",
    workingHours: "Ish vaqti",
    role: "Joriy rol",
    telegramNotify: "Keyingi texnik ko‘rik haqida Telegram’ga eslatma yuborish",
    save: "Sozlamalarni saqlash",
    savedMsg: "Sozlamalar saqlandi!",
    errorName: "Servis nomini kiriting!",
  },
  en: {
    mainMenu: "MAIN MENU",
    dashboard: "Dashboard",
    clients: "Clients",
    vehicles: "Vehicles",
    services: "Services",
    appointments: "Appointments",
    settings: "Settings",
    subtitle: "Service preferences, staff role, and Telegram reminders",
    stationSettings: "Service Settings",
    stationName: "Car Wash / Service Name",
    address: "Address",
    workingHours: "Working Hours",
    role: "Current Role",
    telegramNotify: "Send next service reminders via Telegram",
    save: "Save Settings",
    savedMsg: "Settings saved!",
    errorName: "Please enter the service name!",
  },
};

const defaultSettings = {
  stationName: "AutoCare Service Center",
  address: "Ташкент, Мирабадский район",
  workingHours: "09:00 - 21:00",
  role: "Admin",
  telegramNotify: true,
};

export default function Settings() {
  const [lang, setLang] = useState("ru");
  const t = text[lang];

  const [stationName, setStationName] = useState(defaultSettings.stationName);
  const [address, setAddress] = useState(defaultSettings.address);
  const [workingHours, setWorkingHours] = useState(defaultSettings.workingHours);
  const [role, setRole] = useState(defaultSettings.role);
  const [telegramNotify, setTelegramNotify] = useState(defaultSettings.telegramNotify);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === "object") {
        if (typeof parsed.stationName === "string") setStationName(parsed.stationName);
        if (typeof parsed.address === "string") setAddress(parsed.address);
        if (typeof parsed.workingHours === "string") setWorkingHours(parsed.workingHours);
        if (typeof parsed.role === "string") setRole(parsed.role);
        if (typeof parsed.telegramNotify === "boolean") setTelegramNotify(parsed.telegramNotify);
      }
    } catch {
      // Игнорируем ошибку чтения localStorage
    }
  }, []);

  function handleSave(e) {
    e.preventDefault();

    if (!stationName.trim()) {
      setError(t.errorName);
      setMessage("");
      return;
    }

    const nextSettings = {
      stationName: stationName.trim(),
      address: address.trim(),
      workingHours: workingHours.trim(),
      role,
      telegramNotify,
    };

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSettings));
    } catch {
      // Игнорируем ошибку записи localStorage
    }

    setError("");
    setMessage(t.savedMsg);
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-100">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-950 p-6 text-white">
        <h1 className="mb-10 text-2xl font-bold">
          AutoCare<span className="text-blue-500">.</span>
        </h1>

        <p className="mb-4 text-xs text-gray-400">{t.mainMenu}</p>

        <nav className="space-y-3">
          <Link href="/" className="block p-3 text-gray-300 hover:text-white">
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

          <Link href="/settings" className="block rounded-lg bg-blue-600 p-3">
            {t.settings}
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <Main>
        <Header
          title={t.settings}
          subtitle={t.subtitle}
          lang={lang}
          setLang={setLang}
        />

        <section className="max-w-2xl rounded-xl bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-xl font-bold text-gray-900">
            {t.stationSettings}
          </h3>

          {error && (
            <p className="mb-4 text-sm font-medium text-red-600">{error}</p>
          )}

          {message && (
            <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-700">
              {message}
            </p>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm text-gray-700">
                {t.stationName}
              </label>
              <input
                type="text"
                value={stationName}
                onChange={(e) => setStationName(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-gray-700">
                {t.address}
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm text-gray-700">
                  {t.workingHours}
                </label>
                <input
                  type="text"
                  value={workingHours}
                  onChange={(e) => setWorkingHours(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm text-gray-700">
                  {t.role}
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                >
                  <option value="Admin">Admin</option>
                  <option value="Employee">Employee</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 pt-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={telegramNotify}
                onChange={(e) => setTelegramNotify(e.target.checked)}
              />
              <span>{t.telegramNotify}</span>
            </label>

            <button
              type="submit"
              className="mt-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              {t.save}
            </button>
          </form>
        </section>

        <Footer lang={lang} />
      </Main>
    </div>
  );
}