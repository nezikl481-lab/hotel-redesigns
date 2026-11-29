# Hotel Website Redesigns

Concept redesigns of two spa hotel websites in Świeradów-Zdrój, Poland:

- **Hotel Buczyński\*\*\*\* Medical & SPA**
- **Park Hotel\*\*\*\* KUR & SPA**

**Live demo:** https://nezikl481-lab.github.io/hotel-redesigns/  
**API:** https://hotel-api-f2uo.onrender.com/docs (free hosting: the first request after a pause can take ~30 s)

| Website | Device preview |
|---|---|
| [Hotel Buczyński](https://nezikl481-lab.github.io/hotel-redesigns/buczynski/) | [Desktop / tablet / phone](https://nezikl481-lab.github.io/hotel-redesigns/buczynski/pokaz.html) |
| [Park Hotel](https://nezikl481-lab.github.io/hotel-redesigns/park-hotel/) | [Desktop / tablet / phone](https://nezikl481-lab.github.io/hotel-redesigns/park-hotel/pokaz.html) |

## Features

- Built from scratch with **HTML5, CSS3 and vanilla JavaScript**, with no frameworks
- **Four languages** (Polish, English, German, Czech) switched on the fly
- Offers and rooms rendered from JavaScript data, with detail panels
- Photo gallery with a lightbox
- **Responsive** layout for desktop, tablet and mobile
- "Device preview" page that shows each site on several screen sizes

- Connected to my Python backend **[hotel-api](https://github.com/nezikl481-lab/hotel-api)** (FastAPI):
  - offers are loaded from the API (`GET /api/hotels/{hotel}/offers`)
  - "Sprawdź dostępność" shows free rooms and the price for the stay (`GET /availability`)
  - e-mail buttons open a contact form that is saved in the database (`POST /inquiries`); this demo form runs only locally, on the public site the buttons keep the hotel's real e-mail links so no visitor data is collected
  - if the API is offline, the site falls back to its built-in data

## Tech stack

`HTML5` · `CSS3` · `JavaScript (ES6+, fetch API)` · `Python / FastAPI backend` · `GitHub Pages`

## Project structure

```
index.html            landing page with links to both sites
js/config.js          address of the API (local / online)
js/hotel-client.js    connects the sites to the API
buczynski/            Hotel Buczyński concept
  index.html
  pokaz.html          device preview
park-hotel/           Park Hotel concept
  index.html
  pokaz.html
```

## Run locally

Open `index.html` in a browser, or serve the folder:

```
python -m http.server 8000
```

## Disclaimer

This is a **portfolio concept project**, not the hotels' official website. Online booking is turned off in this copy, and every booking button opens the official site. Hotel names, logos and photos belong to their owners.

Official websites: [hotelbuczynski.com](https://www.hotelbuczynski.com) · [parkhotel.pl](https://www.parkhotel.pl)

---

Author: **Oleksandr Andreichenko**, junior developer in Wrocław · [GitHub](https://github.com/nezikl481-lab)
