'use client'
import CollapsibleCard from '@/components/collapsible-card'
import { CardContent } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { customRoundUnit, formatCurrency } from '@/lib/utils/formatters'
import { TableOfContents } from 'lucide-react'
import { useTranslations } from 'next-intl'

export type PriceDetailsSectionProps = {
  openedByDefault: boolean
  pvArrayPrice: number // Price of the panels and the structure
  fuseBoxPrice: number // Price of the fuse box
  laborPrice: number // Price of the labor (on site and in the workshop)
  inverterPrice: number // Price of the inverter
  cablePrice: number // Price of the cables (ac and dc)
  otherPrice: number // Price of the rest
  totalPrice: number // Installation price
}

export function PriceDetailsSection({
  pvArrayPrice,
  fuseBoxPrice,
  laborPrice,
  inverterPrice,
  cablePrice,
  otherPrice,
  totalPrice,
  openedByDefault,
}: PriceDetailsSectionProps) {
  const roundToUpperSlice = (value: number, slice: number) => {
    return Math.ceil(value / slice) * slice
  }
  const priceDetailsT = useTranslations('users.quick_quote.price_details')
  const tableContent = [
    {
      section: priceDetailsT('pv_array'),
      price: formatCurrency(roundToUpperSlice(pvArrayPrice, 200)),
      percentage:
        Math.ceil(
          (customRoundUnit(pvArrayPrice, 0) / totalPrice) * 100,
        ).toString() + '\u00A0%',
    },
    {
      section: priceDetailsT('fuse_box'),
      price: formatCurrency(roundToUpperSlice(fuseBoxPrice, 200)),
      percentage:
        Math.ceil(
          (customRoundUnit(fuseBoxPrice, 0) / totalPrice) * 100,
        ).toString() + '\u00A0%',
    },
    {
      section: priceDetailsT('labor'),
      price: formatCurrency(roundToUpperSlice(laborPrice, 200)),
      percentage:
        Math.ceil(
          (customRoundUnit(laborPrice, 0) / totalPrice) * 100,
        ).toString() + '\u00A0%',
    },
    {
      section: priceDetailsT('inverter'),
      price: formatCurrency(roundToUpperSlice(inverterPrice, 200)),
      percentage:
        Math.ceil(
          (customRoundUnit(inverterPrice, 0) / totalPrice) * 100,
        ).toString() + '\u00A0%',
    },
    {
      section: priceDetailsT('cable'),
      price: formatCurrency(roundToUpperSlice(cablePrice, 200)),
      percentage:
        Math.ceil(
          (customRoundUnit(cablePrice, 0) / totalPrice) * 100,
        ).toString() + '\u00A0%',
    },
    {
      section: priceDetailsT('other'),
      price: formatCurrency(roundToUpperSlice(otherPrice, 200)),
      percentage:
        Math.ceil(
          (customRoundUnit(otherPrice, 0) / totalPrice) * 100,
        ).toString() + '\u00A0%',
    },
  ]
  return (
    <>
      <CollapsibleCard
        cardTitle={priceDetailsT('price_details')}
        icon={<TableOfContents className="h-8 w-8" />}
        openedByDefault={openedByDefault}
        isEditable={false}
        className="avoid-break border-foreground/50"
      >
        <CardContent className="pt-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{priceDetailsT('section')}</TableHead>
                <TableHead>{priceDetailsT('approximate_price')}</TableHead>
                <TableHead>{priceDetailsT('approximate_percentage')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tableContent.map((item, index) => (
                <TableRow key={index}>
                  <TableCell>{item.section}</TableCell>
                  <TableCell>~{item.price}</TableCell>
                  <TableCell>~{item.percentage}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </CollapsibleCard>
    </>
  )
}
