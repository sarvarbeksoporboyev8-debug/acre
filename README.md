# ACRE Frontend

ACRE is a frontend portfolio version of a risk assessment and compliance workflow app. It shows the product UI, routing, interaction patterns, responsive shell, dashboard, document review, questionnaire flow, reports, admin screens, and shared design system.

Backend functions, production deployment configuration, database bindings, and private operational code are intentionally omitted from this public repository.

## Highlights

- App shell with dashboard, document review, function registry, questionnaire flow, report screens, admin screens, and responsive navigation.
- Shared UI primitives, loading states, error boundaries, toast provider, auth guard, and async data hooks.
- Design rules captured in `DESIGN.md`.

## Tech Stack

- Next.js App Router
- React + TypeScript
- Tailwind CSS

## Local Development

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Useful Commands

```bash
pnpm build
pnpm lint
```

## Project Structure

- `src/app` - application routes and screens
- `src/components` - app shell, providers, and UI components
- `src/hooks` - shared interaction/data hooks
- `src/lib` - API and questionnaire data utilities
