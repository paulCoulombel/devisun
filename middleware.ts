import {
  adminPrefixes,
  apiAuthPrefixes,
  authRoutes,
  DEFAULT_LOGIN_REDIRECT,
  publicRoutes,
  publicRoutesPrefixes,
  superuserPrefixes,
  TrpcPrefix,
} from '@/routes'
import { NextResponse } from 'next/server'
import { auth } from './auth'
import { isPathMatchingWithPrefixes } from './lib/utils/middleware-utils'

//The middleware logic is implemented below
export default auth((req) => {
  const { nextUrl } = req
  const isLoggedIn = !!req.auth
  const isAPIAuthRoute = isPathMatchingWithPrefixes({
    path: nextUrl.pathname,
    prefixes: apiAuthPrefixes,
  })
  const isPublicRoute =
    publicRoutes.includes(nextUrl.pathname) ||
    isPathMatchingWithPrefixes({
      path: nextUrl.pathname,
      prefixes: publicRoutesPrefixes,
    })
  const isAuthRoute = authRoutes.includes(nextUrl.pathname)
  const isSuperUserRoute = isPathMatchingWithPrefixes({
    path: nextUrl.pathname,
    prefixes: superuserPrefixes,
  })
  const isAdminRoute = isPathMatchingWithPrefixes({
    path: nextUrl.pathname,
    prefixes: adminPrefixes,
  })
  const isTrpcRoute = isPathMatchingWithPrefixes({
    path: nextUrl.pathname,
    prefixes: [TrpcPrefix],
  })

  //If the route is an API Auth route, the middleware should let it pass.
  //If the route is a trpc route, the middleware should let it pass because trpc handles the verifications himself.
  if (isAPIAuthRoute || isTrpcRoute) return NextResponse.next()

  if (isAuthRoute) {
    //When the user is trying to access an auth route (such as /login for instance)
    if (isLoggedIn) {
      return NextResponse.redirect(new URL(DEFAULT_LOGIN_REDIRECT, nextUrl))
    }
    return NextResponse.next()
  }

  if (!isLoggedIn && !isPublicRoute) {
    //If an unauthenticated user tries to access a protected route, he's redirected to the login page
    return NextResponse.redirect(new URL('/auth/login', nextUrl))
  }

  const hasAccessToSuperUserRoutes =
    req.auth?.user.role === 'ADMIN' || req.auth?.user.role === 'SUPERUSER'

  if (isSuperUserRoute && !hasAccessToSuperUserRoutes) {
    return NextResponse.redirect(new URL(DEFAULT_LOGIN_REDIRECT, nextUrl))
  }

  const hasAccessToAdminRoutes = req.auth?.user.role === 'ADMIN'

  if (isAdminRoute && !hasAccessToAdminRoutes) {
    return NextResponse.redirect(new URL(DEFAULT_LOGIN_REDIRECT, nextUrl))
  }
})

export const config = {
  matcher: [
    //Skip NextJS internal
    '/((?!.+\\.[\\w]+$|_next).*)',
    // Always run on the root route
    '/',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
}
