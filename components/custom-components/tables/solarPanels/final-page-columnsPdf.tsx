import {
  addUnit,
  customRoundFloat,
  formatCurrency,
} from '@/lib/utils/formatters'
import { PanelDataDisplay } from '@/objects/type'
import { ColumnDef } from '@tanstack/react-table'
import clsx from 'clsx'

export const generateSolarPanelFinalPagePdfColumns: (
  dataScopeT: (arg: string) => string,
  commonT: (arg: string) => string,
) => ColumnDef<PanelDataDisplay>[] = (t, commonT) => [
  {
    accessorKey: 'Name',
    header: () => <div className="text-nowrap">{t('name')}</div>,
    cell: ({ row }) => (
      <div
        className={clsx('pl-4 sm:text-nowrap', {
          'text-primary': row.original.isChosen,
        })}
      >
        {row.original.label + ' ' + row.original.model}
      </div>
    ),
  },
  {
    accessorKey: 'totalPowerOnSurface',
    header: () => <div className="text-nowrap">{t('total_power')}</div>,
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
    header: () => <div className="text-nowrap">{t('total_price')}</div>,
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
    header: () => <div className="text-nowrap">{commonT('count')}</div>,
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
]
