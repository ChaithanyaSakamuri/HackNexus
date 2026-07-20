const dotenv = require('dotenv');
// Load environment variables before running other modules
dotenv.config();

// Re-establish DB connection pool
const app = require('./app');
const connectDB = require('./config/db');

// 1. Uncaught Exception Handler
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! Shutting down server...');
  console.error(err.name, err.message);
  console.error(err.stack);
  process.exit(1);
});

// 2. Execute Database Connection
connectDB();

// 3. Start Listening
const port = process.env.PORT || 5000;
const server = app.listen(port, () => {
  console.log(`Server running on port ${port} in ${process.env.NODE_ENV || 'development'} mode`);
});

// 4. Unhandled Rejection Handler
process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION! Shutting down server gracefully...');
  console.error(err.name, err.message);
  console.error(err.stack);
  server.close(() => {
    process.exit(1);
  });
});
