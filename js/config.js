// Where the Python backend (hotel-api) runs.
// Locally: uvicorn on port 8000. Online: the Render service.
const isLocal = ["localhost", "127.0.0.1"].includes(location.hostname);
window.HOTEL_API_URL = isLocal
  ? "http://localhost:8000"
  : "https://hotel-api-f2uo.onrender.com";

// The demo contact form saves names and e-mails, so it is turned on only locally.
// On the public site visitors could take it for the real hotel and leave real personal data;
// there the e-mail buttons keep their normal mailto: links to the hotel.
window.HOTEL_DEMO_FORM = isLocal;
