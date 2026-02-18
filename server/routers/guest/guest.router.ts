import { router, userProcedure } from '../../trpc'
import { getGuestListHandler } from './guest.handler'

export const guestRouter = router({
  getGuestList: userProcedure.query(getGuestListHandler),
})
