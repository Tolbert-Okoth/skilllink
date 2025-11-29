const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const db = require('./models');
const mainRouter = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const logger = require('./utils/logger');
const http = require('http');
const { Server } = require("socket.io");
const jwt = require('jsonwebtoken'); // For socket auth
const { User } = require('./models'); // For socket auth
// ❌ REMOVED: const xss = require('xss-clean');

const { stripeWebhook } = require('./controllers/paymentController');
const mpesaRoutes = require('./routes/mpesaRoutes');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// --- Database Connection ---
db.sequelize
  .sync({ force: false}) // { force: true } to drop/re-sync
  .then(() => {
    logger.info('Database connected and synced successfully.');
  })
  .catch((err) => {
    logger.error('Failed to sync database: ' + err.message);
  });

// --- Core Middleware ---
app.use(cors());
app.use(helmet({ 
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// --- Webhook Routes (before express.json) ---
app.post(
  '/api/v1/payments/webhook', 
  express.raw({ type: 'application/json' }),
  stripeWebhook
);
app.use('/api/v1/mpesa', mpesaRoutes);

// Parse JSON and URL-encoded bodies
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ❌ REMOVED: app.use(xss());


// --- Security Middleware ---
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: 'Too many requests from this IP, please try again after 15 minutes',
});
app.use('/api', limiter);

// --- Static Files ---
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- API Routes ---
app.use('/api/v1', mainRouter);

// --- Root Endpoint ---
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to SkillLink API v1' });
});

// --- Error Handling Middleware ---
app.use(notFound);
app.use(errorHandler);

// --- Socket.IO Auth & Connection Logic ---
io.use(async (socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error('Authentication error: No token provided'));
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id, { attributes: ['id'] });
    if (!user) {
      return next(new Error('Authentication error: User not found'));
    }
    socket.user = user; // Attach user to the socket object
    next();
  } catch (err) {
    return next(new Error('Authentication error: Invalid token'));
  }
});

io.on('connection', (socket) => {
  logger.info(`User connected: ${socket.id} (User ID: ${socket.user.id})`);

  // --- JOIN USER-SPECIFIC ROOM ---
  socket.join(socket.user.id);
  // --- END ---

  socket.on('joinRoom', (roomId) => {
    socket.join(roomId);
    logger.info(`User ${socket.id} joined room ${roomId}`);
  });

  socket.on('sendMessage', (data) => {
    const { roomId, message } = data;
    io.to(roomId).emit('receiveMessage', message);
    logger.info(`Message sent in room ${roomId}: ${message.content}`);
  });

  socket.on('disconnect', () => {
    logger.info(`User disconnected: ${socket.id}`);
  });
});
// === END OF SOCKET.IO UPDATE ===

// --- Start Server ---
const PORT = process.env.PORT || 5000;
// Pass 'io' to app so controllers can use it
app.set('socketio', io); 
server.listen(PORT, () => {
  logger.info(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});