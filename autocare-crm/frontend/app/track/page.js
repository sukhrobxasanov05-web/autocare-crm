"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Header from "../../components/Header";
import Main from "../../components/Main";
import Footer from "../../components/Footer";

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
    title: "Статус заказа",
    subtitle: "Отслеживание выполнения мойки или техобслуживания по ID",
    backToServices: "Назад к истории работ",
    copyLink: "Скопировать ссылку",
    copied: "✓ Ссылка скопирована",
    orderId: "ID заказа",
    client: "Клиент",
    vehicle: "Автомобиль",
    category: "Тип работы",
    catWash: "Мойка",
    catMaintenance: "ТО / Ремонт",
    work: "Выполненная работа",
    price: "Стоимость",
    date: "Дата",
    nextService: "Следующее ТО",
    loading: "Загрузка данных заказа...",
    notFound: "Заказ с таким ID не найден",
    steps: [
      { key: "received", title: "Принято", desc: "Автомобиль оформлен и закреплён за боксом" },
      { key: "in_progress", title: "В работе", desc: "Мастер выполняет мойку, ТО или ремонт" },
      { key: "ready", title: "Готово", desc: "Автомобиль готов к выдаче клиенту" },
    ],
  },
  uz: {
    mainMenu: "ASOSIY MENYU",
    dashboard: "Boshqaruv paneli",
    clients: "Mijozlar",
    vehicles: "Avtomobillar",
    services: "Xizmatlar",
    appointments: "Navbatlar",
    settings: "Sozlamalar",
    title: "Buyurtma holati",
    subtitle: "Moyka yoki texnik xizmat bajarilishini ID bo‘yicha tekshirish",
    backToServices: "Ishlar tarixiga qaytish",
    copyLink: "Havolani nusxalash",
    copied: "✓ Havola nusxalandi",
    orderId: "Buyurtma ID",
    client: "Mijoz",
    vehicle: "Avtomobil",
    category: "Ish turi",
    catWash: "Moyka",
    catMaintenance: "TO / Ta’mir",
    work: "Bajarilgan ish",
    price: "Narxi",
    date: "Sana",
    nextService: "Keyingi texnik ko‘rik",
    loading: "Buyurtma ma’lumotlari yuklanmoqda...",
    notFound: "Bunday ID bilan buyurtma topilmadi",
    steps: [
      { key: "received", title: "Qabul qilindi", desc: "Avtomobil rasmiylashtirildi va boksga biriktirildi" },
      { key: "in_progress", title: "Jarayonda", desc: "Usta moyka, TO yoki ta’mir ishlarini bajarmoqda" },
      { key: "ready", title: "Tayyor", desc: "Avtomobil mijozga topshirishga tayyor" },
    ],
  },
  en: {
    mainMenu: "MAIN MENU",
    dashboard: "Dashboard",
    clients: "Clients",
    vehicles: "Vehicles",
    services: "Services",
    appointments: "Appointments",
    settings: "Settings",
    title: "Order Status",
    subtitle: "Track car wash or maintenance progress by order ID",
    backToServices: "Back to Service History",
    copyLink: "Copy Link",
    copied: "✓ Link Copied",
    orderId: "Order ID",
    client: "Client",
    vehicle: "Vehicle",
    category: "Work Type",
    catWash: "Wash",
    catMaintenance: "TO / Repair",
    work: "Service",
    price: "Price",
    date: "Date",
    nextService: "Next Service",
    loading: "Loading order details...",
    notFound: "Order with this ID was not found",
    steps: [
      { key: "received", title: "Received", desc: "Vehicle checked in and assigned to a bay" },
      { key: "in_progress", title: "In Progress", desc: "Technician is performing wash, maintenance, or repair" },
      { key: "ready", title: "Ready", desc: "Vehicle is ready for pickup" },
    ],
  },
};

function statusToStepIndex(status) {
  if (status === "Completed") return 2;
  if (status === "In Progress") return 1;
  return 0;
}

function findInLocalStorage(id) {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return null;
    return list.find((item) => String(item._id || item.id) === String(id)) || null;
  } catch {
    return null;
  }
}

export default function TrackOrderPage() {
  const params = useParams();
  const orderId = params?.id ? String(params.id) : "";

  const [lang, setLang] = useState("ru");
  const t = text[lang];

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(1);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      return;
    }

    let active = true;

    async function loadOrder() {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/api/services`);
        if (res.ok) {
          const data = await res.json();
          if (active && Array.isArray(data)) {
            const matched = data.find(
              (item) => String(item._id || item.id) === orderId
            );
            if (matched) {
              setOrder(matched);
              setCurrentStep(statusToStepIndex(matched.status));
              setLoading(false);
              return;
            }
          }
        }
      } catch {
        // Если сервер недоступен, ищем в localStorage
      }

      if (active) {
        const localMatch = findInLocalStorage(orderId);
        setOrder(localMatch);
        if (localMatch) {
          setCurrentStep(statusToStepIndex(localMatch.status));
        }
        setLoading(false);
      }
    }

    loadOrder();
    return () => {
      active = false;
    };
  }, [orderId]);

  function handleCopyLink() {
    if (typeof window !== "undefined" && navigator?.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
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

      <Main>
        <Header
          title={t.title}
          subtitle={t.subtitle}
          lang={lang}
          setLang={setLang}
        />

        <section className="max-w-2xl rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b pb-4">
            <span className="text-xs font-medium text-gray-500">
              {t.orderId}: <strong className="text-gray-800">{orderId || "-"}</strong>
            </span>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleCopyLink}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                {copied ? t.copied : t.copyLink}
              </button>

              <Link
                href="/services"
                className="text-sm font-medium text-blue-600 hover:underline"
              >
                {t.backToServices}
              </Link>
            </div>
          </div>

          {loading ? (
            <p className="py-8 text-center text-gray-400">{t.loading}</p>
          ) : !order ? (
            <p className="py-8 text-center text-gray-500">{t.notFound}</p>
          ) : (
            <div className="space-y-6">
              <div className="rounded-xl bg-slate-50 p-4 text-sm text-gray-700">
                <div className="flex flex-wrap justify-between gap-2">
                  <span>
                    {t.client}: <strong className="text-gray-900">{order.client}</strong>
                  </span>
                  <span>
                    {t.vehicle}: <strong className="text-gray-900">{order.vehicle}</strong>
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap justify-between gap-2">
                  <span>
                    {t.work}: <strong className="text-gray-900">{order.work}</strong>
                  </span>
                  <span>
                    {t.category}:{" "}
                    <strong className="text-gray-900">
                      {order.category === "wash" ? t.catWash : t.catMaintenance}
                    </strong>
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-gray-500">
                  <span>
                    {t.price}: <strong className="text-gray-800">${order.price}</strong>
                  </span>
                  <span>
                    {t.date}: <strong className="text-gray-800">{order.date || "-"}</strong>
                  </span>
                  <span>
                    {t.nextService}:{" "}
                    <strong className="text-blue-600">{order.nextService || "-"}</strong>
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {t.steps.map((step, index) => {
                  const done = index <= currentStep;
                  const active = index === currentStep;
                  return (
                    <div
                      key={step.key}
                      className={`flex items-start gap-4 rounded-xl border p-4 transition ${
                        active
                          ? "border-blue-500 bg-blue-50/60"
                          : done
                          ? "border-emerald-200 bg-emerald-50/40"
                          : "border-gray-200 bg-white"
                      }`}
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                          done
                            ? "bg-emerald-600 text-white"
                            : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{step.title}</p>
                        <p className="text-sm text-gray-600">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-2 border-t pt-4">
                {t.steps.map((step, index) => (
                  <button
                    key={step.key}
                    type="button"
                    onClick={() => setCurrentStep(index)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-semibold ${
                      currentStep === index
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {step.title}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        <Footer lang={lang} />
      </Main>
    </div>
  );
}