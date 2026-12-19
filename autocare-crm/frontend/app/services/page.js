"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Header from "../components/Header";
import Main from "../components/Main";
import Footer from "../components/Footer";
import ReceiptModal from "../components/ReceiptModal";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const STORAGE_KEY = "autocare_services_history_v1";

const text = {
  ru: {
    mainMenu: "ГЛАВНОЕ МЕНЮ",
    dashboard: "Панель управления",
    clients: "Клиенты",
    vehicles: "Автомобили",
    services: "Услуги",
    appointments: "Записи",
    settings: "Настройки",
    subtitle: "История обслуживания, мойки, техобслуживания (ТО) и напоминания",
    allServices: "История работ",
    addService: "+ Добавить работу",
    cancel: "Отмена",
    save: "Сохранить",
    searchPlaceholder: "Поиск по клиенту, авто или услуге...",
    tabAll: "Все работы",
    tabWash: "Мойка",
    tabMaintenance: "Техобслуживание / Ремонт",
    category: "Тип работы",
    catWash: "Мойка",
    catMaintenance: "ТО / Ремонт",
    presetPlaceholder: "Быстрый выбор услуги (или впиши ниже)",
    client: "Клиент",
    vehicle: "Автомобиль",
    work: "Выполненная работа",
    price: "Стоимость ($)",
    date: "Дата",
    nextService: "Следующее ТО",
    status: "Статус",
    actions: "Действия",
    receipt: "Чек",
    delete: "Удалить",
    completed: "Выполнено",
    inProgress: "В работе",
    pending: "Ожидает",
    allStatuses: "Все статусы",
    empty: "Записи об обслуживании не найдены",
    loading: "Загрузка...",
    errorRequired: "Заполните клиента, автомобиль, работу и стоимость!",
  },
  uz: {
    mainMenu: "ASOSIY MENYU",
    dashboard: "Boshqaruv paneli",
    clients: "Mijozlar",
    vehicles: "Avtomobillar",
    services: "Xizmatlar",
    appointments: "Navbatlar",
    settings: "Sozlamalar",
    subtitle: "Xizmatlar, moyka, texnik xizmat (TO) tarixi va eslatmalar",
    allServices: "Ishlar tarixi",
    addService: "+ Xizmat qo‘shish",
    cancel: "Bekor qilish",
    save: "Saqlash",
    searchPlaceholder: "Mijoz, avto yoki xizmat bo‘yicha qidirish...",
    tabAll: "Barcha ishlar",
    tabWash: "Moyka",
    tabMaintenance: "Texnik xizmat / Ta’mirlash",
    category: "Ish turi",
    catWash: "Moyka",
    catMaintenance: "TO / Ta’mirlash",
    presetPlaceholder: "Tayyor xizmatni tanlang (yoki pastga yozing)",
    client: "Mijoz",
    vehicle: "Avtomobil",
    work: "Bajarilgan ish",
    price: "Narxi ($)",
    date: "Sana",
    nextService: "Keyingi texnik ko‘rik",
    status: "Holati",
    actions: "Amallar",
    receipt: "Chek",
    delete: "O‘chirish",
    completed: "Bajarildi",
    inProgress: "Jarayonda",
    pending: "Kutilmoqda",
    allStatuses: "Barcha holatlar",
    empty: "Xizmatlar tarixi topilmadi",
    loading: "Yuklanmoqda...",
    errorRequired: "Mijoz, avtomobil, ish turi va narxini kiriting!",
  },
  en: {
    mainMenu: "MAIN MENU",
    dashboard: "Dashboard",
    clients: "Clients",
    vehicles: "Vehicles",
    services: "Services",
    appointments: "Appointments",
    settings: "Settings",
    subtitle: "Service history, wash, maintenance (TO) & reminders",
    allServices: "Service History",
    addService: "+ Add Service",
    cancel: "Cancel",
    save: "Save",
    searchPlaceholder: "Search by client, vehicle or service...",
    tabAll: "All Work",
    tabWash: "Car Wash",
    tabMaintenance: "Maintenance / Repair",
    category: "Work Type",
    catWash: "Wash",
    catMaintenance: "TO / Repair",
    presetPlaceholder: "Quick select service (or type below)",
    client: "Client",
    vehicle: "Vehicle",
    work: "Service",
    price: "Price ($)",
    date: "Date",
    nextService: "Next Service",
    status: "Status",
    actions: "Actions",
    receipt: "Receipt",
    delete: "Delete",
    completed: "Completed",
    inProgress: "In Progress",
    pending: "Pending",
    allStatuses: "All statuses",
    empty: "No service records found",
    loading: "Loading...",
    errorRequired: "Please fill in client, vehicle, service, and price!",
  },
};

const servicePresets = {
  maintenance: [
    { label: "Замена масла и фильтров", price: 65 },
    { label: "Компьютерная диагностика", price: 35 },
    { label: "Замена тормозных колодок", price: 45 },
    { label: "Развал-схождение", price: 30 },
    { label: "Ремонт ходовой части", price: 80 },
  ],
  wash: [
    { label: "Комплексная автомойка", price: 20 },
    { label: "Мойка кузова + воск", price: 15 },
    { label: "Химчистка салона", price: 55 },
  ],
};

const initialServices = [
  {
    id: "srv-1",
    client: "Aziz Karimov",
    vehicle: "Chevrolet Malibu 2 (01 A 777 AA)",
    category: "maintenance",
    work: "Замена масла и фильтров",
    price: 65,
    date: "2026-12-10",
    nextService: "2026-12-28",
    status: "Completed",
  },
  {
    id: "srv-2",
    client: "Sardor Aliyev",
    vehicle: "BMW X5 (01 B 555 BB)",
    category: "wash",
    work: "Комплексная автомойка",
    price: 20,
    date: "2026-12-12",
    nextService: "-",
    status: "Completed",
  },
  {
    id: "srv-3",
    client: "Bekzod Ahmedov",
    vehicle: "Toyota Camry (10 C 123 CC)",
    category: "maintenance",
    work: "Компьютерная диагностика",
    price: 35,
    date: "2026-12-13",
    nextService: "2027-06-13",
    status: "In Progress",
  },
];

export default function Services() {
  const [lang, setLang] = useState("ru");
  const t = text[lang];

  const [services, setServices] = useState(() => {
    if (typeof window === "undefined") return initialServices;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Если localStorage недоступен, используем начальный список
    }
    return initialServices;
  });

  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryTab, setCategoryTab] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [receiptOrder, setReceiptOrder] = useState(null);

  // Поля формы
  const [client, setClient] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [category, setCategory] = useState("maintenance");
  const [work, setWork] = useState("");
  const [price, setPrice] = useState("");
  const [nextService, setNextService] = useState("");
  const [status, setStatus] = useState("Completed");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(services));
    } catch {
      // Игнорируем ошибку записи
    }
  }, [services]);

  useEffect(() => {
    let active = true;
    async function loadServices() {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/api/services`);
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data) && data.length > 0) {
          setServices(data);
        }
      } catch {
        // Оставляем локальные данные, если сервер недоступен
      } finally {
        if (active) setLoading(false);
      }
    }
    loadServices();
    return () => {
      active = false;
    };
  }, []);

  const filteredServices = services.filter((item) => {
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      (item.client || "").toLowerCase().includes(query) ||
      (item.vehicle || "").toLowerCase().includes(query) ||
      (item.work || "").toLowerCase().includes(query);

    const matchesCategory =
      categoryTab === "ALL" || (item.category || "maintenance") === categoryTab;

    const matchesStatus =
      statusFilter === "ALL" || item.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  function handlePresetSelect(selectedWork) {
    setWork(selectedWork);
    const list = servicePresets[category] || [];
    const found = list.find((item) => item.label === selectedWork);
    if (found && !price) {
      setPrice(String(found.price));
    }
  }

  async function handleAddService(e) {
    e.preventDefault();

    if (!client.trim() || !vehicle.trim() || !work.trim() || !price) {
      setError(t.errorRequired);
      return;
    }

    const today = new Date().toISOString().split("T")[0];
    const payload = {
      client: client.trim(),
      vehicle: vehicle.trim(),
      category,
      work: work.trim(),
      price: Number(price),
      date: today,
      nextService: nextService || "-",
      status,
    };

    let createdItem = { ...payload, id: `srv-${Date.now()}` };

    try {
      const res = await fetch(`${API_URL}/api/services`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        if (data && (data._id || data.id)) {
          createdItem = data;
        }
      }
    } catch {
      // Если бэкенд недоступен, сохраняем локально в state и localStorage
    }

    setServices((prev) => [createdItem, ...prev]);
    setClient("");
    setVehicle("");
    setCategory("maintenance");
    setWork("");
    setPrice("");
    setNextService("");
    setStatus("Completed");
    setError("");
    setShowForm(false);
  }

  async function handleDelete(id) {
    try {
      await fetch(`${API_URL}/api/services/${id}`, {
        method: "DELETE",
      });
    } catch {
      // Удаляем локально даже если сервер недоступен
    }
    setServices((prev) => prev.filter((item) => (item._id || item.id) !== id));
    if ((receiptOrder?._id || receiptOrder?.id) === id) {
      setReceiptOrder(null);
    }
  }

  function getStatusColor(itemStatus) {
    if (itemStatus === "Completed") return "text-green-600";
    if (itemStatus === "In Progress") return "text-blue-600";
    return "text-orange-500";
  }

  function getStatusLabel(itemStatus) {
    if (itemStatus === "Completed") return t.completed;
    if (itemStatus === "In Progress") return t.inProgress;
    return t.pending;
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

          <Link href="/services" className="block rounded-lg bg-blue-600 p-3">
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

      {/* Main Content */}
      <Main>
        <Header
          title={t.services}
          subtitle={t.subtitle}
          lang={lang}
          setLang={setLang}
        />

        <section className="rounded-xl bg-white p-6 shadow-sm">
          {/* Вкладки Мойка / Техобслуживание */}
          <div className="mb-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategoryTab("ALL")}
              className={`rounded-lg px-4 py-2 text-sm font-medium ${
                categoryTab === "ALL"
                  ? "bg-slate-900 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {t.tabAll}
            </button>

            <button
              type="button"
              onClick={() => setCategoryTab("wash")}
              className={`rounded-lg px-4 py-2 text-sm font-medium ${
                categoryTab === "wash"
                  ? "bg-cyan-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {t.tabWash}
            </button>

            <button
              type="button"
              onClick={() => setCategoryTab("maintenance")}
              className={`rounded-lg px-4 py-2 text-sm font-medium ${
                categoryTab === "maintenance"
                  ? "bg-amber-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {t.tabMaintenance}
            </button>
          </div>

          {/* Верхняя панель: поиск, фильтр по статусу и кнопка */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h3 className="text-xl font-bold text-gray-900">{t.allServices}</h3>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
              >
                <option value="ALL">{t.allStatuses}</option>
                <option value="Completed">{t.completed}</option>
                <option value="In Progress">{t.inProgress}</option>
                <option value="Pending">{t.pending}</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  setShowForm(!showForm);
                  setError("");
                }}
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                {showForm ? t.cancel : t.addService}
              </button>
            </div>
          </div>

          {/* Форма добавления работы */}
          {showForm && (
            <form
              onSubmit={handleAddService}
              className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4"
            >
              {error && (
                <p className="mb-3 text-sm font-medium text-red-600">{error}</p>
              )}

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="mb-1 block text-sm text-gray-700">
                    {t.client}
                  </label>
                  <input
                    type="text"
                    value={client}
                    onChange={(e) => setClient(e.target.value)}
                    placeholder="Aziz Karimov"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm text-gray-700">
                    {t.vehicle}
                  </label>
                  <input
                    type="text"
                    value={vehicle}
                    onChange={(e) => setVehicle(e.target.value)}
                    placeholder="Chevrolet Malibu"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm text-gray-700">
                    {t.category}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value);
                      setWork("");
                    }}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                  >
                    <option value="maintenance">{t.catMaintenance}</option>
                    <option value="wash">{t.catWash}</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm text-gray-700">
                    {t.work}
                  </label>
                  <select
                    value={
                      (servicePresets[category] || []).some((p) => p.label === work)
                        ? work
                        : ""
                    }
                    onChange={(e) => handlePresetSelect(e.target.value)}
                    className="mb-2 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                  >
                    <option value="">{t.presetPlaceholder}</option>
                    {(servicePresets[category] || []).map((preset) => (
                      <option key={preset.label} value={preset.label}>
                        {preset.label} (${preset.price})
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={work}
                    onChange={(e) => setWork(e.target.value)}
                    placeholder="Замена масла и фильтров"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm text-gray-700">
                    {t.price}
                  </label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="50"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm text-gray-700">
                    {t.nextService}
                  </label>
                  <input
                    type="date"
                    value={nextService}
                    onChange={(e) => setNextService(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm text-gray-700">
                    {t.status}
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                  >
                    <option value="Completed">{t.completed}</option>
                    <option value="In Progress">{t.inProgress}</option>
                    <option value="Pending">{t.pending}</option>
                  </select>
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

          {/* Таблица истории работ */}
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b text-sm text-gray-500">
                <tr>
                  <th className="p-3">{t.client}</th>
                  <th className="p-3">{t.vehicle}</th>
                  <th className="p-3">{t.work}</th>
                  <th className="p-3">{t.price}</th>
                  <th className="p-3">{t.date}</th>
                  <th className="p-3">{t.nextService}</th>
                  <th className="p-3">{t.status}</th>
                  <th className="p-3">{t.actions}</th>
                </tr>
              </thead>

              <tbody className="text-gray-700">
                {loading && services.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="p-6 text-center text-gray-400">
                      {t.loading}
                    </td>
                  </tr>
                ) : filteredServices.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="p-6 text-center text-gray-400">
                      {t.empty}
                    </td>
                  </tr>
                ) : (
                  filteredServices.map((item) => {
                    const id = item._id || item.id;
                    const isWash = item.category === "wash";
                    return (
                      <tr key={id} className="border-b">
                        <td className="p-3 font-medium">{item.client}</td>
                        <td className="p-3">{item.vehicle}</td>
                        <td className="p-3">
                          <span
                            className={`mr-2 inline-block rounded px-2 py-0.5 text-xs font-semibold ${
                              isWash
                                ? "bg-cyan-100 text-cyan-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {isWash ? t.catWash : t.catMaintenance}
                          </span>
                          <span>{item.work}</span>
                        </td>
                        <td className="p-3 font-semibold">${item.price}</td>
                        <td className="p-3 text-sm text-gray-500">{item.date}</td>
                        <td className="p-3 text-sm font-medium text-blue-600">
                          {item.nextService}
                        </td>
                        <td className={`p-3 font-medium ${getStatusColor(item.status)}`}>
                          {getStatusLabel(item.status)}
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => setReceiptOrder(item)}
                            className="mr-3 text-sm font-medium text-blue-600 hover:underline"
                          >
                            {t.receipt}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(id)}
                            className="text-sm text-red-600 hover:underline"
                          >
                            {t.delete}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        <Footer lang={lang} />
      </Main>

      <ReceiptModal order={receiptOrder} onClose={() => setReceiptOrder(null)} />
    </div>
  );
}