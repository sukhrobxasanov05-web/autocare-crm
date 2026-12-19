"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Header from "../components/Header";
import Main from "../components/Main";
import Footer from "../components/Footer";

const STORAGE_KEY = "autocare_clients_v1";

const text = {
  ru: {
    mainMenu: "ГЛАВНОЕ МЕНЮ",
    dashboard: "Панель управления",
    clients: "Клиенты",
    vehicles: "Автомобили",
    services: "Услуги",
    appointments: "Записи",
    settings: "Настройки",
    subtitle: "Управление базой клиентов автомойки и СТО",
    allClients: "Все клиенты",
    addClient: "+ Добавить клиента",
    cancel: "Отмена",
    save: "Сохранить",
    searchPlaceholder: "Поиск по имени, телефону, Telegram или авто...",
    name: "Имя клиента",
    phone: "Телефон",
    telegram: "Telegram (необязательно)",
    vehicle: "Автомобиль",
    visits: "Визитов",
    actions: "Действия",
    delete: "Удалить",
    empty: "Клиенты не найдены",
    errorRequired: "Заполните имя и номер телефона!",
  },
  uz: {
    mainMenu: "ASOSIY MENYU",
    dashboard: "Boshqaruv paneli",
    clients: "Mijozlar",
    vehicles: "Avtomobillar",
    services: "Xizmatlar",
    appointments: "Navbatlar",
    settings: "Sozlamalar",
    subtitle: "Avtomoyka va STO mijozlar bazasini boshqarish",
    allClients: "Barcha mijozlar",
    addClient: "+ Mijoz qo‘shish",
    cancel: "Bekor qilish",
    save: "Saqlash",
    searchPlaceholder: "Ism, telefon, Telegram yoki avto bo‘yicha qidirish...",
    name: "Mijoz ismi",
    phone: "Telefon raqami",
    telegram: "Telegram (ixtiyoriy)",
    vehicle: "Avtomobil",
    visits: "Tashriflar",
    actions: "Amallar",
    delete: "O‘chirish",
    empty: "Mijozlar topilmadi",
    errorRequired: "Ism va telefon raqamini kiriting!",
  },
  en: {
    mainMenu: "MAIN MENU",
    dashboard: "Dashboard",
    clients: "Clients",
    vehicles: "Vehicles",
    services: "Services",
    appointments: "Appointments",
    settings: "Settings",
    subtitle: "Manage your car wash & service customers",
    allClients: "All Clients",
    addClient: "+ Add Client",
    cancel: "Cancel",
    save: "Save",
    searchPlaceholder: "Search by name, phone, Telegram or car...",
    name: "Name",
    phone: "Phone",
    telegram: "Telegram (optional)",
    vehicle: "Vehicle",
    visits: "Visits",
    actions: "Actions",
    delete: "Delete",
    empty: "No clients found",
    errorRequired: "Please enter name and phone number!",
  },
};

const initialClients = [
  {
    id: 1,
    name: "Aziz Karimov",
    phone: "+998 90 123 45 67",
    telegram: "@aziz_k",
    vehicle: "Chevrolet Malibu 2 (01 A 777 AA)",
    visits: 6,
  },
  {
    id: 2,
    name: "Sardor Aliyev",
    phone: "+998 93 555 44 33",
    telegram: "@sardor_a",
    vehicle: "BMW X5 (01 B 555 BB)",
    visits: 4,
  },
  {
    id: 3,
    name: "Bekzod Ahmedov",
    phone: "+998 97 777 88 99",
    telegram: "-",
    vehicle: "Toyota Camry (10 C 123 CC)",
    visits: 3,
  },
];

export default function Clients() {
  const [lang, setLang] = useState("ru");
  const t = text[lang];

  const [clients, setClients] = useState(() => {
    if (typeof window === "undefined") return initialClients;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Если localStorage недоступен, используем начальный список
    }
    return initialClients;
  });

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [telegram, setTelegram] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [visits, setVisits] = useState("1");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clients));
    } catch {
      // Игнорируем ошибку записи
    }
  }, [clients]);

  const filteredClients = clients.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      (c.telegram || "").toLowerCase().includes(q) ||
      (c.vehicle || "").toLowerCase().includes(q)
    );
  });

  function handleAddClient(e) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError(t.errorRequired);
      return;
    }

    const parsedVisits = Number(visits);
    const newClient = {
      id: Date.now(),
      name: name.trim(),
      phone: phone.trim(),
      telegram: telegram.trim() || "-",
      vehicle: vehicle.trim() || "-",
      visits: Number.isFinite(parsedVisits) && parsedVisits >= 0 ? parsedVisits : 1,
    };

    setClients((prev) => [newClient, ...prev]);
    setName("");
    setPhone("");
    setTelegram("");
    setVehicle("");
    setVisits("1");
    setError("");
    setShowForm(false);
  }

  function handleDelete(id) {
    setClients((prev) => prev.filter((c) => c.id !== id));
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-100">
      <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-950 p-6 text-white">
        <h1 className="mb-10 text-2xl font-bold">
          AutoCare<span className="text-blue-500">.</span>
        </h1>

        <p className="mb-4 text-xs text-gray-400">{t.mainMenu}</p>

        <nav className="space-y-3">
          <Link href="/" className="block p-3 text-gray-300 hover:text-white">
            {t.dashboard}
          </Link>
          <Link href="/clients" className="block rounded-lg bg-blue-600 p-3">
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
          title={t.clients}
          subtitle={t.subtitle}
          lang={lang}
          setLang={setLang}
        />

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h3 className="text-xl font-bold text-gray-900">{t.allClients}</h3>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
              />

              <button
                type="button"
                onClick={() => {
                  setShowForm(!showForm);
                  setError("");
                }}
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                {showForm ? t.cancel : t.addClient}
              </button>
            </div>
          </div>

          {showForm && (
            <form
              onSubmit={handleAddClient}
              className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4"
            >
              {error && (
                <p className="mb-3 text-sm font-medium text-red-600">{error}</p>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div>
                  <label className="mb-1 block text-sm text-gray-700">{t.name}</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jasur Toshmatov"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm text-gray-700">{t.phone}</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+998 90 987 65 43"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm text-gray-700">{t.telegram}</label>
                  <input
                    type="text"
                    value={telegram}
                    onChange={(e) => setTelegram(e.target.value)}
                    placeholder="@username"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm text-gray-700">{t.vehicle}</label>
                  <input
                    type="text"
                    value={vehicle}
                    onChange={(e) => setVehicle(e.target.value)}
                    placeholder="Chevrolet Cobalt (01 D 456 DD)"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm text-gray-700">{t.visits}</label>
                  <input
                    type="number"
                    min="0"
                    value={visits}
                    onChange={(e) => setVisits(e.target.value)}
                    placeholder="1"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="mt-4 rounded-lg bg-green-600 px-5 py-2 text-sm font-medium text-white hover:bg-green-700"
              >
                {t.save}
              </button>
            </form>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b text-sm text-gray-500">
                <tr>
                  <th className="p-3">{t.name}</th>
                  <th className="p-3">{t.phone}</th>
                  <th className="p-3">Telegram</th>
                  <th className="p-3">{t.vehicle}</th>
                  <th className="p-3">{t.visits}</th>
                  <th className="p-3">{t.actions}</th>
                </tr>
              </thead>

              <tbody className="text-gray-700">
                {filteredClients.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="p-6 text-center text-gray-400">
                      {t.empty}
                    </td>
                  </tr>
                ) : (
                  filteredClients.map((c) => (
                    <tr key={c.id} className="border-b">
                      <td className="p-3 font-medium">{c.name}</td>
                      <td className="p-3 text-sm">{c.phone}</td>
                      <td className="p-3 text-sm text-blue-600">{c.telegram || "-"}</td>
                      <td className="p-3 text-sm">{c.vehicle || "-"}</td>
                      <td className="p-3 text-sm font-semibold">{c.visits ?? 0}</td>
                      <td className="p-3">
                        <button
                          type="button"
                          onClick={() => handleDelete(c.id)}
                          className="text-sm text-red-600 hover:underline"
                        >
                          {t.delete}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <Footer lang={lang} />
      </Main>
    </div>
  );
}