# CUI Clinic Booking

CSC337 Advanced Web Technologies, Lab Final. **Usbah Saleem, FA23-BCS-143**, Variant 3 (clinic slot and appointment).

Students find a free slot at the campus clinic and book it. Staff confirm, complete or cancel appointments.

- `src/` is the Next.js frontend (App Router, TypeScript, Tailwind CSS)
- `booking-api/` is my midterm Express API, updated to the `/api/v1` contract of this exam

**Live site:** https://cui-clinic-booking.vercel.app ([health check](https://cui-clinic-booking.vercel.app/api/health))

Test accounts: `student1` and `staff1`, password `pass1234`.

## Run it

```bash
npm install
npm install --prefix booking-api
cp .env.example .env.local   # then fill in NEXTAUTH_SECRET
npm run api                  # terminal 1, http://localhost:4000
npm run dev                  # terminal 2, http://localhost:3000
```

## Test it

```bash
npm test            # Jest and React Testing Library
npm run test:api    # the API contract
npm run test:e2e    # Playwright, uses your installed Chrome and starts both servers itself
```

## Where to find each answer

| Question | Files |
|---|---|
| Q1 Pages and rendering | `src/app/`, [DECISIONS.md](DECISIONS.md), [evidence/build.txt](evidence/build.txt) |
| Q2a TanStack Query, optimistic update, 409 | `src/lib/use-bookings.ts`, `src/components/booking-form.tsx`, `src/components/booking-list.tsx` |
| Q2b NextAuth, role in session | `src/lib/auth.ts` |
| Q2b Middleware and second role check | `src/middleware.ts`, `src/lib/route-handler.ts`, `src/app/staff/page.tsx`, `src/app/api/staff/` |
| Q3 Tests | `tests/`, `e2e/booking.spec.ts`, [evidence/tests.png](evidence/tests.png), [evidence/e2e.txt](evidence/e2e.txt) |
| Q4 Health check | `src/app/api/health/route.ts`, [evidence/health.txt](evidence/health.txt) |
| Q4 Logging with correlation ID | `src/lib/logger.ts`, `src/lib/correlation.ts`, `src/middleware.ts`, [evidence/logs.txt](evidence/logs.txt) |
| Screenshots | [evidence/screenshots](evidence/screenshots) |

## Deploy it

Two Vercel projects from this one repository:

1. **API:** root directory `booking-api`, environment variable `JWT_SECRET`, and a private Blob store connected to it.
2. **Frontend:** root directory `.`, environment variables `API_BASE_URL` (the API's address) and `NEXTAUTH_SECRET`.

Deploy the API first, because the frontend build reads the slots from it.
