import {
  addUnit,
  customRoundFloat,
  formatCurrency,
} from '@/lib/utils/formatters'
import { PanelDataDisplay } from '@/objects/type'
import { ColumnDef } from '@tanstack/react-table'
import clsx from 'clsx'
import { SortableHeader } from '../sortable-header'

export const generateSolarPanelFinalPageColumns: (
  dataScopeT: (arg: string) => string,
  commonT: (arg: string) => string,
) => ColumnDef<PanelDataDisplay>[] = (t, commonT) => [
  {
    accessorKey: 'label',
    header: ({ column }) => {
      return <SortableHeader column={column} header={t('label')} />
    },
    cell: ({ row }) => (
      <div
        className={clsx('pl-4 sm:text-nowrap', {
          'text-primary': row.original.isChosen,
        })}
      >
        {row.getValue('label')}
      </div>
    ),
  },
  {
    accessorKey: 'model',
    header: ({ column }) => (
      <SortableHeader column={column} header={t('model')} />
    ),
    cell: ({ row }) => (
      <div
        className={clsx('pl-4 sm:text-nowrap', {
          'text-primary': row.original.isChosen,
        })}
      >
        {row.getValue('model')}
      </div>
    ),
  },
  {
    accessorKey: 'totalPowerOnSurface',
    header: ({ column }) => (
      <SortableHeader column={column} header={t('total_power')} />
    ),
    cell: ({ row }) => (
      <div
        className={clsx('pl-4', {
          'text-primary': row.original.isChosen,
        })}
      >
        {addUnit(
          customRoundFloat(row.getValue('totalPowerOnSurface'), 2),
          ' kWc',
        )}
      </div>
    ),
  },
  {
    accessorKey: 'totalPriceOnSurface',
    header: ({ column }) => (
      <SortableHeader column={column} header={t('total_price')} />
    ),
    cell: ({ row }) => {
      const totalPriceOnSurface: number = row.getValue('totalPriceOnSurface')
      return (
        <div
          className={clsx('pl-4', {
            'text-primary': row.original.isChosen,
          })}
        >
          {formatCurrency(totalPriceOnSurface)}
        </div>
      )
    },
  },
  {
    accessorKey: 'panelCountOnSurface',
    header: ({ column }) => (
      <SortableHeader column={column} header={commonT('count')} />
    ),
    cell: ({ row }) => (
      <div
        className={clsx('pl-4', {
          'text-primary': row.original.isChosen,
        })}
      >
        {row.getValue('panelCountOnSurface')}
      </div>
    ),
  },
  {
    accessorKey: 'pricePerWc',
    header: ({ column }) => (
      <SortableHeader column={column} header={t('price_per_wc')} />
    ),
    cell: ({ row }) => {
      const pricePerWc: number = row.getValue('pricePerWc')
      return (
        <div
          className={clsx('pl-4', {
            'text-primary': row.original.isChosen,
          })}
        >
          {addUnit(formatCurrency(Math.round(pricePerWc * 100) / 100), '/Wc')}
        </div>
      )
    },
  },
  {
    accessorKey: 'weightPerSquaredMeter',
    header: ({ column }) => (
      <SortableHeader column={column} header={t('weight_per_m2')} />
    ),
    cell: ({ row }) => (
      <div
        className={clsx('pl-4', {
          'text-primary': row.original.isChosen,
        })}
      >
        {addUnit(
          customRoundFloat(row.getValue('weightPerSquaredMeter'), 2),
          ' kg/m²',
        )}
      </div>
    ),
  },
  {
    accessorKey: 'layout',
    header: ({ column }) => (
      <SortableHeader column={column} header={t('layout')} />
    ),
    cell: ({ row }) => (
      <div
        className={clsx('pl-4', {
          'text-primary': row.original.isChosen,
        })}
      >
        {t(row.getValue('layout'))}
      </div>
    ),
  },
]
