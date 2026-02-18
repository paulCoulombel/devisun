import { idSchema } from '../../global-schema'
import { router, superUserProcedure, userProcedure } from '../../trpc'
import {
  createSolarPanelHandler,
  deleteSolarPanelHandler,
  getGlobalDataPanelsHandler,
  getSolarPanelByIdHandler,
  getSolarPanelListHandler,
  updateSolarPanelHandler,
} from './solarPanel.handler'
import {
  createSolarPanelInputSchema,
  updateSolarPanelInputSchema,
} from './solarPanel.schema'

export const solarPanelRouter = router({
  getSolarPanelList: userProcedure.query(getSolarPanelListHandler),
  getSolarPanelById: userProcedure
    .input(idSchema)
    .query(getSolarPanelByIdHandler),
  getGlobalDataPanels: userProcedure.query(getGlobalDataPanelsHandler),
  createSolarPanel: userProcedure
    .input(createSolarPanelInputSchema)
    .mutation(createSolarPanelHandler),
  updateSolarPanel: userProcedure
    .input(updateSolarPanelInputSchema)
    .mutation(updateSolarPanelHandler),
  deleteSolarPanel: superUserProcedure
    .input(idSchema)
    .mutation(deleteSolarPanelHandler),
})
