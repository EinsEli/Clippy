<p align="center">
  <img src=".github/docs/clippy.svg" alt="Clippy logo" width="90" />
</p>

<h1 align="center">Clippy</h1>

<p align="center">
  Easily upload, manage, and share your game clips.
</p>

## 📎 What is Clippy?

Clippy is a modern web app that helps you upload clips to cloud storage, organize them through a dashboard, and share them easily to Discord.

### Features

- Upload and manage clips from a modern and responsive dashboard with light and dark mode.
- Share clips through direct public URLs.
- Integrate with Discord to bypass Discord's file size limit.
- User and admin roles for better control and moderation.

---

## 📦 Installation and Deployment

### Docker

Clippy can be easily deployed with Docker.

1. Clone this repository, or download the [`docker-compose.yaml`](./docker/docker-compose.yaml) file.
2. Fill out and change the environment variables.
3. Run:

```bash
docker-compose up -d
```

#### Environment Variables

| Variable                   | Description                                                                                      |
| -------------------------- | ------------------------------------------------------------------------------------------------ |
| `DATABASE_URL`             | Connection URL for the database.                                                                 |
| `AUTH_URL`                 | Base URL for the application and authentication.                                                 |
| `AUTH_SECRET`              | Secret key for authentication (generate one with `openssl rand -base64 32`).                     |
| `GOOGLE_CLIENT_ID`         | Client ID for the Google OAuth2.0 client.                                                        |
| `GOOGLE_CLIENT_SECRET`     | Client secret for the Google OAuth2.0 client.                                                    |
| `GOOGLE_REFRESH_TOKEN`     | The refresh token for the Google OAuth2.0 client (can be obtained in the Clippy admin settings). |
| `DISCORD_CLIENT_ID`        | Client ID for the Discord OAuth2.0 client.                                                       |
| `DISCORD_CLIENT_SECRET`    | Client secret for the Discord OAuth2.0 client.                                                   |
| `DISCORD_BOT_TOKEN`        | Bot token for the Discord bot.                                                                   |
| `DISCORD_CLIPS_CHANNEL_ID` | ID of the channel where clips will be posted.                                                    |
| `STEAMGRIDDB_API_KEY`      | API key for the [SteamGridDB API](https://www.steamgriddb.com/api).                              |
| `CLIPPY_FOLDER_NAME`       | Name of the Google Drive folder where clips will be stored.                                      |
| `CLIPPY_ADMIN_EMAIL`       | Email of the admin user.                                                                         |
| `CLIPPY_ADMIN_HASH`        | Argon2 hash of the admin user's password.                                                        |

---

### 📸 Screenshots

<table>
  <tr>
    <td align="center">
      <img src=".github/docs/sign-in-dark.png" alt="Sign in (Dark)" width="300" style="border-radius:6px"/><br/>
      <sub>Sign in (Dark)</sub>
    </td>
    <td align="center">
      <img src=".github/docs/sign-in-light.png" alt="Sign in (Light)" width="300" style="border-radius:6px"/><br/>
      <sub>Sign in (Light)</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src=".github/docs/upload-clip-dark.png" alt="Upload Clip (Dark)" width="300" style="border-radius:6px"/><br/>
      <sub>Upload Clip (Dark)</sub>
    </td>
    <td align="center">
      <img src=".github/docs/upload-clip-light.png" alt="Upload Clip (Light)" width="300" style="border-radius:6px"/><br/>
      <sub>Upload Clip (Light)</sub>
    </td>
  </tr>
</table>

---

## 🔧 Technologies

Below are some of the technologies used in Clippy.

- **Frontend:** Next.js
- **Database & ORM:** Prisma
- **Authentication:** Better Auth
- **UI:** shadcn/ui + Tailwind CSS v4.0
- **Animation:** Motion
- **State Management:** Jotai
