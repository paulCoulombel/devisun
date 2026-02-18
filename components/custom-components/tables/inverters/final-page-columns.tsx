import {
  addUnit,
  customRoundFloat,
  formatCurrency,
} from '@/lib/utils/formatters'
import { InverterDataDisplay } from '@/objects/type'
import { ColumnDef } from '@tanstack/react-table'
import clsx from 'clsx'
import { CrossOrCheck } from '../../utils/cross-or-check'
import { SortableHeader } from '../sortable-header'

const generateDynamicInverterColumns = (
  data: InverterDataDisplay[],
  dataScopeT: (arg: string) => string,
) => {
  //We get the maximum number of models in the provided data, it will become the number of dynamic columns that we create
  const maximumNumberOfModels = Math.max(
    ...data.map((d) => d.listInverters.length),
  )

  const dynamicColumns: ColumnDef<InverterDataDisplay>[] = []

  for (let i = 0; i < maximumNumberOfModels; i++) {
    dynamicColumns.push(
      {
        id: `model_${i}`,
        header: () => (
          <div className="text-nowrap">
            {dataScopeT('model') + ' ' + (i + 1).toString()}
          </div>
        ),
        accessorFn: (row) => row.listInverters[i]?.model,
        cell: ({ row }) => (
          <span className={clsx({ 'text-primary': row.original.isChosen })}>
            {row.getValue(`model_${i}`)}
          </span>
        ),
      },
      {
        id: `modelNb_${i}`,
        header: () => <div className="text-nowrap">{dataScopeT('number')}</div>,
        accessorFn: (row) => row.listInverters[i]?.count ?? '',
        cell: ({ row }) => (
          <span className={clsx({ 'text-primary': row.original.isChosen })}>
            {row.getValue(`modelNb_${i}`)}
          </span>
        ),
      },
    )
  }
  return dynamicColumns
}

export const generateFinalPageInverterColumns: (
  dataScopeT: (arg: string) => string,
  commonT: (arg: string) => string,
  inverters: InverterDataDisplay[],
) => ColumnDef<InverterDataDisplay>[] = (dataScopeT, commonT, data) => [
  {
    accessorKey: 'isMicroInverter',
    header: () => <div>{dataScopeT('micro_inverter')}</div>,
    cell: ({ row }) => (
      <div className="pl-4">
        <CrossOrCheck isCheck={row.getValue('isMicroInverter')} />
      </div>
    ),
  },
  {
    accessorKey: 'label',
    header: ({ column }) => (
      <SortableHeader column={column} header={dataScopeT('label')} />
    ),
    cell: ({ row }) => (
      <div
        className={clsx('pl-4', {
          'text-primary': row.original.isChosen,
        })}
      >
        {row.getValue('label')}
      </div>
    ),
  },
  {
    accessorKey: 'totalPrice',
    header: ({ column }) => (
      <SortableHeader column={column} header={dataScopeT('total_price')} />
    ),
    cell: ({ row }) => (
      <div
        className={clsx('pl-4', {
          'text-primary': row.original.isChosen,
        })}
      >
        {formatCurrency(row.getValue('totalPrice'))}
      </div>
    ),
  },
  ...generateDynamicInverterColumns(data, dataScopeT),
]
