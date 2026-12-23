# Portfolio contact inbox setup

The contact form and admin inbox use the API server and PostgreSQL database. The admin message endpoints require `ADMIN_API_KEY`; do not commit this value or put it in a `VITE_*` variable.

## Configure the database

Set `DATABASE_URL` in the environment used by the API server, then apply the schema:

```sh
pnpm --filter @workspace/db run push
```

If the `contacts` table is already deployed, the only new column is `is_read`; the equivalent SQL is in `lib/db/migrations/0001_contacts_is_read.sql`.

## Run locally

Set a strong `ADMIN_API_KEY` in the API server environment. For email alerts, also set `GMAIL_USER` and `GMAIL_APP_PASSWORD` (a Gmail app password). Then run the API server on port 3001:

```sh
PORT=3001 pnpm --filter @workspace/api-server run dev
```

Run the portfolio dev server in another terminal. It proxies `/api` to port 3001 by default; set `API_SERVER_URL` if the API runs elsewhere:

```sh
PORT=5001 BASE_PATH=/ API_SERVER_URL=http://localhost:3001 pnpm --filter @workspace/portfolio run dev
```

Open `/admin`, choose **Messages**, and enter the same `ADMIN_API_KEY`. The key stays in session storage for that browser tab. The inbox refreshes every 10 seconds while the admin page is open. Browser desktop notifications require permission; email alerts require the Gmail settings above.
