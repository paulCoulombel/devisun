import { router, unAuthenticatedProcedure, userProcedure } from '../../trpc'
import {
  loginHandler,
  logoutHandler,
  resetPasswordHandler,
  sendPasswordTokenHandler,
  verifyPasswordTokenHandler,
} from './auth.handler'
import {
  loginInputSchema,
  resetPasswordInputSchema,
  sendPasswordTokenInputSchema,
} from './auth.schema'

export const authRouter = router({
  login: unAuthenticatedProcedure
    .input(loginInputSchema)
    .mutation(loginHandler),
  logout: userProcedure.mutation(logoutHandler),
  sendPasswordToken: unAuthenticatedProcedure
    .input(sendPasswordTokenInputSchema)
    .mutation(sendPasswordTokenHandler),
  resetPassword: unAuthenticatedProcedure
    .input(resetPasswordInputSchema)
    .mutation(resetPasswordHandler),
  verifyPasswordToken: unAuthenticatedProcedure
    .input(resetPasswordInputSchema.pick({ token: true }))
    .query(verifyPasswordTokenHandler),
})
