const express = require('express');
const ServiceRecord = require('../models/ServiceRecord');

const router = express.Router();

const ALLOWED_CATEGORIES = new Set(['wash', 'maintenance']);
const ALLOWED_STATUSES = new Set(['Completed', 'In Progress', 'Pending']);

// GET /api/services — получить все работы из MongoDB
router.get('/', async (req, res) => {
  try {
    const records = await ServiceRecord.find().sort({ createdAt: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка загрузки работ', error: err.message });
  }
});

// POST /api/services — добавить новую работу в MongoDB
router.post('/', async (req, res) => {
  try {
    const {
      client,
      vehicle,
      category,
      work,
      price,
      date,
      nextService,
      status,
    } = req.body;

    if (!String(client || '').trim() || !String(vehicle || '').trim() || !String(work || '').trim() || price === '' || price === undefined || price === null) {
      return res.status(400).json({ message: 'Заполните обязательные поля' });
    }

    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      return res.status(400).json({ message: 'Некорректная стоимость' });
    }

    const record = await ServiceRecord.create({
      client: String(client).trim(),
      vehicle: String(vehicle).trim(),
      category: ALLOWED_CATEGORIES.has(category) ? category : 'maintenance',
      work: String(work).trim(),
      price: numericPrice,
      date: date ? String(date).trim() : new Date().toISOString().split('T')[0],
      nextService: nextService ? String(nextService).trim() : '-',
      status: ALLOWED_STATUSES.has(status) ? status : 'Completed',
    });

    res.status(201).json(record);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сохранения работы', error: err.message });
  }
});

// PATCH /api/services/:id — обновить статус или данные записи
router.patch('/:id', async (req, res) => {
  try {
    const updates = {};

    if (req.body.status !== undefined) {
      if (!ALLOWED_STATUSES.has(req.body.status)) {
        return res.status(400).json({ message: 'Некорректный статус' });
      }
      updates.status = req.body.status;
    }

    if (req.body.nextService !== undefined) {
      updates.nextService = String(req.body.nextService).trim() || '-';
    }

    if (req.body.price !== undefined) {
      const numericPrice = Number(req.body.price);
      if (!Number.isFinite(numericPrice) || numericPrice < 0) {
        return res.status(400).json({ message: 'Некорректная стоимость' });
      }
      updates.price = numericPrice;
    }

    const updated = await ServiceRecord.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Запись не найдена' });
    }

    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: 'Ошибка обновления записи', error: err.message });
  }
});

// DELETE /api/services/:id — удалить работу из MongoDB
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await ServiceRecord.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Запись не найдена' });
    }
    res.json({ message: 'Удалено', id: req.params.id });
  } catch (err) {
    res.status(400).json({ message: 'Ошибка удаления', error: err.message });
  }
});

module.exports = router;