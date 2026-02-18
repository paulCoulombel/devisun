import { GuestListItem } from '@/server/routers/guest/guest.schema'
import { ColumnDef } from '@tanstack/react-table'

export const generateGuestsColumns: (
  guestT: (arg: string) => string,
  commonT: (arg: string) => string,
) => ColumnDef<
  Pick<
    GuestListItem,
    | 'email'
    | 'lastName'
    | 'firstName'
    | 'streetAddress'
    | 'usagePointId'
    | 'city'
  >
>[] = (guestT, commonT) => [
  {
    accessorKey: 'lastName',
    header: () => <div>{guestT('lastName')}</div>,
    cell: ({ row }) => (
      <div className="text-left">{row.getValue('lastName')}</div>
    ),
  },
  {
    accessorKey: 'email',
    header: () => <div>{guestT('email')}</div>,
    cell: ({ row }) => (
      <div className="text-left">
        {row.getValue('email') || commonT('missing_data')}
      </div>
    ),
  },
  {
    accessorKey: 'firstName',
    header: () => <div>{guestT('firstName')}</div>,
    cell: ({ row }) => (
      <div className="text-left">
        {row.getValue('firstName') || commonT('missing_data')}
      </div>
    ),
  },
  {
    accessorKey: 'streetAddress',
    header: () => <div>{guestT('address')}</div>,
    cell: ({ row }) => (
      <div className="text-left">{row.getValue('streetAddress')}</div>
    ),
  },
  {
    accessorKey: 'city',
    header: () => <div>{guestT('city')}</div>,
    cell: ({ row }) => <div className="text-left">{row.getValue('city')}</div>,
  },
  {
    accessorKey: 'usagePointId',
    header: () => <div>{guestT('usage_point_id')}</div>,
    cell: ({ row }) => (
      <div className="text-left">{row.getValue('usagePointId')}</div>
    ),
  },
]
