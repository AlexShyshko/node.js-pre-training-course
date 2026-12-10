# Instruction (tested on Windows 10):

1. Install and run `PostgreSQL` service (once; make sure the target database `todo_app` exists)
2. Install `Redis` (once; on Windows 10, install via WSL2 Ubuntu; on macOS/Linux, install natively)
3. Install dependencies: `npm install` command (once)
4. Rename `HIDDEN.env` into `.env` and fill environment variables for your PostgreSQL (DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD) and Redis (REDIS_URL, CACHE_TIME_TO_LIVE_SECONDS) (once)
5. Check data source config in `src/data-source.ts` (once, if needed)
6. Generate migration `npm run migration:generate` (if DB structure changed)
7. Execute migration `npm run migration:run` (on initial setup or after generating new migrations)
8. Seed DB `npm run seed` (if needed)
9. Manage Redis manually (optional: the app starts Redis automatically on launch):
- Start: `npm run redis:start`
- Check connection: `npm run redis:ping`
- Stop: `npm run redis:stop`
10. Run CRUD & Redis cache demo `npm run crud-demo` (if needed)
11. Run app `npm start`
12. Run app (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!) `npm --prefix DB/solutions/TypeORM start` 