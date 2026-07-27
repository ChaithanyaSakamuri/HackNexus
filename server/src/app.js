const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const errorHandler = require('./middleware/errorHandler');
const { sendSuccess } = require('./utils/response');
const authRoutes = require('./routes/auth.routes');
const hackathonRoutes = require('./routes/hackathon.routes');
const registrationRoutes = require('./routes/registration.routes');
const teamRoutes = require('./routes/team.routes');
const submissionRoutes = require('./routes/submission.routes');
const evaluationRoutes = require('./routes/evaluation.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const notificationRoutes = require('./routes/notification.routes');
const aiRoutes = require('./routes/ai.routes');

const app = express();

// 1. Security HTTP Headers
app.use(helmet());

// 2. Logging middleware in development environment
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// 3. CORS configuration (permitting frontend access)
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  process.env.CLIENT_URL
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

// 4. Request parsing and size limiting
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// 5. Cookie parsing for JWTs
app.use(cookieParser());

// 6. Global Rate Limiter for all api endpoints
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per IP per window
  message: 'Too many requests from this IP, please try again after 15 minutes',
  standardHeaders: true,
  legacyHeaders: false
});
app.use('/api', limiter);

// 7. Health-Check Endpoint
app.get('/api/health', (req, res) => {
  sendSuccess(res, 'HackNexus server is healthy and running', {
    uptime: process.uptime(),
    timestamp: new Date(),
    env: process.env.NODE_ENV
  });
});

// Routes Mount
app.use('/api/auth', authRoutes);
app.use('/api/hackathons', hackathonRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/evaluations', evaluationRoutes);
app.use('/api/dashboards', dashboardRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/users', require('./routes/user.routes'));

// 8. Handle Undefined Routes (404)
app.all('/*splat', (req, res, next) => {
  const err = new Error(`Cannot find ${req.originalUrl} on this server`);
  err.statusCode = 404;
  next(err);
});

// 9. Error-Handling Middleware
app.use(errorHandler);

module.exports = app;
