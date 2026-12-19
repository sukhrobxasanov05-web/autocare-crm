const express = require('express');
const Vehicle = require('../models/Vehicle');

const router = express.Router();

// GET /api/vehicles — получить все автомобили
router.get('/', async (req, res) => {
  try {
    const vehicles = await Vehicle.find().sort({ createdAt: -1 });
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка загрузки автомобилей', error: err.message });
  }
});

// POST /api/vehicles — добавить автомобиль
router.post('/', async (req, res) => {
  try {
    const { owner, model, plateNumber, year, mileage } = req.body;

    if (!String(owner || '').trim() || !String(model || '').trim() || !String(plateNumber || '').trim()) {
      return res.status(400).json({ message: 'Заполните владельца, модель и госномер' });
    }

    const numericYear = Number(year);
    const numericMileage = Number(mileage);

    const created = await Vehicle.create({
      owner: String(owner).trim(),
      model: String(model).trim(),
      plateNumber: String(plateNumber).trim().toUpperCase(),
      year: Number.isFinite(numericYear) && numericYear > 1900 ? numericYear : 2020,
      mileage: Number.isFinite(numericMileage) && numericMileage >= 0 ? numericMileage : 0,
    });

    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сохранения автомобиля', error: err.message });
  }
});

// DELETE /api/vehicles/:id — удалить автомобиль
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Vehicle.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Автомобиль не найден' });
    }
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    res.status(400).json({ message: 'Ошибка удаления автомобиля', error: err.message });
  }
});

module.exports = router;