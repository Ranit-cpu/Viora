# Viora frontend (Stage 1)

React 19 + TypeScript + Vite + Tailwind. Spring Boot is the only API the browser talks to.

## Run
    cp .env.example .env     # set VITE_API_BASE_URL
    npm install
    npm run dev              # http://localhost:5173
    npm run typecheck && npm run build

## Done in Stage 1
Theme tokens, routing, Axios client (bearer token, 401 handling), AuthContext, protected/public routes, login and register pages.

## MUST VERIFY against the backend before using
- `src/services/endpoints.ts`: paths are guesses, not read from controllers.
- `src/services/authService.ts`: request keys and login response shape (token field name) are guesses.
- CORS: Spring Boot must allow the Vite origin (http://localhost:5173).
- Token storage is localStorage; prefer an httpOnly cookie if the backend can issue one.

## Next
Stage 2: layout (sidebar, top nav) and dashboard, built only from endpoints that exist.
