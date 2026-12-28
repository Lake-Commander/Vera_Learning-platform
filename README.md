# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
    npx expo start
   ```

## API backend

The Expo app is the client. The Supabase PostgreSQL API is a separate Next.js
app in `backend/`, in this same repository.

1. Install backend dependencies:

   ```bash
   npm --prefix backend install
   ```

2. Configure `backend/.env.local` using the variables in
   `backend/.env.example` for Supabase
   PostgreSQL/Auth and Paystack. Create the public Supabase Storage `avatars`
   bucket and policies using the instructions in `backend/README.md`. Set the
   Supabase project URL and public anon key from `.env.example` in the root
   `.env` for Expo; keep database credentials on the backend only.
   For password recovery, add `myapp://reset-password` and
   `https://www.fanavera.com/reset-password` to Supabase Auth's allowed redirect
   URLs; allow the Expo development callback URL when testing locally.
3. Start the API in one terminal:

   ```bash
   npm run backend:dev
   ```

4. Start Expo in another terminal:

   ```bash
   npm start
   ```

The API health check is at `http://localhost:3001/api/v1/health`. For a phone
on the same Wi-Fi, set `EXPO_PUBLIC_API_URL` in the project-root `.env` to
`http://<your-computer-LAN-IP>:3001/api/v1`. Use `http://localhost:3001/api/v1`
for a browser running on the same computer. Set `EXPO_PUBLIC_CURRENCY` in the
same file to the currency code configured as `PAYSTACK_CURRENCY` in
`backend/.env.local`.

See [`backend/README.md`](./backend/README.md) for the Prisma schema, Supabase
setup, study APIs, and Paystack webhook. Create Tracks, Subjects, Topics, and
Items in PostgreSQL before content appears. Course prices are stored in the
major units of the `PAYSTACK_CURRENCY` selected by the backend.

## Vercel web hosting

The Expo Web client is deployed as a static single-page app from the repository
root (`npm run build:web`, output `dist`). The Next.js API is a separate Vercel
project rooted at `backend/`. The frontend project serves the app at
`www.fanavera.com` (`fanavera.com` redirects there) and rewrites `/api/*` to
`https://api.fanavera.com/api/*`, so Expo uses
`EXPO_PUBLIC_API_URL=https://www.fanavera.com/api/v1`. The backend project
serves `api.fanavera.com`; its Cloudflare `api` record must be a DNS-only CNAME
to the target Vercel gives for that domain. Keep the apex and `www` domains
assigned to the frontend project. The browser homepage uses
`app/index.web.tsx` and is intentionally separate from the native app entry in
`app/index.tsx`. The root project proxies `/blog` and `/offers` to their backend
pages.

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.