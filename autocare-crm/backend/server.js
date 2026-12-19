require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const auth = require('./middleware/auth');
const User = require('./models/User');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/services', require('./routes/services'));
app.use('/api/clients', require('./routes/clients'));
app.use('/api/vehicles', require('./routes/vehicles'));
app.use('/api/appointments', require('./routes/appointments'));

const PORT = process.env.PORT || 5000;
const MONGO_URI =
  process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/autocare_crm';

app.get('/', (req, res) => {
  res.json({ ok: true, message: 'AutoCare CRM backend работает' });
});

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'AutoCare CRM API' });
});

// Маршруты услуг
app.use('/api/services', require('./routes/services'));

// Маршруты регистрации и входа
app.use('/api/auth', authRoutes);

// Пример защищённого маршрута: проверка текущего пользователя по токену
app.get('/api/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }
    res.json({ user });
  } catch (err) {
    res
      .status(500)
      .json({ message: 'Ошибка получения профиля', error: err.message });
  }
});

// Обработка несуществующих маршрутов (404)
app.use((req, res) => {
  res.status(404).json({ message: 'Маршрут не найден' });
});

async function start() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB подключена');
    app.listen(PORT, () => {
      console.log(`Сервер запущен на http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Ошибка запуска сервера:', err.message);
  }
}

start();