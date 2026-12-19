const express = require('express');
const Payment = require('../models/Payment');
const User = require('../models/User');

const router = express.Router();

// POST /api/payments — сохранить оплату и начислить кэшбэк
router.post('/', async (req, res) => {
  try {
    const {
      userId,
      appointmentId,
      serviceName,
      carName,
      method,
      basePrice,
      discount = 0,
      tipAmount = 0,
      total,
    } = req.body;

    if (!serviceName || !method || total === undefined) {
      return res.status(400).json({ message: 'Не хватает данных для оплаты' });
    }

    const isCash = method === 'cash';
    const cashbackEarned = isCash ? 0 : Math.round(total * 0.05);

    const payment = await Payment.create({
      userId: userId || undefined,
      appointmentId,
      serviceName,
      carName,
      method,
      basePrice,
      discount,
      tipAmount,
      total,
      cashbackEarned,
      status: isCash ? 'pending_cash' : 'paid',
    });

    // Начисляем бонусы пользователю в базе, если передан userId
    if (userId && cashbackEarned > 0) {
      await User.findByIdAndUpdate(userId, {
        $inc: { bonusBalance: cashbackEarned },
      });
    }

    res.status(201).json({
      message: isCash ? 'Заказ подтверждён (оплата на месте)' : 'Оплата успешно сохранена',
      payment,
      cashbackEarned,
    });
  } catch (err) {
    res.status(500).json({ message: 'Ошибка при проведении оплаты', error: err.message });
  }
});

// GET /api/payments — получить список всех оплат (для истории в CRM)
router.get('/', async (req, res) => {
  try {
    const payments = await Payment.find().sort({ createdAt: -1 }).limit(50);
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка загрузки платежей', error: err.message });
  }
});

module.exports = router;