import { idSchema } from '../../global-schema'
import { router, superUserProcedure, userProcedure } from '../../trpc'
import {
  createInverterHandler,
  deleteInverterHandler,
  getGlobalDataInvertersHandler,
  getInverterByIdHandler,
  getInverterListHandler,
  updateInverterHandler,
} from './inverter.handler'
import {
  createInverterInputSchema,
  updateInverterInputSchema,
} from './inverter.schema'

export const inverterRouter = router({
  getInverterList: userProcedure.query(getInverterListHandler),
  getInverterById: userProcedure.input(idSchema).query(getInverterByIdHandler),
  getGlobalDataInverters: userProcedure.query(getGlobalDataInvertersHandler),
  createInverter: userProcedure
    .input(createInverterInputSchema)
    .mutation(createInverterHandler),
  updateInverter: userProcedure
    .input(updateInverterInputSchema)
    .mutation(updateInverterHandler),
  deleteInverter: superUserProcedure
    .input(idSchema)
    .mutation(deleteInverterHandler),
})
