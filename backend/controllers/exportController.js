const Weather = require('../models/Weather');

/**
 * GET /api/export/csv
 * 
 * Exports all weather records as a downloadable CSV file
 */
const exportCSV = async (req, res) => {
  try {
    const records = await Weather.find().sort({ createdAt: -1 });

    if (records.length === 0) {
      return res.status(404).json({ error: 'No weather records found to export' });
    }

    // Build CSV header
    let csv = 'ID,Location,Country,Latitude,Longitude,Start Date,End Date,Forecast Count,Created At,Updated At\n';

    // Add each record as a CSV row
    records.forEach((record) => {
      const row = [
        record._id,
        record.location,
        record.country,
        record.latitude,
        record.longitude,
        new Date(record.startDate).toISOString().split('T')[0],
        new Date(record.endDate).toISOString().split('T')[0],
        record.forecastData.length,
        new Date(record.createdAt).toISOString(),
        new Date(record.updatedAt).toISOString(),
      ];

      // Escape commas and quotes in CSV values
      csv += row.map((field) => `"${field}"`).join(',') + '\n';
    });

    // Set headers for CSV download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=weather_records.csv');
    res.status(200).send(csv);
  } catch (error) {
    console.error('Error exporting CSV:', error.message);
    res.status(500).json({ error: 'Failed to export CSV' });
  }
};

/**
 * GET /api/export/json
 * 
 * Exports all weather records as a downloadable JSON file
 */
const exportJSON = async (req, res) => {
  try {
    const records = await Weather.find().sort({ createdAt: -1 });

    if (records.length === 0) {
      return res.status(404).json({ error: 'No weather records found to export' });
    }

    // Set headers for JSON download
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=weather_records.json');
    res.status(200).json({ count: records.length, data: records });
  } catch (error) {
    console.error('Error exporting JSON:', error.message);
    res.status(500).json({ error: 'Failed to export JSON' });
  }
};

module.exports = {
  exportCSV,
  exportJSON,
};
