import { prisma } from '@/lib/prisma'
import { ProtectedProcedureContext } from '@/server/trpc'
import { TRPCError } from '@trpc/server'
import { IdSchema } from '../../global-schema'
import {
  CreateSolarPanelInputType,
  UpdateSolarPanelInputType,
} from './solarPanel.schema'

export const getSolarPanelListHandler = async ({
  ctx,
}: {
  ctx: ProtectedProcedureContext
}) => {
  const panelsList = await prisma.dataPanel.findMany({
    where: {
      organizationId: ctx.user.organizationId,
    },
  })

  return panelsList
}

export const getSolarPanelByIdHandler = async ({
  input,
  ctx,
}: {
  input: IdSchema
  ctx: { user: { organizationId: string } }
}) => {
  const { id } = input

  const panel = await prisma.dataPanel.findFirst({
    where: {
      id,
      organizationId: ctx.user.organizationId,
    },
  })

  if (!panel) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Panel not found or access denied',
    })
  }

  return panel
}

export const createSolarPanelHandler = async ({
  input,
  ctx,
}: {
  input: CreateSolarPanelInputType
  ctx: ProtectedProcedureContext
}) => {
  // Check if panel with same model and label already exists in organization
  const existingPanel = await prisma.dataPanel.findFirst({
    where: {
      organizationId: ctx.user.organizationId,
      model: input.model,
      label: input.label,
    },
  })

  if (existingPanel) {
    throw new TRPCError({
      code: 'CONFLICT',
      message:
        'A panel with this model and label already exists in your organization',
    })
  }

  const panel = await prisma.dataPanel.create({
    data: {
      ...input,
      organizationId: ctx.user.organizationId,
    },
  })

  return panel
}

export const updateSolarPanelHandler = async ({
  input,
  ctx,
}: {
  input: UpdateSolarPanelInputType
  ctx: { user: { organizationId: string } }
}) => {
  const { id, ...data } = input
  // Check that the panel exists and belongs to the user's organization
  const existingPanel = await prisma.dataPanel.findFirst({
    where: {
      id,
      organizationId: ctx.user.organizationId,
    },
  })

  if (!existingPanel) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Panel not found or access denied',
    })
  }

  // Check if another panel with same model and label already exists in organization
  const duplicatePanel = await prisma.dataPanel.findFirst({
    where: {
      organizationId: ctx.user.organizationId,
      model: data.model,
      label: data.label,
      id: { not: id }, // Exclude current panel
    },
  })

  if (duplicatePanel) {
    throw new TRPCError({
      code: 'CONFLICT',
      message:
        'Another panel with this model and label already exists in your organization',
    })
  }

  const panel = await prisma.dataPanel.update({
    where: { id },
    data,
  })

  return panel
}
/**
 * Returns the global data panels that the organization
 * of the user does not already have in its catalog.
 * This procedure is used to populate the global panel selector.
 */
export const getGlobalDataPanelsHandler = async ({
  ctx,
}: {
  ctx: ProtectedProcedureContext
}) => {
  const panelsOfOrganization = await prisma.dataPanel.findMany({
    where: {
      organizationId: ctx.user.organizationId,
    },
    select: {
      model: true,
      label: true,
    },
  })
  const globalPanels = await prisma.globalDataPanel.findMany({
    orderBy: [{ label: 'asc' }, { model: 'asc' }],
  })

  return globalPanels.filter(
    (globalPanel) =>
      !panelsOfOrganization.find(
        (panel) =>
          panel.model === globalPanel.model &&
          panel.label === globalPanel.label,
      ),
  )
}

export const deleteSolarPanelHandler = async ({
  input,
  ctx,
}: {
  input: IdSchema
  ctx: { user: { organizationId: string } }
}) => {
  const { id } = input

  // Check that the panel exists and belongs to the user's organization
  const panel = await prisma.dataPanel.findFirst({
    where: {
      id,
      organizationId: ctx.user.organizationId,
    },
  })

  if (!panel) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Panel not found or access denied',
    })
  }

  // Check that no QuickQuote references this panel
  const referencingQuickQuotes = await prisma.quickQuote.findFirst({
    where: {
      chosenPanelId: id,
    },
  })

  if (referencingQuickQuotes) {
    throw new TRPCError({
      code: 'CONFLICT',
      message: 'Cannot delete panel: it is referenced by existing quick quotes',
    })
  }

  // Delete the panel
  await prisma.dataPanel.delete({
    where: {
      id,
    },
  })

  return { success: true }
}
