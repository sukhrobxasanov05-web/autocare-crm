"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Header from "../components/Header";
import Main from "../components/Main";
import Footer from "../components/Footer";
import PaymentModal from "../components/PaymentModal";

const STORAGE_KEY = "autocare_appointments_v1";

const text = {
  ru: {
    mainMenu: "ГЛАВНОЕ МЕНЮ",
    dashboard: "Панель управления",
    clients: "Клиенты",
    vehicles: "Автомобили",
    services: "Услуги",
    appointments: "Записи",
    settings: "Настройки",
    subtitle: "Онлайн-запись и расписание боксов автомойки / СТО",
    allAppointments: "Список записей",
    addAppointment: "+ Новая запись",
    cancel: "Отмена",
    save: "Сохранить",
    searchPlaceholder: "Поиск по клиенту, авто или услуге...",
    client: "Клиент",
    vehicle: "Автомобиль",
    service: "Услуга",
    priceLabel: "Цена (сум)",
    dateTime: "Дата и время",
    status: "Статус",
    actions: "Действия",
    pay: "Оплатить",
    paid: "Оплачено",
    delete: "Удалить",
    confirmed: "Подтверждено",
    pending: "Ожидает",
    cancelled: "Отменено",
    empty: "Записи не найдены",
    errorRequired: "Заполните клиента, автомобиль, услугу и дату/время!",
  },
  uz: {
    mainMenu: "ASOSIY MENYU",
    dashboard: "Boshqaruv paneli",
    clients: "Mijozlar",
    vehicles: "Avtomobillar",
    services: "Xizmatlar",
    appointments: "Navbatlar",
    settings: "Sozlamalar",
    subtitle: "Avtomoyka va STO navbatlari jadvali",
    allAppointments: "Navbatlar ro‘yxati",
    addAppointment: "+ Yangi navbat",
    cancel: "Bekor qilish",
    save: "Saqlash",
    searchPlaceholder: "Mijoz, avto yoki xizmat bo‘yicha qidirish...",
    client: "Mijoz",
    vehicle: "Avtomobil",
    service: "Xizmat",
    priceLabel: "Narx (so‘m)",
    dateTime: "Sana va vaqt",
    status: "Holati",
    actions: "Amallar",
    pay: "To‘lash",
    paid: "To‘langan",
    delete: "O‘chirish",
    confirmed: "Tasdiqlandi",
    pending: "Kutilmoqda",
    cancelled: "Bekor qilindi",
    empty: "Navbatlar topilmadi",
    errorRequired: "Mijoz, avtomobil, xizmat va sana/vaqtni kiriting!",
  },
  en: {
    mainMenu: "MAIN MENU",
    dashboard: "Dashboard",
    clients: "Clients",
    vehicles: "Vehicles",
    services: "Services",
    appointments: "Appointments",
    settings: "Settings",
    subtitle: "Booking schedule for car wash & service bays",
    allAppointments: "Appointments List",
    addAppointment: "+ New Booking",
    cancel: "Cancel",
    save: "Save",
    searchPlaceholder: "Search by client, vehicle or service...",
    client: "Client",
    vehicle: "Vehicle",
    service: "Service",
    priceLabel: "Price (UZS)",
    dateTime: "Date & Time",
    status: "Status",
    actions: "Actions",
    pay: "Pay",
    paid: "Paid",
    delete: "Delete",
    confirmed: "Confirmed",
    pending: "Pending",
    cancelled: "Cancelled",
    empty: "No appointments found",
    errorRequired: "Please fill in client, vehicle, service, and date/time!",
  },
};

const initialAppointments = [
  {
    id: 1,
    client: "Aziz Karimov",
    vehicle: "Chevrolet Malibu (01 A 777 AA)",
    service: "Замена масла",
    price: 250000,
    dateTime: "2026-12-14 10:00",
    status: "Confirmed",
    isPaid: false,
  },
  {
    id: 2,
    client: "Sardor Aliyev",
    vehicle: "BMW X5 (01 B 555 BB)",
    service: "Мойка кузова + салон",
    price: 150000,
    dateTime: "2026-12-14 12:30",
    status: "Pending",
    isPaid: false,
  },
  {
    id: 3,
    client: "Bekzod Ahmedov",
    vehicle: "Toyota Camry (10 C 123 CC)",
    service: "Развал-схождение",
    price: 200000,
    dateTime: "2026-12-15 15:00",
    status: "Cancelled",
    isPaid: false,
  },
];

function getStatusColor(itemStatus) {
  if (itemStatus === "Confirmed") return "text-green-600";
  if (itemStatus === "Pending") return "text-orange-500";
  return "text-red-600";
}

export default function Appointments() {
  const [lang, setLang] = useState("ru");
  const t = text[lang];

  const [appointments, setAppointments] = useState(() => {
    if (typeof window === "undefined") return initialAppointments;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Если localStorage недоступен, используем начальный список
    }
    return initialAppointments;
  });

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  // Поля формы
  const [client, setClient] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [service, setService] = useState("");
  const [price, setPrice] = useState("150000");
  const [dateTime, setDateTime] = useState("");
  const [status, setStatus] = useState("Confirmed");
  const [error, setError] = useState("");

  // Выбранная запись для оплаты
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [payingId, setPayingId] = useState(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
    } catch {
      // Игнорируем ошибку записи
    }
  }, [appointments]);

  const filteredAppointments = appointments.filter((item) => {
    const query = search.trim().toLowerCase();
    if (!query) return true;
    return (
      item.client.toLowerCase().includes(query) ||
      item.vehicle.toLowerCase().includes(query) ||
      item.service.toLowerCase().includes(query)
    );
  });

  function handleAddAppointment(e) {
    e.preventDefault();

    if (!client.trim() || !vehicle.trim() || !service.trim() || !dateTime.trim()) {
      setError(t.errorRequired);
      return;
    }

    const parsedPrice = Number(price);
    const newItem = {
      id: Date.now(),
      client: client.trim(),
      vehicle: vehicle.trim(),
      service: service.trim(),
      price: Number.isFinite(parsedPrice) && parsedPrice >= 0 ? parsedPrice : 150000,
      dateTime: dateTime.trim().replace("T", " "),
      status,
      isPaid: false,
    };

    setAppointments((prev) => [newItem, ...prev]);
    setClient("");
    setVehicle("");
    setService("");
    setPrice("150000");
    setDateTime("");
    setStatus("Confirmed");
    setError("");
    setShowForm(false);
  }

  function handleDelete(id) {
    setAppointments((prev) => prev.filter((item) => item.id !== id));
    if (selectedAppointment?.id === id) {
      setSelectedAppointment(null);
      setPayingId(null);
    }
  }

  function handleOpenPayment(item) {
    setPayingId(item.id);
    setSelectedAppointment(item);
  }

  function handleClosePayment() {
    setSelectedAppointment(null);
    setPayingId(null);
  }

  function handlePaymentSuccess() {
    const targetId = payingId ?? selectedAppointment?.id;
    if (!targetId) return;
    setAppointments((prev) =>
      prev.map((item) =>
        item.id === targetId ? { ...item, isPaid: true, status: "Confirmed" } : item
      )
    );
  }

  function getStatusLabel(itemStatus) {
    if (itemStatus === "Confirmed") return t.confirmed;
    if (itemStatus === "Pending") return t.pending;
    return t.cancelled;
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

          <Link href="/appointments" className="block rounded-lg bg-blue-600 p-3">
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
          title={t.appointments}
          subtitle={t.subtitle}
          lang={lang}
          setLang={setLang}
        />

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h3 className="text-xl font-bold text-gray-900">
              {t.allAppointments}
            </h3>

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
                {showForm ? t.cancel : t.addAppointment}
              </button>
            </div>
          </div>

          {showForm && (
            <form
              onSubmit={handleAddAppointment}
              className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4"
            >
              {error && (
                <p className="mb-3 text-sm font-medium text-red-600">{error}</p>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
                    placeholder="Chevrolet Cobalt"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm text-gray-700">
                    {t.service}
                  </label>
                  <input
                    type="text"
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    placeholder="Автомойка"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm text-gray-700">
                    {t.priceLabel}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="150000"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm text-gray-700">
                    {t.dateTime}
                  </label>
                  <input
                    type="datetime-local"
                    value={dateTime}
                    onChange={(e) => setDateTime(e.target.value)}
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
                    <option value="Confirmed">{t.confirmed}</option>
                    <option value="Pending">{t.pending}</option>
                    <option value="Cancelled">{t.cancelled}</option>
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

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b text-sm text-gray-500">
                <tr>
                  <th className="p-3">{t.client}</th>
                  <th className="p-3">{t.vehicle}</th>
                  <th className="p-3">{t.service}</th>
                  <th className="p-3">{t.dateTime}</th>
                  <th className="p-3">{t.status}</th>
                  <th className="p-3">{t.actions}</th>
                </tr>
              </thead>

              <tbody className="text-gray-700">
                {filteredAppointments.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="p-6 text-center text-gray-400">
                      {t.empty}
                    </td>
                  </tr>
                ) : (
                  filteredAppointments.map((item) => (
                    <tr key={item.id} className="border-b">
                      <td className="p-3 font-medium">{item.client}</td>
                      <td className="p-3">{item.vehicle}</td>
                      <td className="p-3">{item.service}</td>
                      <td className="p-3 text-sm text-gray-500">
                        {item.dateTime}
                      </td>
                      <td
                        className={`p-3 font-medium ${getStatusColor(item.status)}`}
                      >
                        {getStatusLabel(item.status)}
                      </td>
                      <td className="flex items-center gap-3 p-3">
                        {item.isPaid ? (
                          <span className="rounded-md bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                            ✓ {t.paid}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenPayment(item)}
                            className="rounded-md bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                          >
                            {t.pay}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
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

      {/* Модальное окно оплаты */}
      <PaymentModal
        isOpen={Boolean(selectedAppointment)}
        onClose={handleClosePayment}
        serviceName={selectedAppointment?.service}
        carName={selectedAppointment?.vehicle}
        basePrice={selectedAppointment?.price || 150000}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  );
}