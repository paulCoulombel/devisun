import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  addUnit,
  formatCurrency,
  formatMinsIntoHours,
} from '@/lib/utils/formatters'
import { Structure } from '@prisma/client'
import { ColumnDef } from '@tanstack/react-table'
import { MoreHorizontal } from 'lucide-react'
import { SortableHeader } from '../sortable-header'

export const generateStructureColumns: (
  dataScopeT: (arg: string) => string,
  commonT: (arg: string) => string,
) => ColumnDef<Structure>[] = (t, commonT) => [
  {
    accessorKey: 'label',
    header: ({ column }) => {
      return <SortableHeader column={column} header={t('label')} />
    },
    cell: ({ row }) => (
      <div className="pl-4 sm:text-nowrap">{row.getValue('label')}</div>
    ),
  },
  {
    accessorKey: 'pricePerWc',
    header: ({ column }) => {
      return <SortableHeader column={column} header={t('price_per_wc')} />
    },
    cell: ({ row }) => (
      <div>{addUnit(formatCurrency(row.getValue('pricePerWc')), '/Wc')}</div>
    ),
  },
  {
    accessorKey: 'timePerInverter',
    header: t('time_per_inverter'),
    cell: ({ row }) => (
      <div>{formatMinsIntoHours(row.getValue('timePerInverter'))}</div>
    ),
  },
  {
    accessorKey: 'timePerMicro',
    header: t('time_per_micro'),
    cell: ({ row }) => (
      <div>{formatMinsIntoHours(row.getValue('timePerMicro'))}</div>
    ),
  },
  {
    accessorKey: 'timePerPanel',
    header: t('time_per_panel'),
    cell: ({ row }) => (
      <div>{formatMinsIntoHours(row.getValue('timePerPanel'))}</div>
    ),
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const payment = row.original

      return (
        <div className="flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              {/* TODO : Change the available actions. */}
              <DropdownMenuItem
                onClick={() => navigator.clipboard.writeText(payment.id)}
              >
                Copy payment ID
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>View customer</DropdownMenuItem>
              <DropdownMenuItem>View payment details</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )
    },
  },
]
