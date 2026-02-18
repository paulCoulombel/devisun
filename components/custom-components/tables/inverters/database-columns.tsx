import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { can } from '@/lib/utils/can'
import { addUnit, formatCurrency } from '@/lib/utils/formatters'
import { DataInverter, Role } from '@prisma/client'
import { ColumnDef } from '@tanstack/react-table'
import { MoreHorizontal, Pen, Trash } from 'lucide-react'
import { CrossOrCheck } from '../../utils/cross-or-check'
import FilterHeaderSelect from '../filter-header-select'
import { SortableHeader } from '../sortable-header'

export const generateInverterColumns: (
  dataScopeT: (arg: string) => string,
  commonT: (arg: string) => string,
  onDelete: (id: string) => void,
  onEdit: (id: string) => void,
  userRole: Role | undefined,
) => ColumnDef<DataInverter>[] = (t, commonT, onDelete, onEdit, userRole) => [
  {
    accessorKey: 'model',
    header: ({ column }) => {
      return <SortableHeader column={column} header={t('model')} />
    },
  },
  {
    accessorKey: 'label',
    header: ({ table, column }) => {
      const columnValues = table
        .getCoreRowModel()
        .rows.map((row) => row.getValue('label'))
      const uniqueValues = Array.from(new Set(columnValues))
      return (
        <FilterHeaderSelect
          column={column}
          filterOptions={uniqueValues}
          placeholder={t('label')}
          resetFilterTranslation={commonT('cancel')}
        />
      )
    },
  },
  {
    accessorKey: 'microInverter',
    header: t('micro_inverter'),
    cell: ({ row }) => <CrossOrCheck isCheck={row.getValue('microInverter')} />,
  },
  {
    accessorKey: 'price',
    header: ({ column }) => {
      return <SortableHeader column={column} header={t('price')} />
    },
    cell: ({ row }) => <div>{formatCurrency(row.getValue('price'))}</div>,
  },
  {
    accessorKey: 'power',
    header: ({ column }) => {
      return <SortableHeader column={column} header={t('power')} />
    },
    cell: ({ row }) => <div>{addUnit(row.getValue('power'), ' kW')}</div>,
  },
  {
    accessorKey: 'guarantee',
    header: t('guarantee'),
    cell: ({ row }) => (
      <div>{addUnit(row.getValue('guarantee'), ' ' + commonT('years'))}</div>
    ),
  },
  {
    accessorKey: 'currentMPP',
    header: t('current_mpp'),
    cell: ({ row }) => <div>{addUnit(row.getValue('currentMPP'), 'A')}</div>,
  },
  {
    accessorKey: 'tensionMPPMin',
    header: t('tension_mpp_min'),
    cell: ({ row }) => <div>{addUnit(row.getValue('tensionMPPMin'), 'V')}</div>,
  },
  {
    accessorKey: 'tensionMPPMax',
    header: t('tension_mpp_max'),
    cell: ({ row }) => <div>{addUnit(row.getValue('tensionMPPMax'), 'V')}</div>,
  },
  {
    accessorKey: 'yield',
    header: t('yield'),
  },
  {
    accessorKey: 'entry',
    header: t('entry'),
  },
  {
    accessorKey: 'stringPerEntry',
    header: t('string_per_entry'),
  },
  {
    accessorKey: 'mark',
    header: ({ column }) => {
      return <SortableHeader column={column} header={t('mark')} />
    },
    cell: ({ row }) => <div>{addUnit(row.getValue('mark'), '/20')}</div>,
  },

  {
    id: 'actions',
    cell: ({ row }) => {
      const inverter = row.original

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
              <DropdownMenuLabel>
                {inverter.label + ' ' + inverter.model}
              </DropdownMenuLabel>
              <DropdownMenuItem
                className="flex w-full cursor-pointer justify-end gap-2"
                onClick={() => onEdit(inverter.id)}
              >
                {commonT('edit')}
                <Pen className="h-4 w-4" />
              </DropdownMenuItem>
              {can({ userRole, accessLevel: 'SUPERUSER' }) && (
                <DropdownMenuItem
                  className="flex w-full cursor-pointer justify-end gap-2"
                  onClick={() => onDelete(inverter.id)}
                >
                  {commonT('delete')}
                  <Trash className="h-4 w-4" />
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )
    },
  },
]
