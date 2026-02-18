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
import { DataPanel, Role } from '@prisma/client'
import { ColumnDef } from '@tanstack/react-table'
import { MoreHorizontal, Pen, Trash } from 'lucide-react'
import { CrossOrCheck } from '../../utils/cross-or-check'
import { SortableHeader } from '../sortable-header'

export const generateSolarPanelColumns: (
  solarPanelsT: (arg: string) => string,
  commonT: (arg: string) => string,
  deletePanel: (id: string) => void,
  editPanel: (id: string) => void,
  userRole: Role | undefined,
) => ColumnDef<DataPanel>[] = (
  solarPanelsT,
  commonT,
  deletePanel,
  editPanel,
  userRole,
) => [
  {
    accessorKey: 'label',
    header: ({ column }) => {
      return <SortableHeader column={column} header={solarPanelsT('label')} />
    },
    cell: ({ row }) => (
      <div className="pl-4 sm:text-nowrap">{row.getValue('label')}</div>
    ),
  },
  {
    accessorKey: 'model',
    header: ({ column }) => {
      return <SortableHeader column={column} header={solarPanelsT('model')} />
    },
    cell: ({ row }) => (
      <div className="pl-4 sm:text-nowrap">{row.getValue('model')}</div>
    ),
  },
  {
    accessorKey: 'power',
    header: ({ column }) => {
      return <SortableHeader column={column} header={solarPanelsT('power')} />
    },
    cell: ({ row }) => {
      const powerInKw: number = row.getValue('power')
      return (
        <div className="text-center">{addUnit(powerInKw * 1000, 'Wc')}</div>
      )
    },
  },
  {
    accessorKey: 'price',
    header: ({ column }) => {
      return <SortableHeader column={column} header={solarPanelsT('price')} />
    },
    cell: ({ row }) => (
      <div className="text-center">{formatCurrency(row.getValue('price'))}</div>
    ),
  },
  {
    accessorKey: 'materialGuarantee',
    header: solarPanelsT('material_guarantee'),
    cell: ({ row }) => (
      <div className="text-nowrap">
        {addUnit(row.getValue('materialGuarantee'), ' ' + commonT('years'))}
      </div>
    ),
  },
  {
    accessorKey: 'productionGuarantee',
    header: solarPanelsT('production_guarantee'),
    cell: ({ row }) => (
      <div className="text-nowrap">
        {addUnit(row.getValue('productionGuarantee'), ' ' + commonT('years'))}
      </div>
    ),
  },
  {
    accessorKey: 'xDimension',
    header: solarPanelsT('x_dimension'),
    cell: ({ row }) => (
      <div className="text-center">
        {addUnit(row.getValue('xDimension'), 'm')}
      </div>
    ),
  },
  {
    accessorKey: 'yDimension',
    header: solarPanelsT('y_dimension'),
    cell: ({ row }) => (
      <div className="text-center">
        {addUnit(row.getValue('yDimension'), 'm')}
      </div>
    ),
  },
  {
    accessorKey: 'weight',
    header: solarPanelsT('weight'),
    cell: ({ row }) => (
      <div className="text-center">{addUnit(row.getValue('weight'), 'kg')}</div>
    ),
  },
  {
    accessorKey: 'current',
    header: solarPanelsT('current'),
    cell: ({ row }) => <div>{addUnit(row.getValue('current'), 'A')}</div>,
  },
  {
    accessorKey: 'tension',
    header: solarPanelsT('tension'),
    cell: ({ row }) => <div>{addUnit(row.getValue('tension'), 'V')}</div>,
  },
  { accessorKey: 'yield', header: solarPanelsT('yield') },
  {
    accessorKey: 'bifacial',
    header: solarPanelsT('bifacial'),
    cell: ({ row }) => <CrossOrCheck isCheck={row.getValue('bifacial')} />,
  },
  {
    accessorKey: 'mark',
    header: ({ column }) => {
      return <SortableHeader column={column} header={solarPanelsT('mark')} />
    },
    cell: ({ row }) => (
      <div className="text-center">{addUnit(row.getValue('mark'), '/20')}</div>
    ),
  },

  {
    id: 'actions',
    cell: ({ row }) => {
      const panel = row.original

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
                {panel.label + ' ' + panel.model}
              </DropdownMenuLabel>
              <DropdownMenuItem
                className="flex w-full cursor-pointer justify-end gap-2"
                onClick={() => editPanel(panel.id)}
              >
                {commonT('edit')}
                <Pen className="h-4 w-4" />
              </DropdownMenuItem>
              {can({ userRole, accessLevel: 'SUPERUSER' }) && (
                <DropdownMenuItem
                  className="flex w-full cursor-pointer justify-end gap-2"
                  onClick={() => deletePanel(panel.id)}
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
