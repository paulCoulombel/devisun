import { router, userProcedure } from '../../trpc'
import { getSurfaceInformationHandler } from './surface.handler'
import { findSurfaceInputSchema } from './surface.schema'

export const surfaceRouter = router({
  getSurfaceInformation: userProcedure
    .input(findSurfaceInputSchema)
    .mutation(getSurfaceInformationHandler),
})
