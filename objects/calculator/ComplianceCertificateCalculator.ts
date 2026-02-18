import { prisma } from '@/lib/prisma'
import {
  BuildComplianceCertificateCalculatorProps,
  ConstructorComplianceCertificateCalculatorProps,
  InitComplianceCertificateCalculatorProps,
} from '../type'
import { CalculatorTemplate } from './CalculatorTemplate'

export class ComplianceCertificateCalculator extends CalculatorTemplate {
  complianceCertificateFixedPrice: number
  complianceCertificateVariablePrice?: number

  private constructor({
    complianceCertificateFixedPrice,
  }: ConstructorComplianceCertificateCalculatorProps) {
    super()
    this.complianceCertificateFixedPrice = complianceCertificateFixedPrice
  }

  private async init({
    organizationId,
    totalPower,
  }: InitComplianceCertificateCalculatorProps) {
    const complianceCertificateVariable =
      await prisma.complianceCertificateVariablePrice.findFirst({
        where: {
          organizationId: organizationId,
          powerMax: {
            gte: totalPower,
          },
          powerMin: {
            lte: totalPower,
          },
        },
      })

    if (!complianceCertificateVariable)
      throw new Error('ComplianceCertificate variable price not found')
    this.complianceCertificateVariablePrice =
      complianceCertificateVariable.price
  }

  public static async build({
    totalPower,
    organizationId,
    complianceCertificateFixedPrice,
  }: BuildComplianceCertificateCalculatorProps): Promise<ComplianceCertificateCalculator> {
    const calculator = new ComplianceCertificateCalculator({
      complianceCertificateFixedPrice,
    })
    await calculator.init({ organizationId, totalPower })
    return calculator
  }

  calculateEquipmentPrice(): number {
    /* The complianceCertificate price is cut in 2 parts: 
      - A fixed part
      - A variable part (depending on the power)
    */
    if (!this.complianceCertificateVariablePrice)
      throw new Error('ComplianceCertificate price is undefined')
    return (
      this.complianceCertificateVariablePrice +
      this.complianceCertificateFixedPrice
    )
  }

  calculateTimeSpentOnSite(): number {
    return 0
  }

  calculateTimeSpentOnWorkShop(): number {
    return 0
  }
}
