import { router, userProcedure } from '../../trpc'
import {
  getFirstSectionDataHandler,
  getFourthSectionDataHandler,
  getSecondSectionDataHandler,
  getThirdSectionDataHandler,
} from './dashboard.handler'

export const dashboardRouter = router({
  getFirstSectionData: userProcedure.query(getFirstSectionDataHandler),
  getSecondSectionData: userProcedure.query(getSecondSectionDataHandler),
  getThirdSectionData: userProcedure.query(getThirdSectionDataHandler),
  getFourthSectionData: userProcedure.query(getFourthSectionDataHandler),
})
