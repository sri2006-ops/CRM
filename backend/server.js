const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
dotenv.config();
// Native Async Processing used instead of BullMQ

const app = express();
// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(cors());
app.use(morgan('dev'));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/leads', require('./routes/leads'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/chat', require('./routes/chatRoutes'));
// Health Check
app.get('/', (req, res) => {
    res.send('CRM API is running...');
});

// Database Connection
const PORT = process.env.PORT || 5005;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/crm_db';

// Connect to MongoDB using Mongoose with enhanced logging
mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Optional: Mongoose connection event listeners
mongoose.connection.on('connected', () => {
  console.log('🔗 Mongoose connection established');
});
mongoose.connection.on('error', (err) => {
  console.error('🔴 Mongoose connection error:', err);
});
mongoose.connection.on('disconnected', () => {
  console.log('⚪ Mongoose disconnected');
});

app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
