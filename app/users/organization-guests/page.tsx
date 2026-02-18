'use client'
import { DataTable } from '@/components/custom-components/tables/data-table'
import { generateGuestsColumns } from '@/components/custom-components/tables/guests/guests-columns'
import TableSkeleton from '@/components/custom-components/tables/tableSkeleton'
import { Button } from '@/components/ui/button'
import {
  Credenza,
  CredenzaClose,
  CredenzaContent,
  CredenzaTitle,
  CredenzaTrigger,
} from '@/components/ui/credenza'

import { FormInput } from '@/components/custom-components/forms/form-input'
import { Checkbox } from '@/components/ui/checkbox'
import { Form, FormField } from '@/components/ui/form'
import { Label } from '@/components/ui/label'
import { Toaster } from '@/components/ui/sonner'
import { trpc } from '@/server/client'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { generateGuestFormSchema, GuestFormData } from './formSchema'

export default function GuestListPage() {
  const commonT = useTranslations('common')
  const guestT = useTranslations('users.guests')
  const form = useForm<GuestFormData>({
    resolver: zodResolver(generateGuestFormSchema(commonT, guestT)),
    defaultValues: {
      email: '',
      isLinkyUsagePoint: true,
    },
  })
  const {
    refetch: refetchGuestList,
    data: guestList,
    isFetching,
  } = trpc.guest.getGuestList.useQuery()
  const inviteGuestMutation = trpc.enedis.sendInvitationLink.useMutation({
    onSuccess: () => {
      toast.success(guestT('invitation_sent'))
    },
  })

  if (isFetching || !guestList) return <TableSkeleton rowsCount={6} />

  const columns = generateGuestsColumns(guestT, commonT)

  const handleSubmit = async ({ email, isLinkyUsagePoint }: GuestFormData) => {
    await inviteGuestMutation.mutateAsync({ email, isLinkyUsagePoint })
    form.reset()
  }

  return (
    <div className="m-4">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{guestT('guests')}</h1>
          <p className="text-muted-foreground">
            {guestT('guests_description')}
          </p>
        </div>
        <Credenza>
          <CredenzaTrigger asChild>
            <Button>{guestT('invite_guest')}</Button>
          </CredenzaTrigger>
          <CredenzaContent>
            <CredenzaTitle className="text-xl font-semibold">
              {guestT('invite_guest')}
            </CredenzaTitle>
            <p>{guestT('invite_explanation')}</p>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)}>
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormInput
                      field={field}
                      label={commonT('email')}
                      placeholder={commonT('email_placeholder')}
                      className=""
                    />
                  )}
                />
                <FormField
                  name="isLinkyUsagePoint"
                  control={form.control}
                  render={({ field }) => (
                    <div className="mb-10 mt-6 flex items-center space-x-2">
                      <Checkbox
                        id="isLinkyUsagePoint"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                      <Label
                        htmlFor="isLinkyUsagePoint"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {guestT('is_Linky_usage_point')}
                      </Label>
                    </div>
                  )}
                />
                <CredenzaClose asChild>
                  <Button
                    type="submit"
                    className="mt-4 flex justify-self-center"
                    disabled={inviteGuestMutation.isPending}
                  >
                    {commonT('send')}
                  </Button>
                </CredenzaClose>
              </form>
            </Form>
          </CredenzaContent>
        </Credenza>
      </div>
      <DataTable
        columns={columns}
        commonT={commonT}
        data={guestList.map((guest) => ({
          lastName: guest.lastName,
          firstName: guest.firstName,
          streetAddress: guest.streetAddress,
          city: guest.city,
          usagePointId: guest.usagePointId,
          email: guest.email,
        }))}
        noResultMessage={guestT('no_guests_found')}
        filter={{
          columnToFilter: 'lastName',
          filterInputPlaceholder: guestT('filter_by_name'),
        }}
        fixedFirstColumn
      />
      <Toaster richColors />
    </div>
  )
}
