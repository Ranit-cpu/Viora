/**
 * SINGLE SOURCE OF TRUTH for backend paths.
 * UNVERIFIED: these were NOT read from the Spring Boot controllers (source was not
 * available when this was written). Compare each entry with the @RequestMapping /
 * @PostMapping annotations and correct them before relying on them.
 */
export const ENDPOINTS = {
  auth: {
    login: '/api/v1/auth/login',
    register: '/api/v1/auth/register',
  },
} as const
