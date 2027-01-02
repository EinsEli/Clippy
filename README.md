<div align="center">
	<img height="100" src=".github/docs/clippy.svg" alt="Clippy logo" />
	<h1>Clippy</h1>
	<img src=".github/docs/divider.png" alt="" />
</div>

Upload, manage and share your game clips. Clippy stores them in Google Drive and posts them to Discord, without Discord's file size limit.

![Upload page of Clippy](.github/docs/upload-clip-dark.png)

## ✨ Features

- **Library:** Manage your clips in a dashboard and assign them to games.
- **Sharing:** Give each clip a public link or send it to a Discord channel.
- **Roles:** Admins manage users and all clips.

## 🛠️ Tech Stack

- **Framework:** [Next.js](https://nextjs.org)
- **UI:** [shadcn/ui](https://ui.shadcn.com)
- **Database:** [PostgreSQL](https://www.postgresql.org) with [Prisma](https://www.prisma.io)
- **Login:** [Better Auth](https://www.better-auth.com)
- **Storage:** [Google Drive API](https://developers.google.com/workspace/drive)

## 🚀 Getting Started

Requires Node.js 22 or newer, Docker and a Google OAuth client with the redirect URI `http://localhost:3000/api/auth/google`.

1. Copy `.env.example` to `.env` and fill in the values. Leave `GOOGLE_REFRESH_TOKEN` empty for now.
2. Install, and create the value for `CLIPPY_ADMIN_HASH` from your password:

   ```bash
   npm install
   node -e "require('argon2').hash('<password>').then(console.log)"
   ```

3. Start the database, migrate, create the admin and start the app:

   ```bash
   docker compose -f docker/docker-compose.yaml up -d --wait
   npm run prisma:migrate
   npm run prisma:seed
   npm run dev
   ```

4. Sign in at [http://localhost:3000](http://localhost:3000), connect Google Drive in the admin settings under **Authentication** and copy the token to `GOOGLE_REFRESH_TOKEN`. Then restart the app.

Accounts can't be registered. Users sign in with Discord, for which `/api/auth/callback/discord` has to be set as a redirect URI. **Uploaded clips can be viewed by anyone who has the link.**

## 📦 Deployment

The image `ghcr.io/einseli/clippy:latest` contains only the app on port 3000 and needs a PostgreSQL database. It applies migrations on start, but doesn't create the admin. Run `npm run prisma:seed` once with the `DATABASE_URL` of the deployment.

Set `AUTH_URL` to the public address and add the matching redirect URIs at Google and Discord.

On Vercel, the script `vercel-build` applies migrations and creates the admin.
