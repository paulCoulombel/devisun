import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { formatDate } from '@/lib/utils/formatters'
import { QuickQuoteHeader } from '@/server/routers/globalDR/globalDR.schema'
import { isAuthorized } from '@/server/routers/globalDR/globalDR.service'
import { Role } from '@prisma/client'
import { ColumnDef } from '@tanstack/react-table'
import { Eye, MoreHorizontal, Snowflake, Trash2 } from 'lucide-react'
import { CrossOrCheck } from '../../utils/cross-or-check'
import { SortableHeader } from '../sortable-header'

export const generateQuickQuoteColumns: (
  dataScopeT: (arg: string) => string,
  commonT: (arg: string) => string,
  /**
   * The callback function should use the router from next/navigation to redirect to :
   * `/users/quickQuote/${quickQuoteId}`
   */
  redirectCallback: (quickQuoteId: string) => void,
  freezeQuickQuote: (quickQuoteId: string) => void,
  deleteQuickQuote: (quickQuoteId: string) => void,
  userRole: Role,
) => ColumnDef<QuickQuoteHeader>[] = (
  dataScopeT,
  commonT,
  redirectCallback,
  freezeQuickQuote,
  deleteQuickQuote,
  userRole,
) => [
  {
    accessorKey: 'frozen',
    header: () => <div>{dataScopeT('frozen')}</div>,
    cell: ({ row }) => <CrossOrCheck isCheck={row.getValue('frozen')} />,
  },
  {
    accessorKey: 'quickQuoteName',
    header: () => <div>{dataScopeT('quick_quote_name')}</div>,

    cell: ({ row }) => (
      <div className="text-left">{row.getValue('quickQuoteName')}</div>
    ),
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => (
      <SortableHeader column={column} header={dataScopeT('created_at')} />
    ),
    cell: ({ row }) => (
      <div className="pl-4">
        {formatDate(row.getValue('createdAt'), 'dd MMM yyyy')}
      </div>
    ),
  },
  {
    accessorKey: 'creatorName',
    header: ({ column }) => (
      <SortableHeader column={column} header={dataScopeT('created_by')} />
    ),
    cell: ({ row }) => (
      <div className="pl-4">{row.getValue('creatorName')}</div>
    ),
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const quickQuoteHeader = row.original

      return (
        <div className="flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">{commonT('open_menu')}</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => redirectCallback(quickQuoteHeader.id)}
                className="flex items-center gap-1"
              >
                <Eye className="h-4 w-4" />
                {commonT('details')}
              </DropdownMenuItem>
              {!quickQuoteHeader.frozen && (
                <DropdownMenuItem
                  onClick={() => freezeQuickQuote(quickQuoteHeader.id)}
                  className="flex items-center gap-1"
                >
                  <Snowflake className="h-4 w-4" />
                  {commonT('freeze')}
                </DropdownMenuItem>
              )}
              {isAuthorized(userRole, 'SUPERUSER') && (
                <DropdownMenuItem
                  onClick={() => deleteQuickQuote(quickQuoteHeader.id)}
                  className="flex items-center gap-1"
                >
                  <Trash2 className="h-4 w-4" />
                  {commonT('delete')}
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )
    },
  },
]
