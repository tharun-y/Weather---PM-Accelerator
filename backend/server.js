require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Import routes
const weatherRoutes = require('./routes/weatherRoutes');
const exportRoutes = require('./routes/exportRoutes');

// Initialize Express app
const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors()); // Enable CORS for frontend integration
app.use(express.json()); // Parse JSON request bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// API Routes
app.use('/api/weather', weatherRoutes);
app.use('/api/export', exportRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Weather App API',
    version: '1.0.0',
    endpoints: {
      currentWeather: 'GET /api/weather/current?location=<location>',
      createRecord: 'POST /api/weather',
      getAllRecords: 'GET /api/weather',
      getRecordById: 'GET /api/weather/:id',
      updateRecord: 'PUT /api/weather/:id',
      deleteRecord: 'DELETE /api/weather/:id',
      exportCSV: 'GET /api/export/csv',
      exportJSON: 'GET /api/export/json',
    },
  });
});

// Handle 404 errors
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Access the API at http://localhost:${PORT}`);
});
