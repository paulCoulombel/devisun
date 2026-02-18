import { ColumnDef } from '@tanstack/react-table'
import { SortableHeader } from '../sortable-header'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { MoreHorizontal, TrashIcon, UserCheck } from 'lucide-react'

export const generateContactFormColumns: ({
  commonT,
  contactInformationT,
  onDelete,
  onContacted,
}: {
  commonT: (arg: string) => string
  contactInformationT: (arg: string) => string
  onContacted: (id: string) => void
  onDelete: (id: string) => void
}) => ColumnDef<{
  id: string
  firstName: string
  lastName: string
  phone: string
  email: string
  additionalInformation: string | null
  createdAt: string
  contactedAt: string | null
}>[] = ({ commonT, contactInformationT, onDelete, onContacted }) => [
  {
    accessorKey: 'companyName',
    header: ({ column }) => {
      return (
        <SortableHeader
          column={column}
          header={contactInformationT('company_name')}
        />
      )
    },
    cell: ({ row }) => (
      <div className="pl-4 font-medium">{row.getValue('companyName')}</div>
    ),
  },
  {
    accessorKey: 'contactedAt',
    header: ({ column }) => {
      return (
        <SortableHeader
          column={column}
          header={contactInformationT('contacted_at')}
        />
      )
    },
    cell: ({ row }) => {
      const date: Date | null = row.getValue('contactedAt')
      return (
        <div className="text-center">
          {date
            ? new Intl.DateTimeFormat('fr-FR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              }).format(new Date(date))
            : '-'}
        </div>
      )
    },
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => {
      return (
        <SortableHeader
          column={column}
          header={contactInformationT('created_at')}
        />
      )
    },
    cell: ({ row }) => {
      const date: Date = row.getValue('createdAt')
      return (
        <div className="text-center">
          {new Intl.DateTimeFormat('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }).format(new Date(date))}
        </div>
      )
    },
  },
  {
    accessorKey: 'firstName',
    header: ({ column }) => {
      return (
        <SortableHeader
          column={column}
          header={contactInformationT('first_name')}
        />
      )
    },
    cell: ({ row }) => (
      <div className="pl-4 font-medium">{row.getValue('firstName')}</div>
    ),
  },
  {
    accessorKey: 'lastName',
    header: ({ column }) => {
      return (
        <SortableHeader
          column={column}
          header={contactInformationT('last_name')}
        />
      )
    },
    cell: ({ row }) => (
      <div className="pl-4 font-medium">{row.getValue('lastName')}</div>
    ),
  },
  {
    accessorKey: 'email',
    header: ({ column }) => {
      return (
        <SortableHeader column={column} header={contactInformationT('email')} />
      )
    },
    cell: ({ row }) => <div className="pl-4">{row.getValue('email')}</div>,
  },
  {
    accessorKey: 'phone',
    header: ({ column }) => {
      return (
        <SortableHeader column={column} header={contactInformationT('phone')} />
      )
    },
    cell: ({ row }) => <div className="pl-4">{row.getValue('phone')}</div>,
  },
  {
    accessorKey: 'additionalInformation',
    header: contactInformationT('additional_information'),
    cell: ({ row }) => {
      const additionalInfo: string | null = row.getValue(
        'additionalInformation',
      )
      return <div className="max-w-xs truncate">{additionalInfo || '-'}</div>
    },
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const contactInformation = row.original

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
              <DropdownMenuItem
                className="flex w-full cursor-pointer justify-end gap-2"
                onClick={() => onContacted(contactInformation.id)}
              >
                {contactInformationT('mark_as_contacted')}
                <UserCheck className="h-4 w-4" />
              </DropdownMenuItem>
              <DropdownMenuItem
                className="flex w-full cursor-pointer justify-end gap-2"
                onClick={() => onDelete(contactInformation.id)}
              >
                {commonT('delete')}
                <TrashIcon className="h-4 w-4" />
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )
    },
  },
]
