# Library client

    npm install
    npm run dev

Set `VITE_API_URL` in `.env` to your NestJS backend. The backend needs CORS enabled
(`app.enableCors()`) for the Vite dev origin.

Endpoints used: `GET /books?genreId=&search=`, `GET /books/:id`, `GET /genres`.

Also used: `POST /auth/login`, `POST /auth/register` (returns `accessToken` and `user`).

Not in the backend yet (the UI handles their absence): `GET /spaces`, `POST /bookings`
(JWT required), `POST /borrow-requests` (JWT required).
