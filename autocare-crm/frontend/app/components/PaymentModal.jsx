'use client';

import { useState } from 'react';

const PAYMENT_METHODS = [
  { id: 'payme', name: 'Payme', badge: 'Мгновенно', color: 'border-cyan-500 bg-cyan-50' },
  { id: 'click', name: 'Click', badge: 'Без комиссии', color: 'border-blue-500 bg-blue-50' },
  { id: 'uzum', name: 'Uzum Bank', badge: 'Рассрочка / Карта', color: 'border-purple-500 bg-purple-50' },
  { id: 'card', name: 'Uzcard / Humo / Visa', badge: 'Любая карта', color: 'border-emerald-500 bg-emerald-50' },
  { id: 'cash', name: 'На месте в боксе', badge: 'После осмотра', color: 'border-amber-500 bg-amber-50' },
];

export default function PaymentModal({
  isOpen = true,
  onClose,
  serviceName = 'Комплексная мойка + воск',
  carName = 'Chevrolet Malibu 2',
  basePrice = 150000,
  onPaymentSuccess,
}) {
  const [method, setMethod] = useState('payme');
  const [tipPercent, setTipPercent] = useState(5);
  const [promo, setPromo] = useState('');
  const [discountApplied, setDiscountApplied] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [isPaying, setIsPaying] = useState(false);
  const [paid, setPaid] = useState(false);

  if (!isOpen) return null;

  const discount = discountApplied ? Math.round(basePrice * 0.1) : 0;
  const tipAmount = Math.round((basePrice - discount) * (tipPercent / 100));
  const total = basePrice - discount + tipAmount;
  const cashback = method === 'cash' ? 0 : Math.round(total * 0.05);

  function handleApplyPromo() {
    if (promo.trim().toUpperCase() === 'AUTOCARE10') {
      setDiscountApplied(true);
    } else {
      alert('Попробуй промокод: AUTOCARE10');
    }
  }

  async function handlePay(e) {
    e.preventDefault();
    setIsPaying(true);

    try {
      const savedUser = JSON.parse(localStorage.getItem('autocare_user') || 'null');

      const res = await fetch('http://localhost:5000/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: savedUser?.id,
          serviceName,
          carName,
          method,
          basePrice,
          discount,
          tipAmount,
          total,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Ошибка оплаты');
      }

      setPaid(true);
      onPaymentSuccess?.(data.payment);
    } catch (err) {
      alert(err.message || 'Не удалось провести оплату');
    } finally {
      setIsPaying(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
        {/* Шапка */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div>
            <span className="inline-block rounded-full bg-blue-100 px-3 py-0.5 text-xs font-semibold text-blue-700">
              Оплата заказа
            </span>
            <h2 className="mt-1 text-xl font-bold text-slate-900">{serviceName}</h2>
            <p className="text-sm text-slate-500">Автомобиль: {carName}</p>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="rounded-lg px-2.5 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              ✕
            </button>
          )}
        </div>

        {paid ? (
          /* Экран после успешной оплаты */
          <div className="py-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-600">
              ✓
            </div>
            <h3 className="mt-4 text-xl font-bold text-slate-900">
              {method === 'cash' ? 'Запись подтверждена!' : 'Оплата прошла успешно!'}
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Сумма: <b>{total.toLocaleString()} сум</b> ({method.toUpperCase()})
            </p>
            {cashback > 0 && (
              <div className="mt-3 inline-block rounded-xl bg-amber-50 px-4 py-2 text-sm font-medium text-amber-800">
                🎁 Начислено +{cashback.toLocaleString()} бонусов на следующую мойку!
              </div>
            )}
            <div className="mt-6">
              <button
                onClick={() => {
                  setPaid(false);
                  onClose?.();
                }}
                className="w-full rounded-xl bg-slate-900 py-3 font-semibold text-white hover:bg-slate-800"
              >
                Вернуться в CRM
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handlePay} className="mt-4 space-y-4">
            {/* Способы оплаты */}
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Выберите способ оплаты
              </label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {PAYMENT_METHODS.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => setMethod(item.id)}
                    className={`flex items-center justify-between rounded-xl border-2 p-3 text-left transition ${
                      method === item.id
                        ? `${item.color} border-opacity-100`
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span className="font-semibold text-slate-900">{item.name}</span>
                    <span className="rounded-md bg-white/80 px-2 py-0.5 text-[11px] font-medium text-slate-600 shadow-sm">
                      {item.badge}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Поле карты, если выбрана оплата картой */}
            {method === 'card' && (
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Номер карты (Uzcard / Humo / Visa)
                </label>
                <input
                  type="text"
                  required
                  maxLength={19}
                  placeholder="8600 •••• •••• 1234"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>
            )}

            {/* Промокод */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Промокод (попробуй AUTOCARE10)"
                value={promo}
                onChange={(e) => setPromo(e.target.value)}
                disabled={discountApplied}
                className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100"
              />
              <button
                type="button"
                onClick={handleApplyPromo}
                disabled={discountApplied}
                className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-200 disabled:opacity-50"
              >
                {discountApplied ? 'Скидка 10% ✓' : 'Применить'}
              </button>
            </div>

            {/* Чаевые мастеру */}
            <div>
              <div className="mb-1.5 flex justify-between text-xs font-medium text-slate-600">
                <span>Чаевые мастеру (по желанию)</span>
                <span>{tipAmount > 0 ? `+${tipAmount.toLocaleString()} сум` : 'Без чаевых'}</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[0, 5, 10, 15].map((pct) => (
                  <button
                    type="button"
                    key={pct}
                    onClick={() => setTipPercent(pct)}
                    className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                      tipPercent === pct
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {pct === 0 ? '0%' : `${pct}%`}
                  </button>
                ))}
              </div>
            </div>

            {/* Итоговый чек */}
            <div className="rounded-xl bg-slate-50 p-3.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Услуга</span>
                <span>{basePrice.toLocaleString()} сум</span>
              </div>
              {discount > 0 && (
                <div className="mt-1 flex justify-between text-emerald-600">
                  <span>Скидка по промокоду</span>
                  <span>-{discount.toLocaleString()} сум</span>
                </div>
              )}
              {tipAmount > 0 && (
                <div className="mt-1 flex justify-between text-slate-600">
                  <span>Чаевые мастеру</span>
                  <span>+{tipAmount.toLocaleString()} сум</span>
                </div>
              )}
              <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <span>Итого к оплате</span>
                <span>{total.toLocaleString()} сум</span>
              </div>
              {cashback > 0 && (
                <p className="mt-1 text-xs text-blue-600">
                  ✨ Вернём <b>+{cashback.toLocaleString()} сум</b> бонусами за онлайн-оплату
                </p>
              )}
            </div>

            {/* Кнопка оплаты */}
            <button
              type="submit"
              disabled={isPaying}
              className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-60"
            >
              {isPaying
                ? 'Обработка платежа...'
                : method === 'cash'
                ? `Подтвердить заказ (${total.toLocaleString()} сум)`
                : `Оплатить ${total.toLocaleString()} сум`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}