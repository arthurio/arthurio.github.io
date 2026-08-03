# arthurio.github.io

Personal portfolio site built with Astro 6 and Tailwind CSS v4.

## Tech Stack

- [Astro 6](https://astro.build/) -- static site framework
- [Tailwind CSS v4](https://tailwindcss.com/) -- utility-first CSS
- Node.js 24 -- runtime
- GitHub Actions -- CI/CD and deployment

## Prerequisites

Node.js 24 LTS is required. The repository includes an `.nvmrc` file, so if you
use nvm you can run:

```sh
nvm use
```

## Getting Started

```sh
git clone https://github.com/arthurio/arthurio.github.io.git
cd arthurio.github.io
npm install
npm run dev
```

The dev server starts at **http://localhost:4321**.

## Available Scripts

| Command           | Description                        |
| ----------------- | ---------------------------------- |
| `npm run dev`     | Start development server           |
| `npm run build`   | Build for production                |
| `npm run preview` | Preview production build locally    |
| `npm test`        | Run Playwright E2E tests            |

## Project Structure

```
src/
  components/   -- reusable UI components
  layouts/      -- page layouts (e.g. BaseLayout.astro)
  pages/        -- file-based routing; each .astro file becomes a page
  styles/       -- global stylesheets
public/         -- static assets served as-is (favicon, images)
```

## Deployment

The site deploys automatically via GitHub Actions on every push to the `main`
branch. The workflow lives in `.github/workflows/deploy.yml`.

To enable deployment, set the GitHub Pages source to **GitHub Actions** in the
repository settings under **Settings > Pages > Build and deployment > Source**.
