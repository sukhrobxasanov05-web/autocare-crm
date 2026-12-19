"use client";

import { useState, useEffect } from "react";
import Header from "../components/Header";
import Main from "../components/Main";
import Footer from "../components/Footer";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const STORAGE_KEY = "autocare_vehicles_v1";

const text = {
  ru: {
    mainMenu: "ГЛАВНОЕ МЕНЮ",
    dashboard: "Панель управления",
    clients: "Клиенты",
    vehicles: "Автомобили",
    services: "Услуги",
    appointments: "Записи",
    settings: "Настройки",
    subtitle: "База автомобилей, сервисная книжка и напоминания о ТО",
    allVehicles: "Все автомобили",
    addVehicle: "+ Добавить авто",
    cancel: "Отмена",
    save: "Сохранить",
    searchPlaceholder: "Поиск по госномеру, марке или владельцу...",
    brand: "Марка",
    model: "Модель",
    plateNumber: "Госномер",
    owner: "Владелец",
    mileage: "Пробег (км)",
    nextService: "Следующее ТО",
    toAlert: "Напоминание о ТО",
    actions: "Действия",
    book: "Книжка",
    delete: "Удалить",
    empty: "Автомобили не найдены",
    errorRequired: "Заполните марку, модель, госномер и владельца!",
    toOverdue: "Просрочено",
    toSoon: "Скоро ТО",
    toOk: "В норме",
    toNone: "Не задано",
    bookTitle: "Сервисная книжка автомобиля",
    close: "Закрыть",
    historyTitle: "История обслуживания по этому авто",
    noHistory: "Записей в истории пока нет",
  },
  uz: {
    mainMenu: "ASOSIY MENYU",
    dashboard: "Boshqaruv paneli",
    clients: "Mijozlar",
    vehicles: "Avtomobillar",
    services: "Xizmatlar",
    appointments: "Navbatlar",
    settings: "Sozlamalar",
    subtitle: "Avtomobillar bazasi, servis daftarchasi va TO eslatmalari",
    allVehicles: "Barcha avtomobillar",
    addVehicle: "+ Avto qo‘shish",
    cancel: "Bekor qilish",
    save: "Saqlash",
    searchPlaceholder: "Davlat raqami, marka yoki egasi bo‘yicha qidirish...",
    brand: "Marka",
    model: "Model",
    plateNumber: "Davlat raqami",
    owner: "Egasi",
    mileage: "Probeg (km)",
    nextService: "Keyingi TO",
    toAlert: "TO eslatmasi",
    actions: "Amallar",
    book: "Daftarcha",
    delete: "O‘chirish",
    empty: "Avtomobillar topilmadi",
    errorRequired: "Marka, model, davlat raqami va egasini kiriting!",
    toOverdue: "Muddati o‘tgan",
    toSoon: "Tez orada TO",
    toOk: "Joyida",
    toNone: "Belgilanmagan",
    bookTitle: "Avtomobil servis daftarchasi",
    close: "Yopish",
    historyTitle: "Ushbu avtomobil bo‘yicha ishlar tarixi",
    noHistory: "Hozircha ishlar tarixi yo‘q",
  },
  en: {
    mainMenu: "MAIN MENU",
    dashboard: "Dashboard",
    clients: "Clients",
    vehicles: "Vehicles",
    services: "Services",
    appointments: "Appointments",
    settings: "Settings",
    subtitle: "Vehicles database, service book & maintenance reminders",
    allVehicles: "All Vehicles",
    addVehicle: "+ Add Vehicle",
    cancel: "Cancel",
    save: "Save",
    searchPlaceholder: "Search by plate number, brand or owner...",
    brand: "Brand",
    model: "Model",
    plateNumber: "Plate Number",
    owner: "Owner",
    mileage: "Mileage (km)",
    nextService: "Next Service",
    toAlert: "Service Reminder",
    actions: "Actions",
    book: "Service Book",
    delete: "Delete",
    empty: "No vehicles found",
    errorRequired: "Please fill in brand, model, plate number, and owner!",
    toOverdue: "Overdue",
    toSoon: "Due Soon",
    toOk: "OK",
    toNone: "Not set",
    bookTitle: "Vehicle Service Book",
    close: "Close",
    historyTitle: "Service History for This Vehicle",
    noHistory: "No service history yet",
  },
};

const initialVehicles = [
  {
    id: 1,
    brand: "Chevrolet",
    model: "Malibu 2",
    plateNumber: "01 A 777 AA",
    owner: "Aziz Karimov",
    mileage: 48200,
    nextService: "2026-12-28",
  },
  {
    id: 2,
    brand: "BMW",
    model: "X5",
    plateNumber: "01 B 555 BB",
    owner: "Sardor Aliyev",
    mileage: 74500,
    nextService: "2026-12-05",
  },
  {
    id: 3,
    brand: "Toyota",
    model: "Camry",
    plateNumber: "10 C 123 CC",
    owner: "Bekzod Ahmedov",
    mileage: 31900,
    nextService: "2027-06-13",
  },
];

const fallbackHistory = [
  {
    id: "h1",
    vehicle: "Chevrolet Malibu (01 A 777 AA)",
    work: "Замена масла и фильтров",
    date: "2026-12-10",
    price: 65,
  },
  {
    id: "h2",
    vehicle: "BMW X5 (01 B 555 BB)",
    work: "Комплексная автомойка",
    date: "2026-12-12",
    price: 20,
  },
  {
    id: "h3",
    vehicle: "Toyota Camry (10 C 123 CC)",
    work: "Компьютерная диагностика",
    date: "2026-12-13",
    price: 35,
  },
];

function getReminderInfo(nextService, t) {
  if (!nextService || nextService === "-") {
    return { label: t.toNone, badge: "bg-gray-100 text-gray-600" };
  }
  const target = new Date(`${nextService}T00:00:00`);
  if (Number.isNaN(target.getTime())) {
    return { label: nextService, badge: "bg-gray-100 text-gray-600" };
  }
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.ceil((target - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { label: `${t.toOverdue} (${Math.abs(diffDays)} дн.)`, badge: "bg-red-100 text-red-700" };
  }
  if (diffDays <= 14) {
    return { label: `${t.toSoon} (${diffDays} дн.)`, badge: "bg-amber-100 text-amber-800" };
  }
  return { label: t.toOk, badge: "bg-emerald-100 text-emerald-700" };
}

export default function Vehicles() {
  const [lang, setLang] = useState("ru");
  const t = text[lang];

  const [vehicles, setVehicles] = useState(() => {
    if (typeof window === "undefined") return initialVehicles;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Если localStorage недоступен, используем начальный список
    }
    return initialVehicles;
  });
  const [serviceHistory, setServiceHistory] = useState(fallbackHistory);
  const [selectedCar, setSelectedCar] = useState(null);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  // Поля формы
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [plateNumber, setPlateNumber] = useState("");
  const [owner, setOwner] = useState("");
  const [mileage, setMileage] = useState("");
  const [nextService, setNextService] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(vehicles));
    } catch {
      // Игнорируем ошибку записи, если хранилище недоступно
    }
  }, [vehicles]);

  useEffect(() => {
    async function loadHistory() {
      try {
        const res = await fetch(`${API_URL}/api/services`);
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setServiceHistory(data);
        }
      } catch {
        // Оставляем fallbackHistory, если сервер недоступен
      }
    }
    loadHistory();
  }, []);

  const filteredVehicles = vehicles.filter((car) => {
    const query = search.toLowerCase();
    return (
      car.brand.toLowerCase().includes(query) ||
      car.model.toLowerCase().includes(query) ||
      car.plateNumber.toLowerCase().includes(query) ||
      car.owner.toLowerCase().includes(query)
    );
  });

  function handleAddVehicle(e) {
    e.preventDefault();

    if (!brand.trim() || !model.trim() || !plateNumber.trim() || !owner.trim()) {
      setError(t.errorRequired);
      return;
    }

    const newVehicle = {
      id: Date.now(),
      brand: brand.trim(),
      model: model.trim(),
      plateNumber: plateNumber.trim().toUpperCase(),
      owner: owner.trim(),
      mileage: mileage ? Number(mileage) : 0,
      nextService: nextService || "-",
    };

    setVehicles((prev) => [newVehicle, ...prev]);
    setBrand("");
    setModel("");
    setPlateNumber("");
    setOwner("");
    setMileage("");
    setNextService("");
    setError("");
    setShowForm(false);
  }

  function handleDelete(id) {
    setVehicles((prev) => prev.filter((car) => car.id !== id));
    if (selectedCar?.id === id) {
      setSelectedCar(null);
    }
  }

  const carRecords = selectedCar
    ? serviceHistory.filter((item) => {
        const vText = (item.vehicle || "").toLowerCase();
        const plate = selectedCar.plateNumber.toLowerCase();
        const modelName = selectedCar.model.toLowerCase();
        return vText.includes(plate) || vText.includes(modelName);
      })
    : [];

  return (
    <div className="flex min-h-screen flex-col bg-gray-100">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-950 p-6 text-white">
        <h1 className="mb-10 text-2xl font-bold">
          AutoCare<span className="text-blue-500">.</span>
        </h1>

        <p className="mb-4 text-xs text-gray-400">{t.mainMenu}</p>

        <nav className="space-y-3">
          <a href="/" className="block p-3 text-gray-300">
            {t.dashboard}
          </a>

          <a href="/clients" className="block p-3 text-gray-300">
            {t.clients}
          </a>

          <a href="/vehicles" className="block rounded-lg bg-blue-600 p-3">
            {t.vehicles}
          </a>

          <a href="/services" className="block p-3 text-gray-300">
            {t.services}
          </a>

          <a href="/appointments" className="block p-3 text-gray-300">
            {t.appointments}
          </a>

          <a href="/settings" className="block p-3 text-gray-300">
            {t.settings}
          </a>
        </nav>
      </aside>

      {/* Main Content */}
      <Main>
        <Header
          title={t.vehicles}
          subtitle={t.subtitle}
          lang={lang}
          setLang={setLang}
        />

        <section className="rounded-xl bg-white p-6 shadow-sm">
          {/* Верхняя панель */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h3 className="text-xl font-bold text-gray-900">{t.allVehicles}</h3>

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
                {showForm ? t.cancel : t.addVehicle}
              </button>
            </div>
          </div>

          {/* Форма добавления авто */}
          {showForm && (
            <form
              onSubmit={handleAddVehicle}
              className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4"
            >
              {error && (
                <p className="mb-3 text-sm font-medium text-red-600">{error}</p>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="mb-1 block text-sm text-gray-700">
                    {t.brand}
                  </label>
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="Chevrolet"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm text-gray-700">
                    {t.model}
                  </label>
                  <input
                    type="text"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="Cobalt"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm text-gray-700">
                    {t.plateNumber}
                  </label>
                  <input
                    type="text"
                    value={plateNumber}
                    onChange={(e) => setPlateNumber(e.target.value)}
                    placeholder="01 D 456 DD"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm text-gray-700">
                    {t.owner}
                  </label>
                  <input
                    type="text"
                    value={owner}
                    onChange={(e) => setOwner(e.target.value)}
                    placeholder="Jasur Toshmatov"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm text-gray-700">
                    {t.mileage}
                  </label>
                  <input
                    type="number"
                    value={mileage}
                    onChange={(e) => setMileage(e.target.value)}
                    placeholder="45000"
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
              </div>

              <button
                type="submit"
                className="mt-4 rounded-lg bg-green-600 px-5 py-2 text-sm font-medium text-white hover:bg-green-700"
              >
                {t.save}
              </button>
            </form>
          )}

          {/* Таблица автомобилей */}
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b text-sm text-gray-500">
                <tr>
                  <th className="p-3">{t.brand}</th>
                  <th className="p-3">{t.model}</th>
                  <th className="p-3">{t.plateNumber}</th>
                  <th className="p-3">{t.owner}</th>
                  <th className="p-3">{t.mileage}</th>
                  <th className="p-3">{t.nextService}</th>
                  <th className="p-3">{t.toAlert}</th>
                  <th className="p-3">{t.actions}</th>
                </tr>
              </thead>

              <tbody className="text-gray-700">
                {filteredVehicles.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="p-6 text-center text-gray-400">
                      {t.empty}
                    </td>
                  </tr>
                ) : (
                  filteredVehicles.map((car) => {
                    const reminder = getReminderInfo(car.nextService, t);
                    return (
                      <tr key={car.id} className="border-b">
                        <td className="p-3 font-medium">{car.brand}</td>
                        <td className="p-3">{car.model}</td>
                        <td className="p-3">
                          <span className="rounded bg-gray-100 px-2.5 py-1 font-mono text-sm font-semibold text-gray-800">
                            {car.plateNumber}
                          </span>
                        </td>
                        <td className="p-3">{car.owner}</td>
                        <td className="p-3 text-sm text-gray-600">
                          {car.mileage ? `${Number(car.mileage).toLocaleString("ru-RU")} км` : "-"}
                        </td>
                        <td className="p-3 text-sm font-medium text-blue-600">
                          {car.nextService || "-"}
                        </td>
                        <td className="p-3">
                          <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${reminder.badge}`}>
                            {reminder.label}
                          </span>
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => setSelectedCar(car)}
                            className="mr-3 text-sm font-medium text-blue-600 hover:underline"
                          >
                            {t.book}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(car.id)}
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

          {/* Сервисная книжка выбранного автомобиля */}
          {selectedCar && (
            <div className="mt-6 rounded-xl border border-blue-100 bg-slate-50 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                <div>
                  <h4 className="text-lg font-bold text-gray-900">
                    {t.bookTitle}: {selectedCar.brand} {selectedCar.model} ({selectedCar.plateNumber})
                  </h4>
                  <p className="text-sm text-gray-600">
                    {t.owner}: <strong>{selectedCar.owner}</strong> · {t.mileage}:{" "}
                    <strong>{Number(selectedCar.mileage || 0).toLocaleString("ru-RU")} км</strong> ·{" "}
                    {t.nextService}: <strong>{selectedCar.nextService || "-"}</strong>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedCar(null)}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
                >
                  {t.close}
                </button>
              </div>

              <h5 className="mt-4 text-sm font-semibold text-gray-800">{t.historyTitle}</h5>
              {carRecords.length === 0 ? (
                <p className="mt-2 text-sm text-gray-500">{t.noHistory}</p>
              ) : (
                <ul className="mt-2 divide-y rounded-lg border bg-white">
                  {carRecords.map((rec, idx) => (
                    <li
                      key={rec._id || rec.id || idx}
                      className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm"
                    >
                      <span className="font-medium text-gray-900">{rec.work}</span>
                      <span className="text-gray-500">{rec.date}</span>
                      <span className="font-semibold text-gray-900">${rec.price}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>

        <Footer lang={lang} />
      </Main>
    </div>
  );
}