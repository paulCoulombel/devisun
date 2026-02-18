import { prisma } from '@/lib/prisma'
import { ProtectedProcedureContext } from '@/server/trpc'
import { TRPCError } from '@trpc/server'
import { IdSchema } from '../../global-schema'
import {
  CreateInverterInputType,
  UpdateInverterInputType,
} from './inverter.schema'

export const getInverterListHandler = async ({
  ctx,
}: {
  ctx: ProtectedProcedureContext
}) => {
  const invertersList = await prisma.dataInverter.findMany({
    where: {
      organizationId: ctx.user.organizationId,
    },
  })

  return invertersList
}

export const updateInverterHandler = async ({
  input,
  ctx,
}: {
  input: UpdateInverterInputType
  ctx: ProtectedProcedureContext
}) => {
  const {
    id,
    model,
    label,
    entry,
    stringPerEntry,
    currentMPP,
    tensionMPPMin,
    tensionMPPMax,
    guarantee,
    yield: yieldValue,
    power,
    price,
    mark,
    isMicroInverter,
  } = input

  // Check that the inverter exists and belongs to the user's organization
  const existingInverter = await prisma.dataInverter.findFirst({
    where: {
      id,
      organizationId: ctx.user.organizationId,
    },
  })

  if (!existingInverter) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Inverter not found or access denied',
    })
  }

  // Check for existing inverter with same model, label, and microInverter status (excluding current one)
  const duplicateInverter = await prisma.dataInverter.findFirst({
    where: {
      organizationId: ctx.user.organizationId,
      model,
      label,
      isMicroInverter,
      id: { not: id },
    },
  })

  if (duplicateInverter) {
    throw new TRPCError({
      code: 'CONFLICT',
      message: 'An inverter with this model, label, and type already exists',
    })
  }

  const updatedInverter = await prisma.dataInverter.update({
    where: { id },
    data: {
      model,
      label,
      entry,
      stringPerEntry,
      currentMPP,
      tensionMPPMin,
      tensionMPPMax,
      guarantee,
      yield: yieldValue,
      power,
      price,
      mark,
      isMicroInverter,
    },
  })

  return updatedInverter
}

export const deleteInverterHandler = async ({
  input,
  ctx,
}: {
  input: IdSchema
  ctx: ProtectedProcedureContext
}) => {
  const { id } = input

  // Check that the inverter exists and belongs to the user's organization
  const inverter = await prisma.dataInverter.findFirst({
    where: {
      id,
      organizationId: ctx.user.organizationId,
    },
  })

  if (!inverter) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Inverter not found or access denied',
    })
  }

  // Check that no ChosenInverter references this inverter
  const referencingChosenInverters = await prisma.chosenInverter.findFirst({
    where: {
      inverterId: id,
    },
  })

  if (referencingChosenInverters) {
    throw new TRPCError({
      code: 'CONFLICT',
      message:
        'Cannot delete inverter: it is referenced by existing quick quotes',
    })
  }

  // Delete the inverter
  await prisma.dataInverter.delete({
    where: {
      id,
    },
  })

  return { success: true }
}

export const getInverterByIdHandler = async ({
  input,
  ctx,
}: {
  input: IdSchema
  ctx: ProtectedProcedureContext
}) => {
  const { id } = input

  const inverter = await prisma.dataInverter.findFirst({
    where: {
      id,
      organizationId: ctx.user.organizationId,
    },
  })

  if (!inverter) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Inverter not found or access denied',
    })
  }

  return inverter
}

export const getGlobalDataInvertersHandler = async () => {
  const globalInverters = await prisma.globalDataInverter.findMany({
    orderBy: [{ label: 'asc' }, { model: 'asc' }],
  })

  return globalInverters
}

export const createInverterHandler = async ({
  input,
  ctx,
}: {
  input: CreateInverterInputType
  ctx: ProtectedProcedureContext
}) => {
  const {
    model,
    label,
    entry,
    stringPerEntry,
    currentMPP,
    tensionMPPMin,
    tensionMPPMax,
    guarantee,
    yield: yieldValue,
    power,
    price,
    mark,
    isMicroInverter,
  } = input

  // Check for existing inverter with same model, label, and isMicroInverter status
  const existingInverter = await prisma.dataInverter.findFirst({
    where: {
      organizationId: ctx.user.organizationId,
      model,
      label,
      isMicroInverter,
    },
  })

  if (existingInverter) {
    throw new TRPCError({
      code: 'CONFLICT',
      message: 'An inverter with this model, label, and type already exists',
    })
  }

  const newInverter = await prisma.dataInverter.create({
    data: {
      model,
      label,
      entry,
      stringPerEntry,
      currentMPP,
      tensionMPPMin,
      tensionMPPMax,
      guarantee,
      yield: yieldValue,
      power,
      price,
      mark,
      isMicroInverter,
      organizationId: ctx.user.organizationId,
    },
  })

  return newInverter
}
