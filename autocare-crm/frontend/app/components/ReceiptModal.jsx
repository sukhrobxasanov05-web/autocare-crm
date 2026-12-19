"use client";

export default function ReceiptModal({ order, onClose }) {
  if (!order) return null;

  const receiptLines = [
    "🧾 AutoCare CRM — Квитанция",
    `Заказ: #${order.id || "NEW"}`,
    `Клиент: ${order.client || "Клиент"}`,
    `Авто: ${order.vehicle || "Автомобиль"}`,
    `Услуга: ${order.work || "Обслуживание"}`,
    `Сумма: $${order.price ?? 0}`,
    `Дата: ${order.date || new Date().toISOString().split("T")[0]}`,
    `Следующее ТО: ${order.nextService || "-"}`,
  ];

  const telegramText = encodeURIComponent(receiptLines.join("\n"));
  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(
    typeof window !== "undefined" ? window.location.origin : ""
  )}&text=${telegramText}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:static print:bg-white print:p-0">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl print:max-w-none print:rounded-none print:shadow-none">
        <div className="flex items-start justify-between border-b pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              AutoCare CRM
            </p>
            <h3 className="text-xl font-bold text-gray-900">Чек об обслуживании</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2.5 py-1 text-sm text-gray-500 hover:bg-gray-100 print:hidden"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 space-y-2.5 text-sm text-gray-700">
          <div className="flex justify-between">
            <span className="text-gray-500">Номер заказа:</span>
            <span className="font-semibold text-gray-900">#{order.id || "101"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Клиент:</span>
            <span className="font-medium text-gray-900">{order.client}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Автомобиль:</span>
            <span className="font-medium text-gray-900">{order.vehicle}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Услуга / работа:</span>
            <span className="font-medium text-gray-900">{order.work}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Дата:</span>
            <span>{order.date}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Следующее ТО:</span>
            <span className="font-medium text-blue-600">{order.nextService || "-"}</span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t pt-3 text-base font-bold text-gray-900">
            <span>Итого к оплате:</span>
            <span>${order.price ?? 0}</span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2.5 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
          >
            🖨 Печать чека
          </button>
          <a
            href={telegramHref}
            target="_blank"
            rel="noreferrer"
            className="flex-1 rounded-lg bg-sky-500 px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-sky-600"
          >
            ✈ В Telegram
          </a>
        </div>
      </div>
    </div>
  );
}