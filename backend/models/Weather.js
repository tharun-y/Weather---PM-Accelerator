const mongoose = require('mongoose');

/**
 * Weather Schema for storing weather forecast records
 * 
 * Fields:
 * - location: City or place name (required)
 * - country: Country code (e.g., US, GB)
 * - latitude: Geographic latitude
 * - longitude: Geographic longitude
 * - startDate: Start date for forecast period
 * - endDate: End date for forecast period
 * - forecastData: Array of weather forecast details
 * - createdAt: Auto-generated timestamp when record is created
 * - updatedAt: Auto-generated timestamp when record is updated
 */
const weatherSchema = new mongoose.Schema(
  {
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    country: {
      type: String,
      trim: true,
    },
    latitude: {
      type: Number,
      required: [true, 'Latitude is required'],
    },
    longitude: {
      type: Number,
      required: [true, 'Longitude is required'],
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    forecastData: {
      type: Array,
      default: [],
    },
  },
  {
    timestamps: true, // Automatically creates createdAt and updatedAt fields
  }
);

module.exports = mongoose.model('Weather', weatherSchema);
