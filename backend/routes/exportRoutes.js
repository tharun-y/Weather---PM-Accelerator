const express = require('express');
const router = express.Router();
const { exportCSV, exportJSON } = require('../controllers/exportController');

/**
 * Export Routes
 * 
 * GET /api/export/csv  - Export weather records as CSV
 * GET /api/export/json - Export weather records as JSON
 */

router.get('/csv', exportCSV);
router.get('/json', exportJSON);

module.exports = router;
