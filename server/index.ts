import { authRouter } from './routers/auth/auth.router'
import { contactFormRouter } from './routers/contactForm/contactForm.router'
import { dashboardRouter } from './routers/dashboard/dashboard.router'
import { enedisRouter } from './routers/enedis/enedis.router'
import { globalDRRouter } from './routers/globalDR/globalDR.router'
import { guestRouter } from './routers/guest/guest.router'
import { inverterRouter } from './routers/inverter/inverter.router'
import { pdfRouter } from './routers/pdf/pdf.router'
import { solarPanelRouter } from './routers/solarPanel/solarPanel.router'
import { structureRouter } from './routers/structure/structure.router'
import { surfaceRouter } from './routers/surface/surface.router'
import { router } from './trpc'

export const appRouter = router({
  auth: authRouter,
  dashboard: dashboardRouter,
  structure: structureRouter,
  solarPanel: solarPanelRouter,
  inverter: inverterRouter,
  globalDR: globalDRRouter,
  enedis: enedisRouter,
  guest: guestRouter,
  pdf: pdfRouter,
  surface: surfaceRouter,
  contactForm: contactFormRouter,
})

export type AppRouter = typeof appRouter
