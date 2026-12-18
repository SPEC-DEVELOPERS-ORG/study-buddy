# JU StudyBuddy API Contract

All endpoints live under `NEXT_PUBLIC_API_URL` (default `http://localhost:4000`).
Browser clients send `credentials: "include"` so the `sb_session` `httpOnly` cookie is attached automatically.

## Error Format

Every error response uses this exact JSON shape:

```json
{
  "error": {
    "code": "STRING_CODE",
    "message": "Human-readable explanation"
  }
}
```

Standard HTTP status codes:
- `400` Validation error (`VALIDATION_ERROR`)
- `401` Not logged in / invalid session (`UNAUTHORIZED`)
- `403` Wrong role or resource not accessible (`FORBIDDEN`)
- `404` Resource not found (`NOT_FOUND`)
- `409` Duplicate or conflict (`CONFLICT`)
- `422` Unprocessable content, e.g., scanned PDF (`NO_TEXT_IN_PDF`, `UNPROCESSABLE_ENTITY`)
- `429` Rate limit exceeded (`RATE_LIMITED`)
- `502` AI provider failure (`AI_UNAVAILABLE`)

---

## Shared Backend Signatures

### `backend/src/middleware/auth.ts` (Owner: B1)

```ts
export function requireUser(req: Request, res: Response, next: NextFunction): void;
export function requireRole(...roles: Role[]): RequestHandler;
export async function assertCanViewChild(user: SessionUser, childId: string): Promise<void>;
```

- `requireUser`: Reads `sb_session` cookie, verifies JWT, sets `req.user = { userId, role }`, or responds `401`.
- `requireRole(...roles)`: Runs `requireUser`, then responds `403` if `req.user.role` is not in `roles`.
- `assertCanViewChild(user, childId)`: Resolves only if `user.userId === childId`, `user.role === "ADMIN"`, or the child's `guardianId === user.userId`. Otherwise throws `HttpError(403, "FORBIDDEN", ...)`.

### `backend/src/modules/materials/index.ts` (Owner: B2)

```ts
export async function getOwnedMaterial(
  userId: string,
  materialId: string,
): Promise<{
  id: string;
  title: string;
  type: MaterialType;
  content: string;
  subjectId: string;
}>;
```

- Throws `HttpError(404, "NOT_FOUND", "Material not found")` if the material does not exist or is not owned by `userId`.

---

## Health

### `GET /api/health`
- **Roles**: Public
- **Response `200`**: `{ "ok": true, "service": "studybuddy-backend" }`

---

## B1: Auth & Admin (`/api/auth`, `/api/admin`)

### `POST /api/auth/register`
- **Roles**: Public (allowed roles: `STUDENT`, `PARENT`, `TEACHER`)
- **Body**: `{ name: string, email: string, password: string (min 8), role: "STUDENT" | "PARENT" | "TEACHER" }`
- **Response `201`** (sets `sb_session` cookie):
  `{ "user": { "id": string, "name": string, "email": string, "role": Role, "isActive": true, "createdAt": string } }`
- **Errors**: `400`, `409` (`EMAIL_EXISTS`)

### `POST /api/auth/login`
- **Roles**: Public (rate-limited)
- **Body**: `{ email?: string, username?: string, password: string }` (email for adults/students, username for young learners, or email/identifier + password)
- **Response `200`** (sets `sb_session` cookie):
  `{ "user": { "id": string, "name": string, "email": string | null, "username": string | null, "role": Role, "ageBand": AgeBand | null, "isActive": boolean } }`
- **Errors**: `400`, `401` (`INVALID_CREDENTIALS` — generic message), `403` (`ACCOUNT_INACTIVE`), `429`

### `POST /api/auth/logout`
- **Roles**: Public
- **Response `200`** (clears `sb_session` cookie): `{ "ok": true }`

### `GET /api/auth/me`
- **Roles**: Any authenticated user
- **Response `200`**: `{ "user": { "id": string, "name": string, "email": string | null, "username": string | null, "role": Role, "ageBand": AgeBand | null, "isActive": boolean } }`
- **Errors**: `401`

### `POST /api/auth/children`
- **Roles**: `PARENT`, `TEACHER`
- **Body**: `{ name: string, username: string, password: string (min 4), ageBand: AgeBand }`
- **Response `201`**: `{ "child": { "id": string, "name": string, "username": string, "role": "YOUNG_LEARNER", "ageBand": AgeBand, "guardianId": string, "createdAt": string } }`
- **Errors**: `400`, `401`, `403`, `409` (`USERNAME_EXISTS`)

### `GET /api/auth/children`
- **Roles**: `PARENT`, `TEACHER`
- **Response `200`**: `{ "children": Array<{ "id": string, "name": string, "username": string, "ageBand": AgeBand, "points": number, "level": number, "lastActiveDate": string | null }> }`
- **Errors**: `401`, `403`

### `GET /api/admin/users?role=&q=&page=`
- **Roles**: `ADMIN`
- **Query**: `role?: Role`, `q?: string`, `page?: number` (default 1)
- **Response `200`**: `{ "users": Array<{ "id": string, "name": string, "email": string | null, "username": string | null, "role": Role, "isActive": boolean, "createdAt": string }>, "total": number, "page": number, "pageSize": number }`
- **Errors**: `401`, `403`

### `PATCH /api/admin/users/:id`
- **Roles**: `ADMIN`
- **Body**: `{ role?: Role, isActive?: boolean }`
- **Response `200`**: `{ "user": { "id": string, "name": string, "email": string | null, "username": string | null, "role": Role, "isActive": boolean } }`
- **Errors**: `400` (e.g. admin attempting to deactivate own account), `401`, `403`, `404`

---

## B2: Subjects & Materials (`/api/subjects`, `/api/materials`)

### `GET /api/subjects?scope=mine|platform`
- **Roles**: Authenticated (`YOUNG_LEARNER` gets `403` on `/api/materials/*`; `scope=platform` readable by every logged-in user; `scope=mine` returns caller's subjects)
- **Response `200`**: `{ "subjects": Array<{ "id": string, "name": string, "ownerId": string | null, "materialCount": number, "createdAt": string }> }`

### `POST /api/subjects`
- **Roles**: `STUDENT` (creates personal subject with `ownerId = req.user.userId`), `ADMIN` (creates platform subject with `ownerId = null`)
- **Body**: `{ name: string (1..80 chars) }`
- **Response `201`**: `{ "subject": { "id": string, "name": string, "ownerId": string | null, "createdAt": string } }`
- **Errors**: `400`, `401`, `403`

### `PATCH /api/subjects/:id`
- **Roles**: Owner (`STUDENT`) or `ADMIN`
- **Body**: `{ name: string (1..80 chars) }`
- **Response `200`**: `{ "subject": { "id": string, "name": string, "ownerId": string | null, "createdAt": string } }`
- **Errors**: `400`, `401`, `403`, `404`

### `DELETE /api/subjects/:id?force=true`
- **Roles**: Owner (`STUDENT`) or `ADMIN`
- **Response `200`**: `{ "deleted": true }`
- **Errors**: `401`, `403`, `404`, `409` (`SUBJECT_HAS_MATERIALS` unless `force=true`)

### `GET /api/materials?subjectId=`
- **Roles**: `STUDENT` (`YOUNG_LEARNER` gets `403`)
- **Response `200`**: `{ "materials": Array<{ "id": string, "title": string, "type": MaterialType, "subjectId": string, "createdAt": string, "charCount": number }> }`

### `GET /api/materials/:id`
- **Roles**: `STUDENT` (owner only; `404` for others, `403` for `YOUNG_LEARNER`)
- **Response `200`**: `{ "material": { "id": string, "title": string, "type": MaterialType, "language": string | null, "content": string, "fileName": string | null, "truncated": boolean, "subjectId": string, "createdAt": string } }`

### `POST /api/materials`
- **Roles**: `STUDENT` (`YOUNG_LEARNER` gets `403`)
- **Body**: `{ subjectId: string, title: string (max 120), type: "TEXT" | "CODE", content: string (non-empty after trim, max 60000), language?: string }`
- **Response `201`**: `{ "material": { "id": string, "title": string, "type": MaterialType, "language": string | null, "content": string, "truncated": false, "subjectId": string, "createdAt": string } }`
- **Errors**: `400`, `401`, `403`, `404`

### `POST /api/materials/upload`
- **Roles**: `STUDENT` (`YOUNG_LEARNER` gets `403`)
- **Body**: `multipart/form-data` with `file` (`application/pdf`, `%PDF-` header, max 10 MB), `subjectId`, `title?` (max 120)
- **Response `201`**: `{ "material": { "id": string, "title": string, "type": "PDF", "content": string, "fileName": string, "truncated": boolean, "subjectId": string, "createdAt": string } }`
- **Errors**: `400`, `401`, `403`, `404`, `422` (`NO_TEXT_IN_PDF`)

### `DELETE /api/materials/:id`
- **Roles**: `STUDENT` (owner only; `404` for others, `403` for `YOUNG_LEARNER`)
- **Response `200`**: `{ "deleted": true }`

---

## B3: AI & Generations (`/api/ai`, `/api/generations`)

### 10 Study Mode `content` Shapes
- `NOTES`, `EXAM_QUESTIONS`, `SUMMARY`, `CODE_EXPLANATION`, `PRACTICE_PROBLEMS`, `SOLVE_ASSIGNMENT` (`format: "markdown"`):
  `string` (Markdown)
- `MCQ_QUIZ` (`format: "json"`):
  `{ "questions": [{ "question": string, "options": [string, string, string, string], "answerIndex": number, "explanation": string }] }`
- `FLASHCARDS` (`format: "json"`):
  `{ "cards": [{ "front": string, "back": string }] }`
- `LECTURE_SLIDES` (`format: "json"`):
  `{ "slides": [{ "title": string, "bullets": string[], "speakerNotes": string }] }`
- `CONCEPT_MAP` (`format: "json"`):
  `{ "nodes": [{ "id": string, "label": string }], "edges": [{ "from": string, "to": string, "label": string }] }`

### `POST /api/ai/generate`
- **Roles**: `STUDENT` (`YOUNG_LEARNER` gets `403`)
- **Body**: `{ materialId?: string, inlineText?: string, mode: StudyMode, difficulty: Difficulty, length: Length, learnerLevel: LearnerLevel, save?: boolean }` (exactly one of `materialId` or `inlineText`)
- **Response `200` (or `201` when `save: true`)**:
  `{ "generation": { "id"?: string, "mode": StudyMode, "format": "markdown" | "json", "content": MarkdownContent | McqQuizContent | FlashcardsContent | SlidesContent | ConceptMapContent, "disclaimer": "AI-generated, review for errors.", "inputTruncated": boolean, "createdAt": string } }`
- **Errors**: `400`, `401`, `403`, `404`, `429` (`RATE_LIMITED` — 20 generations/user/hour), `502` (`AI_UNAVAILABLE`)

### `GET /api/generations?subjectId=&mode=&page=`
- **Roles**: `STUDENT` (owner only)
- **Response `200`**: `{ "generations": Array<{ "id": string, "title": string, "mode": StudyMode, "format": string, "subjectId": string | null, "createdAt": string }>, "total": number, "page": number, "pageSize": number }`

### `GET /api/generations/:id`
- **Roles**: `STUDENT` (owner only; `404` for others)
- **Response `200`**: `{ "generation": { "id": string, "title": string, "mode": StudyMode, "difficulty": Difficulty, "length": Length, "learnerLevel": LearnerLevel, "format": string, "content": unknown, "subjectId": string | null, "materialId": string | null, "disclaimer": "AI-generated, review for errors.", "createdAt": string } }`

### `PATCH /api/generations/:id`
- **Roles**: `STUDENT` (owner only)
- **Body**: `{ title: string }`
- **Response `200`**: `{ "generation": { "id": string, "title": string } }`

### `DELETE /api/generations/:id`
- **Roles**: `STUDENT` (owner only)
- **Response `200`**: `{ "deleted": true }`

### `GET /api/generations/:id/export?format=md|txt`
- **Roles**: `STUDENT` (owner only)
- **Response `200`**: Text/Markdown download (`Content-Disposition: attachment; filename="..."`)

---

## B4: Young Learners (`/api/young`)

### `GET /api/young/subjects`
- **Roles**: `YOUNG_LEARNER`, `ADMIN`
- **Response `200`**: `{ "subjects": Array<{ "id": string, "name": string, "lessonCount": number }> }`

### `GET /api/young/subjects/:id/lessons`
- **Roles**: `YOUNG_LEARNER`, `ADMIN`
- **Response `200`**: `{ "lessons": Array<{ "id": string, "title": string, "order": number, "ageBand": AgeBand, "completed": boolean }> }`

### `GET /api/young/lessons/:id`
- **Roles**: `YOUNG_LEARNER`, `ADMIN`
- **Response `200`**: `{ "lesson": { "id": string, "subjectId": string, "title": string, "order": number, "ageBand": AgeBand, "blocks": Array<{ "type": "text" | "image" | "example", "content": string }>, "quizId": string | null } }`

### `POST /api/young/lessons/:id/complete`
- **Roles**: `YOUNG_LEARNER`
- **Response `200`**: `{ "completed": true, "pointsAwarded": number, "totalPoints": number, "level": number, "streakDays": number, "newBadges": Array<{ "code": string, "name": string, "icon": string }> }`

### `GET /api/young/quizzes/:id`
- **Roles**: `YOUNG_LEARNER` (never returns `answer`)
- **Response `200`**: `{ "quiz": { "id": string, "title": string, "subjectId": string, "questions": Array<{ "id": string, "order": number, "type": QuestionType, "prompt": string, "options": unknown }> } }`

### `POST /api/young/quizzes/:id/attempts`
- **Roles**: `YOUNG_LEARNER`
- **Body**: `{ answers: Array<{ questionId: string, value: unknown }> }`
- **Response `200`**: `{ "score": number, "total": number, "results": Array<{ "questionId": string, "correct": boolean, "explanation": string }>, "pointsAwarded": number, "newBadges": Array<{ "code": string, "name": string, "icon": string }> }`

### `GET /api/young/progress`
- **Roles**: `YOUNG_LEARNER`
- **Response `200`**: `{ "points": number, "level": number, "streakDays": number, "lessonsCompleted": number, "quizHistory": Array<{ "id": string, "quizId": string, "quizTitle": string, "score": number, "total": number, "pointsAwarded": number, "createdAt": string }> }`

### `GET /api/young/progress/:childId`
- **Roles**: `PARENT`, `TEACHER`, `ADMIN` (checked via `assertCanViewChild`)
- **Response `200`**: Same shape as `GET /api/young/progress` plus `{ "child": { "id": string, "name": string, "username": string | null, "ageBand": AgeBand | null }, "badges": Array<{ "code": string, "name": string, "icon": string, "earnedAt": string }> }`
- **Errors**: `401`, `403`, `404`

### `GET /api/young/badges`
- **Roles**: `YOUNG_LEARNER`
- **Response `200`**: `{ "badges": Array<{ "id": string, "code": string, "name": string, "description": string, "icon": string, "earned": boolean, "earnedAt": string | null }> }`

### Admin Content Management (`ADMIN` only)
- `GET /api/young/admin/lessons` — list all lessons (including unpublished)
- `POST /api/young/lessons` — create lesson
- `PATCH /api/young/lessons/:id` — update/publish lesson
- `DELETE /api/young/lessons/:id` — delete lesson
- `GET /api/young/admin/quizzes` — list all quizzes (including unpublished)
- `GET /api/young/admin/quizzes/:id` — read quiz **including** `answer` fields
- `POST /api/young/quizzes` — create quiz + questions (validates every question has an answer and complete `MATCH` pairs)
- `PATCH /api/young/quizzes/:id` — update/publish quiz + questions
- `DELETE /api/young/quizzes/:id` — delete quiz
