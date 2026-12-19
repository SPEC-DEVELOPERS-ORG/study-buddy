# Git Workflow & Collaboration Standard

## Branches
- `main`: Release branch. **Only the Integrator merges into `main`** via a regular merge commit from `staging`.
- `staging`: Integration branch (default branch). All feature PRs target `staging`.
- Feature branches: Created from the latest `staging` (e.g. `feat/auth-and-roles`).

## Daily Developer Flow
1. Start from latest `staging`:
   ```bash
   git switch staging
   git pull origin staging
   git switch -c feat/<your-branch-name>
   ```
2. Commit using conventional commits: `type(scope): description`.
3. Edit **only the folders you own**. Never edit frozen files (`package.json`, `package-lock.json`, `backend/prisma/**`, `backend/src/app.ts`, `backend/src/index.ts`, `backend/src/config/**`, `*/src/types/**`, `tsconfig.json`, `layout.tsx`, `.env.example`, `docs/**`, `.github/**`, `.coderabbit.yaml`, `README.md`).
4. Never commit `.env` or secrets. Never force-push.
5. Before opening a PR:
   ```bash
   git fetch origin && git merge origin/staging
   ```
   - Backend: `npm run lint && npm run typecheck && npm test && npm run build`
   - Frontend / Dashboard: `npm run lint && npm run typecheck && npm test && npm run build`
6. Open PR into `staging` using the PR template. Do not merge it yourself.
7. After the Integrator posts `staging updated - <branch> merged`, merge `origin/staging` into your branch:
   - Never hand-merge `package-lock.json`: run `git checkout origin/staging -- <app>/package-lock.json` and `npm install`.

## Merge Order
1. `feat/auth-and-roles` (B1 Mkiyas)
2. `feat/shared-ui-and-auth-pages` (F1 Jennifer)
3. `feat/subjects-and-materials` (B2 Natnael)
4. `feat/young-learner-content` (B4 Hanamariam)
5. `feat/gemini-study-modes` (B3 Samrawit)
6. `feat/student-study-tools` (F2 Ephrata)
7. `feat/young-learner-ui` (F3 Hanna)
8. `feat/admin-and-parent-pages` (F1 Jennifer)
