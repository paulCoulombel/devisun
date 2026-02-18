/**
 * This array contains every public Routes of the application.
 * These routes do not require authentication.
 *@type {string[]}
 */
export const publicRoutes: string[] = ['/']

/**
 * Every route that start with one of these prefixes is considered pubic.
 * These routes do not require authentication.
 *@type {string[]}
 */
export const publicRoutesPrefixes: string[] = ['/guests', '/policyPages']

/**
 * This array contains every auth routes in the application.
 * The authenticated users should be redirected to another page when trying to access these pages.
 * @type {string[]}
 */
export const authRoutes: string[] = [
  '/auth/login',
  '/auth/resetPassword',
  '/auth/newPassword',
]
/**
 * This is the prefix for the trpc routes. They should always be authorized
 * as they handle their own authorization / authentication verifications.
 */
export const TrpcPrefix = '/api/trpc'

/**
 * This is the prefix for API authentication routes.
 * Routes that start with this prefix are used for API authentication purposes.
 * They should always be authorized.
 * @type {string[]}
 */
export const apiAuthPrefixes: string[] = ['/api/auth']

/** This is the default redirect path after logging in
 * @type {string}
 */
export const DEFAULT_LOGIN_REDIRECT: string = '/users/home'

/**
 * These are the prefixes for routes that require the user to be at least a superuser
 * @type {string[]}
 */
export const superuserPrefixes: string[] = ['/superuser']

/**
 * These are the prefixes for routes that require the user to be an admin
 * @type {string[]}
 */
export const adminPrefixes: string[] = ['/admin']
