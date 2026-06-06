# CineApp

## Description

CineApp is a Single Page Application (SPA) to book cinema tickets. Users can browse
the available showtimes and book tickets, while administrators can manage the showtimes
and all the reservations. The app uses authentication, roles (admin and user), session
persistence and CRUD operations against a mock API made with json-server.

This project was built as the deliverable for the JavaScript module test (`practicaJS.txt`),
covering the mandatory requirements.

## Technologies used

- JavaScript (Vanilla JS, ES Modules)
- Vite (dev server and build)
- Bootstrap 5 (with a custom pink theme)
- json-server (fake REST API)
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
└── src/
    ├── main.js              # starts the app
    ├── api.js              # all the fetch calls
    ├── auth.js             # login and session
    ├── router.js           # hash router and navbar
    ├── styles.css          # pink theme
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

## Business rules

- You cannot book more tickets than the available seats.
- A cancelled function cannot receive new reservations.
- A user can only modify active (not cancelled) reservations.
- Cancelled reservations cannot be reactivated.
- The admin can manage any reservation.
- The available seats are updated automatically when a reservation is created,
  edited or cancelled.

## Technical decisions

- I used Vanilla JS with Vite because the test asks for Vanilla JS and Vite makes it
  easy to run and build the project.
- The code is split into small files (api, auth, router and one file per page) so it is
  easier to understand.
- Each page has a `render()` function that returns the HTML and an `init()` function
  that adds the events. This keeps the structure simple and repeated for every page.
- The session is saved in localStorage so it stays after refreshing the page, and it is
  removed on logout.
- I used Bootstrap for the layout and added a custom pink theme in `styles.css`.
- The available seats are updated with a PATCH to the function every time a reservation
  changes, because json-server does not do it automatically.
