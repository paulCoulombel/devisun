'use client'

import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from '@tanstack/react-table'

import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import clsx from 'clsx'
import { useState } from 'react'
import FilterInput from './filterInput'

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  filter?: {
    filterInputPlaceholder: string
    columnToFilter: string
  }
  noResultMessage: string
  /**
   * This is the result of the `useTranslations` hook from `next-intl` call in the parent component,
   * with "common" as the only parameter.
   */
  commonT: (arg: string) => string
  fixedFirstColumn?: boolean
}

export function DataTable<TData, TValue>({
  columns,
  data,
  filter,
  noResultMessage,
  commonT,
  fixedFirstColumn,
}: DataTableProps<TData, TValue>) {
  const { filterInputPlaceholder, columnToFilter } = filter || {
    filterInputPlaceholder: undefined,
    columnToFilter: undefined,
  }
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageIndex: 0,
        pageSize: 6,
      },
    },
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnFiltersChange: setColumnFilters,
    state: {
      sorting,
      columnFilters,
    },
  })

  return (
    <div>
      {!!filter && !!filter.columnToFilter && !!filterInputPlaceholder && (
        <div className="flex items-center py-4">
          <FilterInput
            columnToFilter={columnToFilter}
            table={table}
            placeholder={filterInputPlaceholder}
          />
        </div>
      )}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header, index) => {
                  return (
                    <TableHead
                      className={clsx(
                        {
                          'sticky left-0 z-10': fixedFirstColumn && index === 0,
                        },
                        'bg-background',
                      )}
                      key={header.id}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row, indexRow) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                >
                  {row.getVisibleCells().map((cell, indexCell) => (
                    <TableCell
                      className={clsx(
                        {
                          'sticky left-0 z-10':
                            fixedFirstColumn && indexCell === 0,
                        },
                        'bg-background',
                        {
                          'bg-card': indexRow % 2 === 0,
                        },
                      )}
                      key={cell.id}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  {noResultMessage}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end space-x-2 py-4">
        <Button
          variant="default"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          {commonT('previous')}
        </Button>
        <Button
          variant="default"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          {commonT('next')}
        </Button>
      </div>
    </div>
  )
}
