# Hotel Websites

Websites for two **fictional** spa hotels in the Izera Mountains, Poland:

- **Hotel Szron\*\*\*\* Medical & SPA**: family spa and medical hotel
- **Hotel Kwarc\*\*\*\* KUR & SPA**: adults-only spa hotel

**Live demo:** https://nezikl481-lab.github.io/hotel-redesigns/  
**API:** https://hotel-api-f2uo.onrender.com/docs (free hosting: the first request after a pause can take ~30 s)

| Website | Device preview |
|---|---|
| [Hotel Szron](https://nezikl481-lab.github.io/hotel-redesigns/szron/) | [Desktop / tablet / phone](https://nezikl481-lab.github.io/hotel-redesigns/szron/pokaz.html) |
| [Hotel Kwarc](https://nezikl481-lab.github.io/hotel-redesigns/kwarc/) | [Desktop / tablet / phone](https://nezikl481-lab.github.io/hotel-redesigns/kwarc/pokaz.html) |

## Features

- Built from scratch with **HTML5, CSS3 and vanilla JavaScript**, with no frameworks
- **Four languages** (Polish, English, German, Czech) switched on the fly
- Offers and rooms rendered from JavaScript data, with detail panels
- **3D room models** drawn in the browser, photo gallery with a lightbox
- **Responsive** layout for desktop, tablet and mobile
- "Device preview" page that shows each site on several screen sizes
- Connected to my Python backend **[hotel-api](https://github.com/nezikl481-lab/hotel-api)** (FastAPI):
  - offers are loaded from the API (`GET /api/hotels/{hotel}/offers`)
  - "Sprawdź dostępność" and the booking buttons show free rooms and the price for the stay (`GET /availability`)
  - a contact form saves inquiries in the database (`POST /inquiries`); it is turned on only in the local demo, so the public site collects no personal data
  - if the API is offline, the site falls back to its built-in data

## Tech stack

`HTML5` · `CSS3` · `JavaScript (ES6+, fetch API)` · `Python / FastAPI backend` · `GitHub Pages`

## Project structure

```
index.html            landing page with links to both sites
js/config.js          address of the API (local / online)
js/hotel-client.js    connects the sites to the API
szron/                Hotel Szron
  index.html
  pokaz.html          device preview
kwarc/                Hotel Kwarc
  index.html
  pokaz.html
```

## Run locally

Open `index.html` in a browser, or serve the folder:

```
python -m http.server 8000
```

## Note

Both hotels, their names, logos, contacts, prices and the town Srebrnów-Zdrój are **fictional**: this is a portfolio project. Photos come from [Pexels](https://www.pexels.com/license/) (free to use).

---

Author: **Oleksandr Andreichenko**, junior developer in Wrocław · [GitHub](https://github.com/nezikl481-lab)
