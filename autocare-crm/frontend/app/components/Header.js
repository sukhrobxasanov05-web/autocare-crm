"use client";

import { AuthHeaderControls } from "../../AuthHeaderControls";

export default function Header({ title, subtitle, lang, setLang }) {
  return (
    <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">{title}</h2>
        <p className="mt-2 text-gray-500">{subtitle}</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex rounded-lg bg-white p-1 shadow-sm">
          <button
            onClick={() => setLang("ru")}
            className={`rounded px-3 py-1 text-sm ${
              lang === "ru" ? "bg-blue-600 text-white" : "text-gray-700"
            }`}
          >
            RU
          </button>
          <button
            onClick={() => setLang("uz")}
            className={`rounded px-3 py-1 text-sm ${
              lang === "uz" ? "bg-blue-600 text-white" : "text-gray-700"
            }`}
          >
            UZ
          </button>
          <button
            onClick={() => setLang("en")}
            className={`rounded px-3 py-1 text-sm ${
              lang === "en" ? "bg-blue-600 text-white" : "text-gray-700"
            }`}
          >
            EN
          </button>
        </div>

        <AuthHeaderControls />
      </div>
    </header>
  );
}