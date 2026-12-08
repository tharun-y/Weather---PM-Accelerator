const express = require('express');
const router = express.Router();
const {
  getCurrentWeather,
  createWeatherRecord,
  getAllWeatherRecords,
  getWeatherRecordById,
  updateWeatherRecord,
  deleteWeatherRecord,
} = require('../controllers/weatherController');

/**
 * Weather Routes
 * 
 * GET    /api/weather/current?location=London  - Get current weather
 * POST   /api/weather                          - Create weather record
 * GET    /api/weather                          - Get all weather records
 * GET    /api/weather/:id                      - Get single weather record
 * PUT    /api/weather/:id                      - Update weather record
 * DELETE /api/weather/:id                      - Delete weather record
 */

router.get('/current', getCurrentWeather);
router.post('/', createWeatherRecord);
router.get('/', getAllWeatherRecords);
router.get('/:id', getWeatherRecordById);
router.put('/:id', updateWeatherRecord);
router.delete('/:id', deleteWeatherRecord);

module.exports = router;
