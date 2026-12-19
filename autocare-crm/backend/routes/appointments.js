const express = require('express');
const Appointment = require('../models/Appointment');

const router = express.Router();

const ALLOWED_STATUSES = new Set([
  'Scheduled',
  'In Progress',
  'Completed',
  'Cancelled',
]);

// GET /api/appointments — получить все записи
router.get('/', async (req, res) => {
  try {
    const items = await Appointment.find().sort({ date: 1, time: 1 });
    res.json(items);
  } catch (err) {
    res
      .status(500)
      .json({ message: 'Ошибка загрузки записей', error: err.message });
  }
});

// POST /api/appointments — создать новую запись
router.post('/', async (req, res) => {
  try {
    const {
      client,
      vehicle,
      serviceName,
      category,
      date,
      time,
      price,
      isPaid,
      status,
    } = req.body;

    if (
      !String(client || '').trim() ||
      !String(vehicle || '').trim() ||
      !String(serviceName || '').trim() ||
      !String(date || '').trim() ||
      !String(time || '').trim()
    ) {
      return res
        .status(400)
        .json({ message: 'Заполните клиента, авто, услугу, дату и время' });
    }

    const numericPrice = Number(price);

    const created = await Appointment.create({
      client: String(client).trim(),
      vehicle: String(vehicle).trim(),
      serviceName: String(serviceName).trim(),
      category: category === 'maintenance' ? 'maintenance' : 'wash',
      date: String(date).trim(),
      time: String(time).trim(),
      price: Number.isFinite(numericPrice) && numericPrice >= 0 ? numericPrice : 0,
      isPaid: Boolean(isPaid),
      status: ALLOWED_STATUSES.has(status) ? status : 'Scheduled',
    });

    res.status(201).json(created);
  } catch (err) {
    res
      .status(500)
      .json({ message: 'Ошибка сохранения записи', error: err.message });
  }
});

// PATCH /api/appointments/:id — обновить статус или отметку оплаты
router.patch('/:id', async (req, res) => {
  try {
    const updates = {};

    if (req.body.status !== undefined) {
      if (!ALLOWED_STATUSES.has(req.body.status)) {
        return res.status(400).json({ message: 'Некорректный статус' });
      }
      updates.status = req.body.status;
    }

    if (req.body.isPaid !== undefined) {
      updates.isPaid = Boolean(req.body.isPaid);
    }

    const updated = await Appointment.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Запись не найдена' });
    }

    res.json(updated);
  } catch (err) {
    res
      .status(400)
      .json({ message: 'Ошибка обновления записи', error: err.message });
  }
});

// DELETE /api/appointments/:id — удалить запись
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Appointment.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Запись не найдена' });
    }
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    res
      .status(400)
      .json({ message: 'Ошибка удаления записи', error: err.message });
  }
});

module.exports = router;