// Where the Python backend (hotel-api) runs.
// Locally: uvicorn on port 8000. Online: the Render service.
window.HOTEL_API_URL = ["localhost", "127.0.0.1"].includes(location.hostname)
  ? "http://localhost:8000"
  : "https://hotel-api-nezikl481.onrender.com";
