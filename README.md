# Study Buddy

A study companion that helps students learn together, stay motivated, and track their progress.

## Overview

Study Buddy supports more effective and collaborative studying:

- **Study groups** — find partners and form groups by subject or goal.
- **Sessions & planning** — schedule study sessions and set goals.
- **Shared resources** — notes, flashcards, and materials in one place.
- **Progress tracking** — stay accountable and measure improvement.

## Status

🚧 Early development — structure and features are being defined.

## Getting Started

Setup and usage instructions will be added as the project evolves.

## Maintained by

[SPEC Developers](https://github.com/SPEC-DEVELOPERS-ORG)

## Project Structure

This project is organized as a monorepo with three applications sharing **one** centralized backend:

```
study-buddy/
├── backend/     # Database, auth, shared services, APIs, core business logic (single source of truth)
├── dashboard/   # Admin dashboard — own env config, administrative operations
└── frontend/    # User-facing app — user interactions and role-based access control (RBAC)
```

> **Important:** The dashboard and frontend both connect to the **same** backend. Do not create separate backends for them.

Mentors initialize each of the three applications and keep the implementation clean.
