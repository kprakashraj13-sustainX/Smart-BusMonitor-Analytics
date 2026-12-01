# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

## Running the login backend

The sign-in and registration forms use an Express API with SQLite in local development. From the project folder:

```sh
npm install
npm run dev
```

The development command starts both the Vite website and API. Local accounts are saved in `server/data/auth.sqlite`; the database and `users` table are created automatically from `server/schema.sql`.

### Deploying to Vercel

Vercel runs the API as serverless functions, so production uses managed PostgreSQL rather than a local SQLite file. Create a PostgreSQL database (for example, on Neon), then add these environment variables in the Vercel project settings:

- `DATABASE_URL`: the database provider's PostgreSQL connection string with SSL enabled.
- `SESSION_SECRET`: a private random secret of at least 32 characters.
- `NODE_ENV`: `production`.

The PostgreSQL `users` and persistent login/session tables are created automatically on the first API request. Vercel serves the static frontend from `dist` and the API from `api/[...path].js`.

Production cookies are marked `Secure`, so the site must be served over HTTPS. Keep database credentials only in Vercel's environment settings; never commit them. For a single-server production deployment instead, the regular Node server can continue using SQLite:

```sh
npm run build
# Set NODE_ENV=production and SESSION_SECRET to a private random value (at least 32 characters).
npm start
```

For that single-server setup, keep `server/data/` on persistent storage; it contains the user database and login sessions. Do not commit `.env` or database files.

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
