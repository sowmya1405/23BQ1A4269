# Campus Connect — Notification Portal

A React + TypeScript + Vite demo with an administrator login, notification creation, category filters, and browser-local persistence.

## Run locally

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173/).

## Demo administrator login

- Email: `admin@campus.com`
- Password: `admin123`

## Features

- Login/logout screen
- Administrator dashboard
- Add Placement, Result, and Event notifications
- Filter notifications by category
- Notifications persist in this browser using `localStorage`
- Three sample notifications are loaded on first launch

## Important limitation

This is a frontend demonstration. Login credentials are hard-coded for demonstration and notifications are saved only in the current browser. This is not secure authentication and does not sync data across users or devices. For a real campus deployment, connect a backend with database storage and server-side authentication. Do not put bearer tokens, client secrets, or other credentials in frontend code.
