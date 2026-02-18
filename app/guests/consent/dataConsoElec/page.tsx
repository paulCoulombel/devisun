'use client'
import { FormInput } from '@/components/custom-components/forms/form-input'
import { FormRadio } from '@/components/custom-components/forms/form-radio'
import { FormSwitch } from '@/components/custom-components/forms/form-switch'
import BasicErrorPage from '@/components/custom-components/special-pages/basic-error-page'
import SpinnerPage from '@/components/custom-components/special-pages/spinner-page'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Credenza,
  CredenzaContent,
  CredenzaDescription,
  CredenzaTitle,
  CredenzaTrigger,
} from '@/components/ui/credenza'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table'
import { trpc } from '@/server/client'
import { zodResolver } from '@hookform/resolvers/zod'
import { TrashIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useTheme } from 'next-themes'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useFieldArray, useForm, useFormContext } from 'react-hook-form'
import { toast, Toaster } from 'sonner'
import { z } from 'zod'
import CustomerJourney from './CustomerJourney.mdx'

const generateGuestFormSchema = (
  commonT: ReturnType<typeof useTranslations>,
  guestT: ReturnType<typeof useTranslations>,
) =>
  z.discriminatedUnion('isProfessional', [
    z.object({
      isProfessional: z.literal(true),
      typeOfEntity: z.enum([
        'localCollectivity',
        'company',
        'federation',
        'association',
      ]),
      siret: z
        .string({ message: commonT('mandatory_field') })
        .min(14, commonT('invalid_field'))
        .max(14, commonT('invalid_field'))
        .regex(/^[0-9]{14}$/, commonT('invalid_field')),
      companyName: z
        .string({ message: commonT('mandatory_field') })
        .min(1, commonT('mandatory_field')),
      socialDenomination: z
        .string({ message: commonT('mandatory_field') })
        .min(1, commonT('mandatory_field')),
      address: z
        .string({ message: commonT('mandatory_field') })
        .min(1, commonT('mandatory_field')),
      postalCode: z
        .string({ message: commonT('mandatory_field') })
        .min(5, commonT('invalid_field'))
        .max(5, commonT('invalid_field'))
        .regex(/^[0-9]{5}$/, commonT('invalid_field')),
      city: z
        .string({ message: commonT('mandatory_field') })
        .min(1, commonT('mandatory_field')),
      lastName: z
        .string({ message: commonT('mandatory_field') })
        .min(1, commonT('mandatory_field')),
      firstName: z
        .string({ message: commonT('mandatory_field') })
        .min(1, commonT('mandatory_field')),
      gender: z.enum(['male', 'female', 'other']),
      isAuthorized: z.literal(true, {
        message: guestT('is_authorized'),
      }),
      usagePointIds: z.array(z.string()).min(1, commonT('mandatory_field')),
    }),

    z.object({
      isProfessional: z.literal(false),
      gender: z.enum(['male', 'female', 'other']),
      lastName: z
        .string({ message: commonT('mandatory_field') })
        .min(1, commonT('mandatory_field')),
      firstName: z
        .string({ message: commonT('mandatory_field') })
        .min(1, commonT('mandatory_field')),
      address: z
        .string({ message: commonT('mandatory_field') })
        .min(1, commonT('mandatory_field')),
      postalCode: z
        .string({ message: commonT('mandatory_field') })
        .min(5, commonT('invalid_field'))
        .max(5, commonT('invalid_field'))
        .regex(/^[0-9]{5}$/, commonT('invalid_field')),
      city: z
        .string({ message: commonT('mandatory_field') })
        .min(1, commonT('mandatory_field')),
      phone: z
        .string({ message: commonT('mandatory_field') })
        .min(1, commonT('mandatory_field'))
        .regex(/^((\+)33|0|0033)[1-9](\d{2}){4}$/, guestT('invalid_field')),
      email: z
        .string({ message: commonT('mandatory_field') })
        .min(1, commonT('mandatory_field'))
        .email(commonT('mandatory_field')),
      usagePointIds: z.array(z.string()).min(1, commonT('mandatory_field')),
    }),
  ])

export default function Page() {
  const searchParams = useSearchParams()
  const invitationId = searchParams.get('invitationId')
  const router = useRouter()
  const {
    data: organizationInfo,
    isLoading,
    isError,
  } = trpc.enedis.getInfosFromValidInvitation.useQuery({ invitationId })
  const { mutate: createConsent, isPending } =
    trpc.enedis.createConsent.useMutation({
      onSuccess: () => {
        router.push(
          `/guests/consent/dataConsoElec/thanks?firstName=${form.getValues('firstName')}&organizationName=${organizationInfo?.organizationName || 'Devisun'}`,
        )
        toast.success(guestT('consent_success'))
        form.reset()
      },
      onError: () => {
        toast.error(commonT('oops_error'))
      },
    })
  const commonT = useTranslations('common')
  const guestT = useTranslations('users.guests')
  const formSchema = generateGuestFormSchema(commonT, guestT)
  type FormType = z.infer<typeof formSchema>
  const form = useForm<FormType>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      gender: 'other',
      isProfessional: false,
    },
  })
  const { setTheme } = useTheme()
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    setTheme('light')
  }, [setTheme])

  const getCanvasSignature = () => {
    const canvas = canvasRef.current
    if (canvas) {
      return canvas.toDataURL('image/png')
    }
    return ''
  }

  const isCanvasEmpty = (canvas: HTMLCanvasElement): boolean => {
    const ctx = canvas.getContext('2d')
    if (!ctx) return true

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const data = imageData.data
    const sum = data.reduce((acc, val) => acc + val, 0)
    return sum === 0
  }

  const handleFormSubmit = () => {
    const signature = getCanvasSignature()
    const canvas = canvasRef.current
    if (!canvas || isCanvasEmpty(canvas)) {
      toast.error(guestT('signature_required'))
      return
    }

    form.handleSubmit((data) => {
      createConsent({
        isLinkyUsagePoint: false,
        guestInvitationId: invitationId || '',
        guestData: { ...data },
        signature,
        usagePointIds: data.usagePointIds,
      })
    })()
  }

  if (isPending) {
    return <SpinnerPage />
  }

  const isProfessional = form.watch('isProfessional')

  if (isPending) {
    return <SpinnerPage />
  }

  return (
    <main className="m-auto max-w-[min(95%,48rem)]">
      {isLoading ? (
        <SpinnerPage />
      ) : isError || !organizationInfo ? (
        <BasicErrorPage title="Error" content="Invalid Invitation Link" />
      ) : (
        <>
          <CustomerJourney
            components={{
              OrganizationName: () => (
                <span className="text-primary">
                  {organizationInfo.organizationName}
                </span>
              ),
            }}
          />
          <Toaster richColors />

          <div className="mt-8 rounded-lg border p-6">
            <Form {...form}>
              <form className="space-y-6">
                <FormField
                  name="isProfessional"
                  control={form.control}
                  render={({ field }) => (
                    <FormSwitch
                      label={guestT('private_individual')}
                      secondaryLabel={guestT('professional')}
                      field={{ ...field, value: field.value ?? false }}
                    />
                  )}
                />

                {/* Individual Form */}
                <FormField
                  name="gender"
                  control={form.control}
                  render={({ field }) => (
                    <FormRadio
                      label={guestT('gender')}
                      field={{ ...field, value: field.value || 'other' }}
                      radioClassName="flex flex-row justify-start gap-10"
                      radioButtons={[
                        { id: 'male', label: guestT('male') },
                        { id: 'female', label: guestT('female') },
                        { id: 'other', label: guestT('other') },
                      ]}
                    />
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    name="lastName"
                    control={form.control}
                    render={({ field }) => (
                      <FormInput
                        label={guestT('last_name')}
                        placeholder={guestT('last_name')}
                        field={{ ...field, value: field.value || '' }}
                      />
                    )}
                  />
                  <FormField
                    name="firstName"
                    control={form.control}
                    render={({ field }) => (
                      <FormInput
                        label={guestT('first_name')}
                        placeholder={guestT('first_name')}
                        field={{ ...field, value: field.value || '' }}
                      />
                    )}
                  />
                </div>

                <FormField
                  name="address"
                  control={form.control}
                  render={({ field }) => (
                    <FormInput
                      label={guestT('address')}
                      placeholder={guestT('address')}
                      field={{ ...field, value: field.value || '' }}
                    />
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    name="postalCode"
                    control={form.control}
                    render={({ field }) => (
                      <FormInput
                        label={guestT('postal_code')}
                        placeholder={guestT('postal_code')}
                        field={{ ...field, value: field.value || '' }}
                      />
                    )}
                  />
                  <FormField
                    name="city"
                    control={form.control}
                    render={({ field }) => (
                      <FormInput
                        label={guestT('city')}
                        placeholder={guestT('city')}
                        field={{ ...field, value: field.value || '' }}
                      />
                    )}
                  />
                </div>
                {!isProfessional ? (
                  <>
                    <FormField
                      name="phone"
                      control={form.control}
                      render={({ field }) => (
                        <FormInput
                          label={guestT('phone')}
                          placeholder={guestT('phone')}
                          field={{ ...field, value: field.value || '' }}
                          type="tel"
                        />
                      )}
                    />
                    <FormField
                      name="email"
                      control={form.control}
                      render={({ field }) => (
                        <FormInput
                          label={guestT('email')}
                          placeholder={guestT('email')}
                          field={{ ...field, value: field.value || '' }}
                          type="email"
                        />
                      )}
                    />
                  </>
                ) : (
                  <>
                    <FormField
                      name="typeOfEntity"
                      control={form.control}
                      render={({ field }) => (
                        <FormRadio
                          label={guestT('type_of_entity')}
                          field={field}
                          radioClassName="flex flex-col justify-start md:gap-10 md:flex-row"
                          radioButtons={[
                            { id: 'company', label: guestT('company') },
                            {
                              id: 'localCollectivity',
                              label: guestT('local_collectivity'),
                            },
                            { id: 'federation', label: guestT('federation') },
                            { id: 'association', label: guestT('association') },
                          ]}
                        />
                      )}
                    />

                    <FormField
                      name="siret"
                      control={form.control}
                      render={({ field }) => (
                        <FormInput
                          label={guestT('siret')}
                          placeholder={guestT('siret')}
                          field={{ ...field, value: field.value || '' }}
                        />
                      )}
                    />

                    <FormField
                      name="companyName"
                      control={form.control}
                      render={({ field }) => (
                        <FormInput
                          label={guestT('company_name')}
                          placeholder={guestT('company_name')}
                          field={{ ...field, value: field.value || '' }}
                        />
                      )}
                    />

                    <FormField
                      name="socialDenomination"
                      control={form.control}
                      render={({ field }) => (
                        <FormInput
                          label={guestT('social_denomination')}
                          placeholder={guestT('social_denomination')}
                          field={{ ...field, value: field.value || '' }}
                        />
                      )}
                    />

                    <FormField
                      name="isAuthorized"
                      control={form.control}
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              className="item-center mt-2 flex"
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>
                              {guestT('is_authorized_label')}
                            </FormLabel>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </>
                )}
                <UsagePointIdFields />
                <div className="flex justify-center">
                  <DrawingCredenza
                    handleFormSubmit={handleFormSubmit}
                    canvasRef={canvasRef as React.RefObject<HTMLCanvasElement>}
                  />
                </div>
              </form>
            </Form>
          </div>
        </>
      )}
    </main>
  )
}

const DrawingCredenza = ({
  handleFormSubmit,
  canvasRef,
}: {
  handleFormSubmit: () => void
  canvasRef: React.RefObject<HTMLCanvasElement> | null
}) => {
  const guestT = useTranslations('users.guests')

  return (
    <Credenza>
      <CredenzaTrigger asChild>
        <Button type="button">{guestT('confirm_and_sign')}</Button>
      </CredenzaTrigger>
      <CredenzaTitle>{''}</CredenzaTitle>
      <CredenzaDescription>{''}</CredenzaDescription>
      <CredenzaContent className="space-y-4 p-4">
        <h2 className="text-center text-lg font-bold">
          {guestT('drawing_field')}
        </h2>
        <WhiteBoard canvasRef={canvasRef} />
        <Button type="submit" onClick={handleFormSubmit} className="w-full">
          {guestT('send')}
        </Button>
      </CredenzaContent>
    </Credenza>
  )
}

const WhiteBoard = ({
  canvasRef,
}: {
  canvasRef: React.RefObject<HTMLCanvasElement> | null
}) => {
  const [isDrawing, setIsDrawing] = useState(false)
  const commonT = useTranslations('common')

  useEffect(() => {
    const canvas = canvasRef?.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    ctx.strokeStyle = 'black'
  }, [])

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true)
    draw(e)
  }

  const stopDrawing = () => {
    setIsDrawing(false)
    const ctx = canvasRef?.current?.getContext('2d')
    ctx?.beginPath() // reset chemin
  }

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return

    const canvas = canvasRef?.current
    const ctx = canvas?.getContext('2d')
    if (!ctx || !canvas) return

    let x, y
    if ('touches' in e) {
      const rect = canvas.getBoundingClientRect()
      x = e.touches[0].clientX - rect.left
      y = e.touches[0].clientY - rect.top
    } else {
      x = e.nativeEvent.offsetX
      y = e.nativeEvent.offsetY
    }

    ctx.lineTo(x, y)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x, y)
  }

  const clearCanvas = () => {
    const canvas = canvasRef?.current
    const ctx = canvas?.getContext('2d')
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
  }

  return (
    <div className="flex flex-col items-center space-y-2">
      <canvas
        ref={canvasRef}
        width={500}
        height={400}
        className="w-full max-w-[5000px] touch-none rounded border border-gray-400 bg-white"
        onMouseDown={startDrawing}
        onMouseUp={stopDrawing}
        onMouseMove={draw}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchEnd={stopDrawing}
        onTouchMove={draw}
      />
      <Button
        onClick={clearCanvas}
        className="ml-4 rounded bg-red-500 px-4 py-2 text-white"
        type="button"
        variant={'destructive'}
      >
        {commonT('clear')}
      </Button>
    </div>
  )
}

function UsagePointIdFields() {
  const form = useFormContext()
  const guestT = useTranslations('users.guests')
  const {
    fields: usagePointIdFields,
    append: appendUsagePointId,
    remove: removeUsagePointId,
  } = useFieldArray({
    control: form.control,
    name: `usagePointIds`,
  })
  return (
    <div className="border-gray flex flex-col items-center justify-start rounded-md border p-2">
      <h4 className="flex w-full items-center justify-center text-lg font-semibold">
        {guestT('usage_point_id')}
      </h4>
      <Table>
        <TableBody>
          {usagePointIdFields.map((field, index) => (
            <TableRow key={field.id}>
              <TableCell>
                <FormField
                  control={form.control}
                  name={`usagePointIds.${index}`}
                  render={({ field }) => (
                    <FormInput
                      field={field}
                      placeholder="14376527987092"
                      type="number"
                      onWheel={(e) => e.currentTarget.blur()}
                    />
                  )}
                />
              </TableCell>
              <TableCell>
                <Button
                  type="button"
                  variant="destructive"
                  className="aspect-square h-10 w-10 !p-2"
                  onClick={() => removeUsagePointId(index)}
                >
                  <TrashIcon className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
          <TableRow>
            <TableCell colSpan={6} className="text-center">
              <Button
                type="button"
                onClick={() =>
                  appendUsagePointId({
                    usagePointIdFields: '',
                  })
                }
                className="mb-4 box-border w-full"
              >
                {guestT('add_usage_point_id')}
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  )
}
