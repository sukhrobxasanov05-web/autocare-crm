"use client";

import { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import BoxMap from "./BoxMap";
import LoyaltyCard from "./LoyaltyCard";
import RevenueChart from "./RevenueChart";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function Main({ children, lang = "ru" }) {
  const [services, setServices] = useState([]);

  useEffect(() => {
    let active = true;
    async function loadServices() {
      try {
        const res = await fetch(`${API_URL}/api/services`);
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data)) {
          setServices(data);
        }
      } catch {
        // Если бэкенд не запущен, RevenueChart покажет значения по умолчанию
      }
    }
    loadServices();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <Sidebar lang={lang} />
      <main className="ml-64 flex-1 p-8">
        {children}

        <div className="mt-6 space-y-6">
          <RevenueChart services={services} />
          <BoxMap />
          <LoyaltyCard clientName="Aziz Karimov" completedWashes={4} />
        </div>
      </main>
    </>
  );
}