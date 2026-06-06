# CineApp

## Description

CineApp is a *Single Page Application (SPA)* to book cinema tickets. Users can browse
the available showtimes and book tickets, while administrators can manage the showtimes
and all the reservations. The app uses authentication, roles (admin and user), session
persistence and CRUD operations against a mock API made with json-server.



## Technologies used

- JavaScript 
- Vite 
- Bootstrap 5 
- json-server 
- Fetch API

## Installation

You need Node.js installed. Then run:

```bash
npm install
```

## Running the project

This app uses a single command that starts both the API and the web server:

```bash
npm start
```

It opens the app on http://localhost:5173 and the API runs on http://localhost:3000.

(You can also run them separately with `npm run api` and `npm run dev`.)

## Running json-server

The `npm run api` script runs:

```bash
json-server --watch db.json --port 3000
```

The data is stored in `db.json` with three resources: `usuarios`, `funciones` and `reservas`.

## Test users

| Role  | Email           | Password |
| ----- | --------------- | -------- |
| Admin | admin@cine.com  | admin123 |
| User  | ana@cine.com    | user123  |
| User  | sofia@cine.com  | user123  |

## Project structure

```
.
├── index.html
├── db.json
├── package.json
├── vite.config.js
├── README.MD
└── src/
    ├── main.js              # starts the app
    ├── api.js              # all the fetch calls
    ├── auth.js             # login and session
    ├── router.js           # hash router and navbar
    ├── styles.css         
    └── pages/
        ├── login.js
        ├── cartelera.js     # showtimes + booking (user)
        ├── misReservas.js   # user reservations
        ├── adminFunciones.js# functions CRUD (admin)
        └── adminReservas.js # all reservations (admin)
```

## Role permissions

### Admin

- See all the reservations and approve, cancel or delete them.
- Create, edit and delete functions.

### User

- Browse the available showtimes.
- Book tickets for a function.
- See only their own reservations.
- Edit their own active reservations.
- Cancel their own reservations.

Users cannot manage functions and cannot see other users' reservations. The permissions
are checked in `src/router.js` before showing each page.


## Technical decisions

- I used Vite because it simplifies project execution and compilation.
- The code is divided into small files (API, authentication, router, and one file per page) for easier understanding.
- Each page has a `render()` function that returns the HTML and an `init()` function that adds the events. This keeps the structure simple and repeatable for each page.
- The session is saved in localStorage, so it persists after the page refreshes and is deleted when the session ends.
- I used Bootstrap for the design and added a custom pink theme in `styles.css`.
- Available seats are updated with a PATCH function whenever a reservation changes, since the json-server doesn't do this automatically.
