require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');
const registerNotificationListeners = require('./listeners/notificationListener');

const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// 1. Global request logger
app.use(requestLogger);

// 2. CORS & JSON body parser
app.use(cors());
app.use(express.json());

// Register EventEmitter listeners once at startup
registerNotificationListeners();

// 3. API routers
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({ success: true, status: 'ok' });
});
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// 4. 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
});

// 5. Global error handler
app.use(errorHandler);

async function startServer() {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is missing in backend/.env');
    process.exit(1);
  }
  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is missing in backend/.env');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB Atlas');

  app.listen(PORT, () => {
    console.log(`SwiftParcel API server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
