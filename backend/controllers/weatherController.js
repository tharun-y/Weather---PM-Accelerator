const axios = require('axios');
const Weather = require('../models/Weather');

/**
 * GET /api/weather/current?location=London
 * 
 * Fetches current weather for a given location
 * Accepts city name, postal code, or GPS coordinates (lat,lon)
 */
const getCurrentWeather = async (req, res) => {
  try {
    const { location } = req.query;

    // Validate location parameter
    if (!location) {
      return res.status(400).json({ error: 'Location is required' });
    }

    const apiKey = process.env.OPENWEATHER_API_KEY;
    let lat, lon, locationName, country;

    // Check if location is GPS coordinates (format: "lat,lon")
    if (location.includes(',')) {
      const coords = location.split(',');
      lat = parseFloat(coords[0].trim());
      lon = parseFloat(coords[1].trim());

      if (isNaN(lat) || isNaN(lon)) {
        return res.status(400).json({ error: 'Invalid coordinates format' });
      }
    } else {
      // Use OpenWeatherMap Geocoding API to resolve location name
      const geoUrl = `http://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(
        location
      )}&limit=1&appid=${apiKey}`;

      const geoResponse = await axios.get(geoUrl);

      if (!geoResponse.data || geoResponse.data.length === 0) {
        return res.status(404).json({ error: 'Location not found' });
      }

      const geoData = geoResponse.data[0];
      lat = geoData.lat;
      lon = geoData.lon;
      locationName = geoData.name;
      country = geoData.country;
    }

    // Fetch current weather using coordinates
    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
    const weatherResponse = await axios.get(weatherUrl);
    const data = weatherResponse.data;

    // Prepare response
    const currentWeather = {
      location: locationName || data.name,
      country: country || data.sys.country,
      latitude: lat,
      longitude: lon,
      temperature: data.main.temp,
      feelsLike: data.main.feels_like,
      humidity: data.main.humidity,
      description: data.weather[0].description,
      windSpeed: data.wind.speed,
      icon: data.weather[0].icon,
      iconUrl: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
      mapsUrl: `https://www.google.com/maps?q=${lat},${lon}`,
    };

    res.status(200).json(currentWeather);
  } catch (error) {
    console.error('Error fetching current weather:', error.message);
    
    if (error.response && error.response.status === 401) {
      return res.status(401).json({ error: 'Invalid API key' });
    }
    
    res.status(500).json({ error: 'Failed to fetch current weather' });
  }
};

/**
 * POST /api/weather
 * 
 * Creates a new weather forecast record
 * Accepts: location, startDate, endDate
 * Fetches 5-day forecast and saves to MongoDB
 */
const createWeatherRecord = async (req, res) => {
  try {
    const { location, startDate, endDate } = req.body;

    // Validate required fields
    if (!location || !startDate || !endDate) {
      return res.status(400).json({ 
        error: 'Location, startDate, and endDate are required' 
      });
    }

    // Parse and validate dates
    const start = new Date(startDate);
    const end = new Date(endDate);
    const now = new Date();

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ error: 'Invalid date format' });
    }

    if (start > end) {
      return res.status(400).json({ 
        error: 'Start date cannot be after end date' 
      });
    }

    // OpenWeatherMap 5-day forecast only supports future dates within 5 days
    const fiveDaysFromNow = new Date();
    fiveDaysFromNow.setDate(fiveDaysFromNow.getDate() + 5);

    if (end < now) {
      return res.status(400).json({ 
        error: 'Historical weather data is not supported. Use dates within the next 5 days.' 
      });
    }

    if (start > fiveDaysFromNow) {
      return res.status(400).json({ 
        error: 'Forecast is only available for the next 5 days' 
      });
    }

    const apiKey = process.env.OPENWEATHER_API_KEY;

    // Resolve location using Geocoding API
    const geoUrl = `http://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(
      location
    )}&limit=1&appid=${apiKey}`;

    const geoResponse = await axios.get(geoUrl);

    if (!geoResponse.data || geoResponse.data.length === 0) {
      return res.status(404).json({ error: 'Location not found' });
    }

    const geoData = geoResponse.data[0];
    const lat = geoData.lat;
    const lon = geoData.lon;
    const locationName = geoData.name;
    const country = geoData.country;

    // Fetch 5-day forecast (data at 3-hour intervals)
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
    const forecastResponse = await axios.get(forecastUrl);
    const forecastList = forecastResponse.data.list;

    // Filter forecast data to match the requested date range
    const filteredForecast = forecastList
      .filter((item) => {
        const forecastDate = new Date(item.dt * 1000);
        return forecastDate >= start && forecastDate <= end;
      })
      .map((item) => ({
        date: new Date(item.dt * 1000),
        temperature: item.main.temp,
        feelsLike: item.main.feels_like,
        humidity: item.main.humidity,
        description: item.weather[0].description,
        windSpeed: item.wind.speed,
        icon: item.weather[0].icon,
      }));

    // Create and save weather record
    const weatherRecord = new Weather({
      location: locationName,
      country,
      latitude: lat,
      longitude: lon,
      startDate: start,
      endDate: end,
      forecastData: filteredForecast,
    });

    await weatherRecord.save();

    res.status(201).json({
      message: 'Weather record created successfully',
      data: weatherRecord,
    });
  } catch (error) {
    console.error('Error creating weather record:', error.message);
    
    if (error.response && error.response.status === 401) {
      return res.status(401).json({ error: 'Invalid API key' });
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message });
    }

    res.status(500).json({ error: 'Failed to create weather record' });
  }
};

/**
 * GET /api/weather
 * 
 * Retrieves all weather records from the database
 */
const getAllWeatherRecords = async (req, res) => {
  try {
    const records = await Weather.find().sort({ createdAt: -1 });

    if (records.length === 0) {
      return res.status(200).json({ 
        message: 'No weather records found', 
        data: [] 
      });
    }

    res.status(200).json({ 
      count: records.length, 
      data: records 
    });
  } catch (error) {
    console.error('Error fetching weather records:', error.message);
    res.status(500).json({ error: 'Failed to fetch weather records' });
  }
};

/**
 * GET /api/weather/:id
 * 
 * Retrieves a single weather record by MongoDB ID
 */
const getWeatherRecordById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ID format
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: 'Invalid record ID format' });
    }

    const record = await Weather.findById(id);

    if (!record) {
      return res.status(404).json({ error: 'Weather record not found' });
    }

    res.status(200).json({ data: record });
  } catch (error) {
    console.error('Error fetching weather record:', error.message);
    res.status(500).json({ error: 'Failed to fetch weather record' });
  }
};

/**
 * PUT /api/weather/:id
 * 
 * Updates an existing weather record
 * Allows updating: location, startDate, endDate
 * Re-fetches forecast data with new parameters
 */
const updateWeatherRecord = async (req, res) => {
  try {
    const { id } = req.params;
    const { location, startDate, endDate } = req.body;

    // Validate MongoDB ID format
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: 'Invalid record ID format' });
    }

    // Check if record exists
    const existingRecord = await Weather.findById(id);
    if (!existingRecord) {
      return res.status(404).json({ error: 'Weather record not found' });
    }

    // Use existing values if not provided
    const updatedLocation = location || existingRecord.location;
    const updatedStartDate = startDate || existingRecord.startDate;
    const updatedEndDate = endDate || existingRecord.endDate;

    // Parse and validate dates
    const start = new Date(updatedStartDate);
    const end = new Date(updatedEndDate);
    const now = new Date();

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ error: 'Invalid date format' });
    }

    if (start > end) {
      return res.status(400).json({ 
        error: 'Start date cannot be after end date' 
      });
    }

    const fiveDaysFromNow = new Date();
    fiveDaysFromNow.setDate(fiveDaysFromNow.getDate() + 5);

    if (end < now) {
      return res.status(400).json({ 
        error: 'Historical weather data is not supported' 
      });
    }

    if (start > fiveDaysFromNow) {
      return res.status(400).json({ 
        error: 'Forecast is only available for the next 5 days' 
      });
    }

    const apiKey = process.env.OPENWEATHER_API_KEY;

    // Resolve location
    const geoUrl = `http://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(
      updatedLocation
    )}&limit=1&appid=${apiKey}`;

    const geoResponse = await axios.get(geoUrl);

    if (!geoResponse.data || geoResponse.data.length === 0) {
      return res.status(404).json({ error: 'Location not found' });
    }

    const geoData = geoResponse.data[0];
    const lat = geoData.lat;
    const lon = geoData.lon;
    const locationName = geoData.name;
    const country = geoData.country;

    // Fetch updated forecast
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
    const forecastResponse = await axios.get(forecastUrl);
    const forecastList = forecastResponse.data.list;

    const filteredForecast = forecastList
      .filter((item) => {
        const forecastDate = new Date(item.dt * 1000);
        return forecastDate >= start && forecastDate <= end;
      })
      .map((item) => ({
        date: new Date(item.dt * 1000),
        temperature: item.main.temp,
        feelsLike: item.main.feels_like,
        humidity: item.main.humidity,
        description: item.weather[0].description,
        windSpeed: item.wind.speed,
        icon: item.weather[0].icon,
      }));

    // Update the record
    existingRecord.location = locationName;
    existingRecord.country = country;
    existingRecord.latitude = lat;
    existingRecord.longitude = lon;
    existingRecord.startDate = start;
    existingRecord.endDate = end;
    existingRecord.forecastData = filteredForecast;

    await existingRecord.save();

    res.status(200).json({
      message: 'Weather record updated successfully',
      data: existingRecord,
    });
  } catch (error) {
    console.error('Error updating weather record:', error.message);
    
    if (error.response && error.response.status === 401) {
      return res.status(401).json({ error: 'Invalid API key' });
    }

    res.status(500).json({ error: 'Failed to update weather record' });
  }
};

/**
 * DELETE /api/weather/:id
 * 
 * Deletes a weather record from the database
 */
const deleteWeatherRecord = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ID format
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: 'Invalid record ID format' });
    }

    const record = await Weather.findByIdAndDelete(id);

    if (!record) {
      return res.status(404).json({ error: 'Weather record not found' });
    }

    res.status(200).json({ 
      message: 'Weather record deleted successfully',
      data: record 
    });
  } catch (error) {
    console.error('Error deleting weather record:', error.message);
    res.status(500).json({ error: 'Failed to delete weather record' });
  }
};

module.exports = {
  getCurrentWeather,
  createWeatherRecord,
  getAllWeatherRecords,
  getWeatherRecordById,
  updateWeatherRecord,
  deleteWeatherRecord,
};
