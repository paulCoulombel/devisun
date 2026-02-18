import { router, userProcedure } from '../../trpc'
import { getStructureListHandler } from './structure.handler'

export const structureRouter = router({
  getStructureList: userProcedure.query(getStructureListHandler),
})
