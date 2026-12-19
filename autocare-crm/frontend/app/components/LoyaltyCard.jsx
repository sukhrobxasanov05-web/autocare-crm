"use client";

export default function LoyaltyCard({ clientName = "Клиент", completedWashes = 3 }) {
  const progress = completedWashes % 5;
  const isFreeNext = progress === 4;

  return (
    <div className="rounded-xl border border-blue-100 bg-gradient-to-r from-slate-900 to-blue-900 p-5 text-white shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-blue-300">Программа лояльности</p>
          <h4 className="mt-1 text-lg font-bold">{clientName}</h4>
        </div>
        <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
          {progress} / 5 моек
        </span>
      </div>

      <div className="mt-4 flex gap-3">
        {[1, 2, 3, 4, 5].map((num) => {
          const filled = num <= progress;
          const isGift = num === 5;
          return (
            <div
              key={num}
              className={`flex h-11 w-11 items-center justify-center rounded-full border-2 text-sm font-bold transition ${
                filled
                  ? "border-emerald-400 bg-emerald-500 text-white"
                  : isGift
                  ? "border-amber-300 bg-amber-400/20 text-amber-200"
                  : "border-white/30 bg-white/5 text-white/60"
              }`}
            >
              {filled ? "✓" : isGift ? "🎁" : num}
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-xs text-blue-100">
        {isFreeNext
          ? "🎉 Следующая 5-я мойка для этого клиента — БЕСПЛАТНО!"
          : `До бесплатной мойки осталось: ${5 - progress} визит(а).`}
      </p>
    </div>
  );
}