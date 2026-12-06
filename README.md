# Codient

Codient is a full-stack blogging and portfolio platform. The repository contains a React client and an Express API.

## Project structure

```text
api/    Express, TypeScript, TypeORM backend
web/    React, Vite frontend
```

## Features

- Responsive React interface and content dashboard
- Blog posts, categories, authentication, and user management
- Project portfolio management
- TypeORM with PostgreSQL, migrations, and seeders
- JWT authentication, InversifyJS dependency injection, and request validation
- Google Analytics 4 and ImageKit integrations

## Requirements

- Node.js 20 or later
- pnpm 12.11.2
- PostgreSQL 13 or later
- Docker (optional)

## Getting started

Install dependencies from the repository root:

```bash
pnpm install
```

Create local environment files from the examples, then configure the values:

```powershell
Copy-Item api\.env.example api\.env
Copy-Item web\.env.example web\.env
```

Start both development servers:

```bash
pnpm dev
```

To start only one application:

```bash
pnpm --filter @codient/api dev
pnpm --filter @codient/web dev
```

The API uses port `8000` by default. The web app uses Vite's default development port.

## Common commands

Run these commands from the repository root:

| Command             | Description                           |
| ------------------- | ------------------------------------- |
| `pnpm build`        | Build both applications               |
| `pnpm lint`         | Run both applications' linters        |
| `pnpm format`       | Format both applications              |
| `pnpm format:check` | Check formatting in both applications |

Husky runs `pnpm lint` before each commit.

Database commands can be run for the API workspace:

```bash
pnpm --filter @codient/api migration:up
pnpm --filter @codient/api seed:up
```

## API endpoints

The API is served under `/api`:

- Authentication: `/auth/register`, `/auth/login`, `/auth/refresh-token`, `/auth/change-password`
- Posts: `/posts`
- Categories: `/categories`
- Projects: `/projects`
- Users: `/users`

See the controllers under `api/src/controllers` for route details and permissions.

## Screenshots

![Home page](web/assets/home.png)

![Dashboard](web/assets/dashboard.png)

![Blog interface](web/assets/blog.png)

![Resume interface](web/assets/resume.png)

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).
