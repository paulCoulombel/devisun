'use client'
import CollapsibleCard from '@/components/collapsible-card'
import { RentabilityAreaChart } from '@/components/custom-components/charts/areaCharts/rentability'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Credenza,
  CredenzaContent,
  CredenzaDescription,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaTrigger,
} from '@/components/ui/credenza'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  customRoundUnit,
  formatRentabilityPeriod,
} from '@/lib/utils/formatters'
import { Tuple } from '@/type-helpers'
import { ChartSpline, Scale } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import React from 'react'

export type RentabilityDisplay = {
  rentability: { years: number; months: number }
  stateSubsidies: number
  cumulativeIncomesNoLoan: Tuple<240, number>
  cumulativeIncomesWithLoan?: Tuple<240, number>
}

type RentabilitySectionBaseProps = {
  totalReselling: RentabilityDisplay
  isIndividualElectricityPriceDefined: boolean
  showRentabilityRows: {
    excessReselling: boolean
    totalReselling: boolean
    selfSubsistence: boolean
  }
  openedByDefault: boolean
  isPdfPage: boolean
}

export type RentabilitySectionProps =
  | (RentabilitySectionBaseProps & {
      isConsentGiven: true
      isIndividualElectricityPriceDefined: true
      selfSubsistence: RentabilityDisplay
      excessReselling: RentabilityDisplay
    })
  | (RentabilitySectionBaseProps & {
      isConsentGiven: boolean
      isIndividualElectricityPriceDefined: false
      selfSubsistence: {
        stateSubsidies: number
      }
      excessReselling: {
        stateSubsidies: number
      }
    })
export function RentabilitySection({
  totalReselling,
  showRentabilityRows,
  openedByDefault,
  isPdfPage,
  ...props
}: RentabilitySectionProps) {
  const quickQuoteT = useTranslations('users.quick_quote')
  const locale = useLocale()
  return (
    <>
      <CollapsibleCard
        className="border-foreground/50"
        cardTitle={quickQuoteT('rentability')}
        icon={<Scale className="h-8 w-8" />}
        openedByDefault={openedByDefault}
        isEditable={false}
      >
        <CardContent className="pt-4">
          {(showRentabilityRows.excessReselling ||
            showRentabilityRows.totalReselling ||
            showRentabilityRows.selfSubsistence) && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{quickQuoteT('installation_type')}</TableHead>
                  <TableHead>{quickQuoteT('rentability_period')}</TableHead>
                  <TableHead>{quickQuoteT('state_subsidies')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {showRentabilityRows.selfSubsistence && (
                  <TableRow>
                    <TableCell>{quickQuoteT('self_subsistence')}</TableCell>
                    <TableCell>
                      {props.isConsentGiven &&
                      props.isIndividualElectricityPriceDefined ? (
                        formatRentabilityPeriod(
                          {
                            years: props.selfSubsistence.rentability.years,
                            months: props.selfSubsistence.rentability.months,
                          },
                          locale,
                        )
                      ) : (
                        <span className="text-red-500">
                          {props.isConsentGiven &&
                          !props.isIndividualElectricityPriceDefined
                            ? quickQuoteT('electricity_price_not_available')
                            : quickQuoteT('consumption_data_not_available')}
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      {customRoundUnit(
                        props.selfSubsistence.stateSubsidies,
                        1,
                      ).toString() + '\u00A0€'}
                    </TableCell>
                    <TableCell className="no-print w-10">
                      <RentabilityChartsCredenza
                        cumulativeIncomesNoLoan={
                          props.isConsentGiven &&
                          props.isIndividualElectricityPriceDefined
                            ? props.selfSubsistence.cumulativeIncomesNoLoan
                            : undefined
                        }
                        cumulativeIncomesWithLoan={
                          props.isConsentGiven &&
                          props.isIndividualElectricityPriceDefined
                            ? props.selfSubsistence.cumulativeIncomesWithLoan
                            : undefined
                        }
                        title={'self_subsistence'}
                        disableButton={!props.isConsentGiven}
                      />
                    </TableCell>
                  </TableRow>
                )}
                {showRentabilityRows.excessReselling && (
                  <TableRow>
                    <TableCell>{quickQuoteT('excess_resell')}</TableCell>
                    <TableCell>
                      {props.isConsentGiven &&
                      props.isIndividualElectricityPriceDefined ? (
                        formatRentabilityPeriod(
                          {
                            years: props.excessReselling.rentability.years,
                            months: props.excessReselling.rentability.months,
                          },
                          locale,
                        )
                      ) : (
                        <span className="text-red-500">
                          {props.isConsentGiven &&
                          !props.isIndividualElectricityPriceDefined
                            ? quickQuoteT('electricity_price_not_available')
                            : quickQuoteT('consumption_data_not_available')}
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      {customRoundUnit(
                        props.excessReselling.stateSubsidies,
                        1,
                      ).toString() + '\u00A0€'}
                    </TableCell>
                    <TableCell className="no-print w-10">
                      <RentabilityChartsCredenza
                        cumulativeIncomesNoLoan={
                          props.isConsentGiven &&
                          props.isIndividualElectricityPriceDefined
                            ? props.excessReselling.cumulativeIncomesNoLoan
                            : undefined
                        }
                        cumulativeIncomesWithLoan={
                          props.isConsentGiven &&
                          props.isIndividualElectricityPriceDefined
                            ? props.excessReselling.cumulativeIncomesWithLoan
                            : undefined
                        }
                        title={'excess_reselling'}
                        disableButton={!props.isConsentGiven}
                      />
                    </TableCell>
                  </TableRow>
                )}
                {showRentabilityRows.totalReselling && (
                  <TableRow>
                    <TableCell>{quickQuoteT('total_resell')}</TableCell>
                    <TableCell>
                      {formatRentabilityPeriod(
                        {
                          years: totalReselling.rentability.years,
                          months: totalReselling.rentability.months,
                        },
                        locale,
                      )}
                    </TableCell>
                    <TableCell>
                      {customRoundUnit(
                        totalReselling.stateSubsidies,
                        1,
                      ).toString() + '\u00A0€'}
                    </TableCell>
                    <TableCell className="no-print w-10">
                      <RentabilityChartsCredenza
                        cumulativeIncomesNoLoan={
                          totalReselling.cumulativeIncomesNoLoan
                        }
                        cumulativeIncomesWithLoan={
                          totalReselling.cumulativeIncomesWithLoan
                        }
                        title={'total_reselling'}
                        disableButton={false} // always enabled
                      />
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
          {isPdfPage && (
            <div className="mt-4 flex w-full flex-col items-center justify-center">
              <RentabilityChartsPdf
                cumulativeIncomesNoLoan={totalReselling.cumulativeIncomesNoLoan}
                cumulativeIncomesWithLoan={
                  totalReselling.cumulativeIncomesWithLoan
                }
                title={'total_reselling'}
              />
              <RentabilityChartsPdf
                cumulativeIncomesNoLoan={
                  props.isConsentGiven &&
                  props.isIndividualElectricityPriceDefined
                    ? props.excessReselling.cumulativeIncomesNoLoan
                    : undefined
                }
                cumulativeIncomesWithLoan={
                  props.isConsentGiven &&
                  props.isIndividualElectricityPriceDefined
                    ? props.excessReselling.cumulativeIncomesWithLoan
                    : undefined
                }
                title={'excess_reselling'}
              />
              <RentabilityChartsPdf
                cumulativeIncomesNoLoan={
                  props.isConsentGiven &&
                  props.isIndividualElectricityPriceDefined
                    ? props.selfSubsistence.cumulativeIncomesNoLoan
                    : undefined
                }
                cumulativeIncomesWithLoan={
                  props.isConsentGiven &&
                  props.isIndividualElectricityPriceDefined
                    ? props.selfSubsistence.cumulativeIncomesWithLoan
                    : undefined
                }
                title={'self_subsistence'}
              />
            </div>
          )}
        </CardContent>
      </CollapsibleCard>
    </>
  )
}

interface RentabilityChartsCredenzaProps {
  cumulativeIncomesNoLoan?: Tuple<240, number>
  cumulativeIncomesWithLoan?: Tuple<240, number>
  title: string
  disableButton: boolean
}

export const RentabilityChartsCredenza = ({
  cumulativeIncomesNoLoan,
  cumulativeIncomesWithLoan,
  title,
  disableButton,
}: RentabilityChartsCredenzaProps) => {
  const rentabilityT = useTranslations('users.rentability')
  const [isOpen, setIsOpen] = React.useState(false)
  return (
    <Credenza open={isOpen} onOpenChange={setIsOpen}>
      <CredenzaTrigger asChild>
        <Button
          type="button"
          className="!m-0 h-11 w-11 border-primary p-2"
          variant={'outline'}
          onClick={(e: React.MouseEvent) => e.stopPropagation()}
          disabled={disableButton || !cumulativeIncomesNoLoan}
        >
          <ChartSpline strokeWidth={2} />
        </Button>
      </CredenzaTrigger>
      <CredenzaContent
        className={
          'flex w-full !max-w-none flex-col md:w-5/6 ' +
          (cumulativeIncomesWithLoan ? ' lg:w-3/4' : ' lg:w-[800px]')
        }
      >
        <CredenzaHeader className="w-full">
          <CredenzaTitle className="w-full pb-4 text-center text-3xl font-semibold">
            {rentabilityT(title)}
          </CredenzaTitle>
          <CredenzaDescription className="text-left text-sm">
            {rentabilityT('rentability_chart_description')}
          </CredenzaDescription>
        </CredenzaHeader>
        <div
          className={
            'flex w-full flex-col items-center gap-9 md:m-4' +
            (cumulativeIncomesWithLoan ? ' lg:flex-row' : '')
          }
        >
          {cumulativeIncomesNoLoan && (
            <RentabilityAreaChart
              cumulativeIncome={cumulativeIncomesNoLoan}
              textLegend={rentabilityT('cumulative_income_no_loan')}
              className={
                'w-full pb-4 pr-4 md:w-3/4' +
                (cumulativeIncomesWithLoan ? ' lg:w-1/2' : '')
              }
            />
          )}
          {cumulativeIncomesWithLoan && (
            <RentabilityAreaChart
              cumulativeIncome={cumulativeIncomesWithLoan}
              textLegend={rentabilityT('cumulative_income_with_loan')}
              className="w-full pb-4 pr-4 md:w-3/4 lg:w-1/2"
            />
          )}
        </div>
      </CredenzaContent>
    </Credenza>
  )
}

interface RentabilityChartsPdfProps {
  cumulativeIncomesNoLoan?: Tuple<240, number>
  cumulativeIncomesWithLoan?: Tuple<240, number>
  title: string
}

export const RentabilityChartsPdf = ({
  cumulativeIncomesNoLoan,
  cumulativeIncomesWithLoan,
  title,
}: RentabilityChartsPdfProps) => {
  const rentabilityT = useTranslations('users.rentability')
  if (!cumulativeIncomesNoLoan) {
    return null
  }
  return (
    <Card>
      <CardContent className={'avoid-break flex w-full flex-col pt-5'}>
        <CardHeader className="w-full">
          <CardTitle className="w-full pb-4 text-center text-3xl font-semibold">
            {rentabilityT(title)}
          </CardTitle>
          <CardDescription className="text-left text-sm">
            {rentabilityT('rentability_chart_description')}
          </CardDescription>
        </CardHeader>
        <div className={'flex w-full flex-col items-center gap-9'}>
          <RentabilityAreaChart
            cumulativeIncome={cumulativeIncomesNoLoan}
            textLegend={rentabilityT('cumulative_income_no_loan')}
            className={'w-3/4 pb-4 pr-4'}
          />
          {cumulativeIncomesWithLoan && (
            <RentabilityAreaChart
              cumulativeIncome={cumulativeIncomesWithLoan}
              textLegend={rentabilityT('cumulative_income_with_loan')}
              className="w-3/4 pb-4 pr-4"
            />
          )}
        </div>
      </CardContent>
    </Card>
  )
}
