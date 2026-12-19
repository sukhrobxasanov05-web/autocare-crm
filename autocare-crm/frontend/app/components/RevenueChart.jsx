"use client";

import { useState, useMemo } from "react";

const emptyWeeklyData = [
  { day: "Пн", wash: 0, maintenance: 0 },
  { day: "Вт", wash: 0, maintenance: 0 },
  { day: "Ср", wash: 0, maintenance: 0 },
  { day: "Чт", wash: 0, maintenance: 0 },
  { day: "Пт", wash: 0, maintenance: 0 },
  { day: "Сб", wash: 0, maintenance: 0 },
  { day: "Вс", wash: 0, maintenance: 0 },
];

export default function RevenueChart({
  services = [],
  washTotal: defaultWashTotal = 0,
  maintenanceTotal: defaultMaintenanceTotal = 0,
}) {
  const [mode, setMode] = useState("all"); // "all" | "wash" | "maintenance"

  const { washTotal, maintenanceTotal, weeklyData } = useMemo(() => {
    if (!Array.isArray(services) || services.length === 0) {
      return {
        washTotal: defaultWashTotal,
        maintenanceTotal: defaultMaintenanceTotal,
        weeklyData: emptyWeeklyData,
      };
    }

    let washSum = 0;
    let maintSum = 0;
    const dayMap = {
      0: { day: "Вс", wash: 0, maintenance: 0 },
      1: { day: "Пн", wash: 0, maintenance: 0 },
      2: { day: "Вт", wash: 0, maintenance: 0 },
      3: { day: "Ср", wash: 0, maintenance: 0 },
      4: { day: "Чт", wash: 0, maintenance: 0 },
      5: { day: "Пт", wash: 0, maintenance: 0 },
      6: { day: "Сб", wash: 0, maintenance: 0 },
    };

    for (const item of services) {
      const price = Number(item.price) || 0;
      const isWash = item.category === "wash";

      if (isWash) {
        washSum += price;
      } else {
        maintSum += price;
      }

      if (item.date) {
        const parsed = new Date(`${item.date}T00:00:00`);
        if (!Number.isNaN(parsed.getTime())) {
          const idx = parsed.getDay();
          if (isWash) {
            dayMap[idx].wash += price;
          } else {
            dayMap[idx].maintenance += price;
          }
        }
      }
    }

    return {
      washTotal: washSum,
      maintenanceTotal: maintSum,
      weeklyData: [1, 2, 3, 4, 5, 6, 0].map((idx) => dayMap[idx]),
    };
  }, [services, defaultWashTotal, defaultMaintenanceTotal]);

  const combinedTotal = Math.max(washTotal + maintenanceTotal, 1);
  const washShare = Math.round((washTotal / combinedTotal) * 100);
  const maintenanceShare = 100 - washShare;

  const maxBarValue = Math.max(
    ...weeklyData.map((d) => {
      if (mode === "wash") return d.wash;
      if (mode === "maintenance") return d.maintenance;
      return d.wash + d.maintenance;
    }),
    1
  );

  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900">
            Аналитика доходов: Мойка vs ТО / Ремонт
          </h3>
          <p className="text-xs text-gray-500">
            Сравнение выручки по направлениям и динамика за неделю
          </p>
        </div>

        <div className="flex gap-1.5 rounded-lg bg-gray-100 p-1 text-xs font-medium">
          <button
            type="button"
            onClick={() => setMode("all")}
            className={`rounded-md px-3 py-1.5 transition ${
              mode === "all" ? "bg-slate-900 text-white" : "text-gray-700 hover:bg-gray-200"
            }`}
          >
            Всё
          </button>
          <button
            type="button"
            onClick={() => setMode("wash")}
            className={`rounded-md px-3 py-1.5 transition ${
              mode === "wash" ? "bg-cyan-600 text-white" : "text-gray-700 hover:bg-gray-200"
            }`}
          >
            Мойка
          </button>
          <button
            type="button"
            onClick={() => setMode("maintenance")}
            className={`rounded-md px-3 py-1.5 transition ${
              mode === "maintenance" ? "bg-amber-600 text-white" : "text-gray-700 hover:bg-gray-200"
            }`}
          >
            ТО / Ремонт
          </button>
        </div>
      </div>

      {/* Сводка и доля направлений */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-cyan-100 bg-cyan-50/60 p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-cyan-800">
            <span>Мойка</span>
            <span>{washShare}% выручки</span>
          </div>
          <p className="mt-1 text-2xl font-bold text-gray-900">${washTotal}</p>
        </div>

        <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-800">
            <span>ТО / Ремонт</span>
            <span>{maintenanceShare}% выручки</span>
          </div>
          <p className="mt-1 text-2xl font-bold text-gray-900">${maintenanceTotal}</p>
        </div>
      </div>

      {/* Полоса соотношения */}
      <div className="mt-4">
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-gray-100">
          <div
            style={{ width: `${washShare}%` }}
            className="bg-cyan-500 transition-all duration-300"
            title={`Мойка: ${washShare}%`}
          />
          <div
            style={{ width: `${maintenanceShare}%` }}
            className="bg-amber-500 transition-all duration-300"
            title={`ТО / Ремонт: ${maintenanceShare}%`}
          />
        </div>
      </div>

      {/* Столбчатый график по дням недели */}
      <div className="mt-6 grid grid-cols-7 items-end gap-2 pt-4 sm:gap-4">
        {weeklyData.map((entry) => {
          const val =
            mode === "wash"
              ? entry.wash
              : mode === "maintenance"
              ? entry.maintenance
              : entry.wash + entry.maintenance;
          const heightPercent = Math.max(Math.round((val / maxBarValue) * 100), 8);

          const barColor =
            mode === "wash"
              ? "bg-cyan-500"
              : mode === "maintenance"
              ? "bg-amber-500"
              : "bg-blue-600";

          return (
            <div key={entry.day} className="flex flex-col items-center">
              <span className="mb-1 text-[11px] font-semibold text-gray-700">
                ${val}
              </span>
              <div className="flex h-36 w-full max-w-[44px] items-end rounded-t-lg bg-gray-100 p-1">
                <div
                  style={{ height: `${heightPercent}%` }}
                  className={`w-full rounded-t-md transition-all duration-300 ${barColor}`}
                />
              </div>
              <span className="mt-2 text-xs font-medium text-gray-500">
                {entry.day}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}