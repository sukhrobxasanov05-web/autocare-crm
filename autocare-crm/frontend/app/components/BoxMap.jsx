"use client";

import { useState } from "react";

const initialBoxes = [
  { id: 1, name: "Бокс 1", type: "Мойка", status: "busy", car: "BMW X5 (01 B 555 BB)", time: "осталось ~15 мин" },
  { id: 2, name: "Бокс 2", type: "Детейлинг", status: "free", car: "", time: "Готов к приёму" },
  { id: 3, name: "Бокс 3", type: "ТО / Подъёмник", status: "busy", car: "Chevrolet Malibu (01 A 777 AA)", time: "осталось ~40 мин" },
  { id: 4, name: "Бокс 4", type: "Диагностика", status: "soon", car: "Toyota Camry (10 C 123 CC)", time: "Заезд через 10 мин" },
];

const statusStyles = {
  free: { label: "Свободен", bg: "bg-emerald-50 border-emerald-200", dot: "bg-emerald-500", text: "text-emerald-700" },
  busy: { label: "В работе", bg: "bg-blue-50 border-blue-200", dot: "bg-blue-500", text: "text-blue-700" },
  soon: { label: "Ожидает", bg: "bg-amber-50 border-amber-200", dot: "bg-amber-500", text: "text-amber-700" },
};

export default function BoxMap() {
  const [boxes, setBoxes] = useState(initialBoxes);

  function cycleStatus(id) {
    const order = ["free", "busy", "soon"];
    setBoxes((prev) =>
      prev.map((box) => {
        if (box.id !== id) return box;
        const nextStatus = order[(order.indexOf(box.status) + 1) % order.length];
        return {
          ...box,
          status: nextStatus,
          car: nextStatus === "free" ? "" : box.car || "Новая запись",
          time: nextStatus === "free" ? "Готов к приёму" : nextStatus === "busy" ? "В процессе" : "Скоро заезд",
        };
      })
    );
  }

  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold text-gray-900">Карта боксов (сейчас)</h3>
        <span className="text-xs text-gray-500">Нажми на бокс, чтобы сменить статус</span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {boxes.map((box) => {
          const style = statusStyles[box.status];
          return (
            <button
              key={box.id}
              type="button"
              onClick={() => cycleStatus(box.id)}
              className={`rounded-xl border p-4 text-left transition hover:shadow-md ${style.bg}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900">{box.name}</span>
                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${style.text}`}>
                  <span className={`h-2 w-2 rounded-full ${style.dot}`} />
                  {style.label}
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-gray-500">{box.type}</p>
              <p className="mt-3 text-sm font-semibold text-gray-800">
                {box.car || "—"}
              </p>
              <p className="mt-0.5 text-xs text-gray-500">{box.time}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}