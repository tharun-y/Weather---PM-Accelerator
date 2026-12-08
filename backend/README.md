# Weather App Backend - Technical Assessment

A simple, clean backend API for a Weather App built with Node.js, Express, MongoDB, and OpenWeatherMap API.

## 📋 Project Overview

This backend demonstrates:
- **CRUD Operations** - Create, Read, Update, Delete weather records
- **External API Integration** - OpenWeatherMap for current weather and forecasts
- **Data Persistence** - MongoDB with Mongoose ODM
- **Input Validation** - Proper error handling and validation
- **Data Export** - CSV and JSON export functionality
- **Google Maps Integration** - Direct map links for locations

## 🛠️ Technologies Used

- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **Axios** - HTTP client for API requests
- **dotenv** - Environment variable management
- **CORS** - Cross-origin resource sharing

## 📁 Folder Structure

```
backend/
├── config/
│   └── db.js                 # MongoDB connection
├── controllers/
│   ├── weatherController.js  # Weather CRUD operations
│   └── exportController.js   # CSV and JSON export
├── models/
│   └── Weather.js            # Mongoose schema
├── routes/
│   ├── weatherRoutes.js      # Weather API routes
│   └── exportRoutes.js       # Export API routes
├── .env                      # Environment variables (create this)
├── .env.example              # Example environment file
├── .gitignore                # Git ignore rules
├── server.js                 # Main server file
├── package.json              # Dependencies
└── README.md                 # This file
```

## 🚀 Installation Steps

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Set Up Environment Variables

Create a `.env` file in the `backend` folder:

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
OPENWEATHER_API_KEY=your_openweather_api_key
```

**Get your API keys:**
- MongoDB: Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- OpenWeatherMap: Sign up at [OpenWeatherMap](https://openweathermap.org/api) and get a free API key

### 3. Run the Server

**Development mode (with auto-restart):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start at `http://localhost:5000`

## 📡 API Endpoints

### 1. Get Current Weather

**Endpoint:** `GET /api/weather/current?location=<location>`

**Description:** Fetch current weather for any city, town, postal code, or GPS coordinates.

**Examples:**

```bash
# Using city name
GET http://localhost:5000/api/weather/current?location=London

# Using GPS coordinates
GET http://localhost:5000/api/weather/current?location=51.5074,-0.1278
```

**Response:**
```json
{
  "location": "London",
  "country": "GB",
  "latitude": 51.5074,
  "longitude": -0.1278,
  "temperature": 15.3,
  "feelsLike": 14.2,
  "humidity": 72,
  "description": "clear sky",
  "windSpeed": 3.5,
  "icon": "01d",
  "iconUrl": "https://openweathermap.org/img/wn/01d@2x.png",
  "mapsUrl": "https://www.google.com/maps?q=51.5074,-0.1278"
}
```

---

### 2. Create Weather Record

**Endpoint:** `POST /api/weather`

**Description:** Create a new weather forecast record. Fetches 5-day forecast and saves to MongoDB.

**Request Body:**
```json
{
  "location": "New York",
  "startDate": "2026-12-09",
  "endDate": "2026-12-11"
}
```

**Important Notes:**
- OpenWeatherMap provides forecast data for the next 5 days only
- Historical weather data is NOT supported
- Dates must be within the next 5 days
- startDate must be before or equal to endDate

**Response:**
```json
{
  "message": "Weather record created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "location": "New York",
    "country": "US",
    "latitude": 40.7128,
    "longitude": -74.0060,
    "startDate": "2026-12-09T00:00:00.000Z",
    "endDate": "2026-12-11T00:00:00.000Z",
    "forecastData": [
      {
        "date": "2026-12-09T12:00:00.000Z",
        "temperature": 8.5,
        "feelsLike": 6.2,
        "humidity": 65,
        "description": "light rain",
        "windSpeed": 4.1,
        "icon": "10d"
      }
    ],
    "createdAt": "2026-12-08T10:30:00.000Z",
    "updatedAt": "2026-12-08T10:30:00.000Z"
  }
}
```

---

### 3. Get All Weather Records

**Endpoint:** `GET /api/weather`

**Description:** Retrieve all saved weather records from MongoDB.

**Response:**
```json
{
  "count": 2,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "location": "New York",
      "country": "US",
      "latitude": 40.7128,
      "longitude": -74.0060,
      "startDate": "2026-12-09T00:00:00.000Z",
      "endDate": "2026-12-11T00:00:00.000Z",
      "forecastData": [...],
      "createdAt": "2026-12-08T10:30:00.000Z",
      "updatedAt": "2026-12-08T10:30:00.000Z"
    }
  ]
}
```

---

### 4. Get Weather Record by ID

**Endpoint:** `GET /api/weather/:id`

**Description:** Retrieve a single weather record using its MongoDB ID.

**Example:**
```bash
GET http://localhost:5000/api/weather/507f1f77bcf86cd799439011
```

**Response:**
```json
{
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "location": "New York",
    ...
  }
}
```

---

### 5. Update Weather Record

**Endpoint:** `PUT /api/weather/:id`

**Description:** Update an existing weather record. Re-fetches forecast data with new parameters.

**Request Body (all fields optional):**
```json
{
  "location": "Boston",
  "startDate": "2026-12-10",
  "endDate": "2026-12-12"
}
```

**Response:**
```json
{
  "message": "Weather record updated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "location": "Boston",
    ...
  }
}
```

---

### 6. Delete Weather Record

**Endpoint:** `DELETE /api/weather/:id`

**Description:** Delete a weather record from MongoDB.

**Example:**
```bash
DELETE http://localhost:5000/api/weather/507f1f77bcf86cd799439011
```

**Response:**
```json
{
  "message": "Weather record deleted successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "location": "New York",
    ...
  }
}
```

---

### 7. Export as CSV

**Endpoint:** `GET /api/export/csv`

**Description:** Download all weather records as a CSV file.

**Example:**
```bash
GET http://localhost:5000/api/export/csv
```

**Response:** Downloads `weather_records.csv` containing:
```
ID,Location,Country,Latitude,Longitude,Start Date,End Date,Forecast Count,Created At,Updated At
"507f1f77bcf86cd799439011","New York","US","40.7128","-74.0060","2026-12-09","2026-12-11","10","2026-12-08T10:30:00.000Z","2026-12-08T10:30:00.000Z"
```

---

### 8. Export as JSON

**Endpoint:** `GET /api/export/json`

**Description:** Download all weather records as a JSON file.

**Example:**
```bash
GET http://localhost:5000/api/export/json
```

**Response:** Downloads `weather_records.json`

---

## 🧪 Testing with Postman

1. **Install Postman**: Download from [postman.com](https://www.postman.com/downloads/)

2. **Test Current Weather:**
   - Method: GET
   - URL: `http://localhost:5000/api/weather/current?location=Paris`
   - Click Send

3. **Test Create Record:**
   - Method: POST
   - URL: `http://localhost:5000/api/weather`
   - Body → raw → JSON:
   ```json
   {
     "location": "Tokyo",
     "startDate": "2026-12-09",
     "endDate": "2026-12-11"
   }
   ```
   - Click Send

4. **Test Get All Records:**
   - Method: GET
   - URL: `http://localhost:5000/api/weather`
   - Click Send

5. **Test Update Record:**
   - Method: PUT
   - URL: `http://localhost:5000/api/weather/<paste_id_here>`
   - Body → raw → JSON:
   ```json
   {
     "location": "Osaka"
   }
   ```
   - Click Send

6. **Test Delete Record:**
   - Method: DELETE
   - URL: `http://localhost:5000/api/weather/<paste_id_here>`
   - Click Send

7. **Test CSV Export:**
   - Method: GET
   - URL: `http://localhost:5000/api/export/csv`
   - Click Send → Save Response → Save to File

---

## 🌐 External API Integrations

### OpenWeatherMap API

**What it does:**
- Resolves location names to GPS coordinates
- Fetches current weather data
- Provides 5-day weather forecasts at 3-hour intervals

**APIs Used:**
- Geocoding API: Converts city names to coordinates
- Current Weather API: Gets current conditions
- 5-Day Forecast API: Gets upcoming weather

### Google Maps Integration

**What it does:**
- Returns a direct link to view the location on Google Maps
- Format: `https://www.google.com/maps?q=<latitude>,<longitude>`

**Example:** `https://www.google.com/maps?q=51.5074,-0.1278`

---

## ⚠️ Error Handling

The API handles these errors gracefully:

| Error | Status Code | Response |
|-------|-------------|----------|
| Missing location parameter | 400 | `{ "error": "Location is required" }` |
| Invalid date format | 400 | `{ "error": "Invalid date format" }` |
| Start date after end date | 400 | `{ "error": "Start date cannot be after end date" }` |
| Historical data request | 400 | `{ "error": "Historical weather data is not supported" }` |
| Location not found | 404 | `{ "error": "Location not found" }` |
| Invalid MongoDB ID | 400 | `{ "error": "Invalid record ID format" }` |
| Record not found | 404 | `{ "error": "Weather record not found" }` |
| Invalid API key | 401 | `{ "error": "Invalid API key" }` |
| MongoDB connection failure | 500 | Server logs error and exits |
| External API failure | 500 | `{ "error": "Failed to fetch weather data" }` |

---

## 🎯 Key Features Explained

### CRUD Operations
- **Create:** Save weather forecasts to MongoDB
- **Read:** Retrieve all records or a specific record by ID
- **Update:** Modify location or date range and refresh forecast
- **Delete:** Remove records from the database

### Date Validation
- Ensures startDate ≤ endDate
- Prevents historical data requests (OpenWeatherMap limitation)
- Restricts forecasts to the next 5 days

### Location Resolution
- Accepts city names, postal codes, or GPS coordinates
- Uses OpenWeatherMap Geocoding API for location lookup
- Returns latitude, longitude, and country code

### Data Export
- **CSV:** Simple comma-separated format for Excel
- **JSON:** Complete data export for programmatic use

---

## 🧑‍💻 Interview Talking Points

### Why Node.js and Express?
- Fast, lightweight, and beginner-friendly
- Large ecosystem of packages
- Non-blocking I/O for handling API requests efficiently

### Why MongoDB?
- Flexible schema for storing varying forecast data
- Easy to work with JSON-like documents
- Mongoose provides schema validation

### Why OpenWeatherMap?
- Free tier available
- Well-documented API
- Provides geocoding, current weather, and forecasts

### Design Decisions
- **Separation of concerns:** Routes → Controllers → Models
- **Async/await:** Clean, readable asynchronous code
- **Try/catch blocks:** Proper error handling at every step
- **Input validation:** Prevents invalid data from reaching the database
- **No hardcoded values:** API keys stored in .env

---

## 🔒 Security Best Practices

- API keys stored in `.env` (never committed to GitHub)
- Input validation on all endpoints
- Error messages don't expose sensitive data
- MongoDB IDs validated before queries
- CORS enabled for controlled frontend access

---

## 📌 Limitations

- **Forecast range:** Limited to 5 days (OpenWeatherMap free tier)
- **Historical data:** Not supported by this API
- **Authentication:** Not implemented (this is a demo project)
- **Rate limiting:** Not implemented
- **YouTube integration:** Not included (optional requirement)

---

## 🛠️ Troubleshooting

**Server won't start:**
- Check if MongoDB connection string is correct in `.env`
- Ensure port 5000 is not already in use

**Location not found:**
- Verify the location name spelling
- Try using a major city name or GPS coordinates

**Invalid API key:**
- Confirm OpenWeatherMap API key is active
- Wait a few minutes after creating a new key (activation delay)

**No forecast data returned:**
- Ensure your date range is within the next 5 days
- Check startDate and endDate format: `YYYY-MM-DD`

---

## 📝 License

This project is for educational purposes as part of a technical assessment.

---

## 👨‍💻 Author

Built for PM Accelerator Tech Assessment

---

## ✅ Checklist for Interview

- [x] CRUD operations implemented
- [x] External API integration (OpenWeatherMap)
- [x] Data persistence (MongoDB)
- [x] Input validation
- [x] Error handling
- [x] CSV export
- [x] JSON export
- [x] Google Maps links
- [x] Clean, readable code
- [x] Well-documented API

**Good luck with your interview!** 🚀
