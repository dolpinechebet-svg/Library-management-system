# Library client

    npm install
    npm run dev

Set `VITE_API_URL` in `.env` to your NestJS backend. The backend needs CORS enabled
(`app.enableCors()`) for the Vite dev origin.

Endpoints used: `GET /books?genreId=&search=`, `GET /books/:id`, `GET /genres`.
