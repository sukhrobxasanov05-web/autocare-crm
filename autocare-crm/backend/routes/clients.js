const express = require('express');
const Client = require('../models/Client');

const router = express.Router();

// GET /api/clients — получить всех клиентов
router.get('/', async (req, res) => {
  try {
    const clients = await Client.find().sort({ createdAt: -1 });
    res.json(clients);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка загрузки клиентов', error: err.message });
  }
});

// POST /api/clients — добавить нового клиента
router.post('/', async (req, res) => {
  try {
    const { name, phone, telegram, vehicle, visits } = req.body;

    if (!String(name || '').trim() || !String(phone || '').trim()) {
      return res.status(400).json({ message: 'Заполните имя и номер телефона' });
    }

    const numericVisits = Number(visits);
    const created = await Client.create({
      name: String(name).trim(),
      phone: String(phone).trim(),
      telegram: String(telegram || '').trim() || '-',
      vehicle: String(vehicle || '').trim() || '-',
      visits: Number.isFinite(numericVisits) && numericVisits >= 0 ? numericVisits : 1,
    });

    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сохранения клиента', error: err.message });
  }
});

// DELETE /api/clients/:id — удалить клиента
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Client.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Клиент не найден' });
    }
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    res.status(400).json({ message: 'Ошибка удаления клиента', error: err.message });
  }
});

module.exports = router;