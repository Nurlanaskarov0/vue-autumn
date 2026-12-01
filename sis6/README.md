# SIS 6 · Taskly with token authentication

This version adds sign-in to the SIS 5 task manager. The board, list, task editor, filters and device-local task storage work as before.

## Run locally

Use Node.js 22.12 or later. From the repository root, run

```sh
cd sis6
npm ci
npm run dev
```

Open the local URL printed by Vite. Use **student** as the username and **taskly-demo** as the password. This account is shared for grading.

## Try the protected route

1. Open `/#/tasks` while signed out. Vue Router takes you to the sign-in form.
2. Sign in, create a task and refresh. The server validates the saved token and the task stays on the board.
3. Select **Sign out**, then visit `/#/tasks` again. The form appears and the previous token is invalid.

## How it works

The Pinia store in `src/stores/auth.js` handles login, restoration and logout. Only the opaque session token is saved under `sis6-taskly-token` in localStorage. The router checks that token with the local API before opening the board.

The development and preview servers both run the authentication API in `server/auth.js`. It issues random tokens, expires them after one hour and revokes them on logout. Restarting the server closes all sessions. Tasks remain in the original SIS 5 browser storage for that origin. The shared demo account is intended for local coursework.

## Check the project

```sh
npm test
npm run build
npm run preview
```

Use the preview server to run the build with its API. A static file host alone cannot handle the login requests.
