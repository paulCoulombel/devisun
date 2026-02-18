import { FormInput } from '@/components/custom-components/forms/form-input'
import { FormInputWithSuggestions } from '@/components/custom-components/forms/form-input-with-suggestions'
import { StaticMap } from '@/components/custom-components/GPS/StaticMap'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { FormField } from '@/components/ui/form'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { GeoTiff } from '@/API/google/geoTiff'
import clsx from 'clsx'
import { Grid2X2, TrashIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import {
  FieldValues,
  useFieldArray,
  useFormContext,
  UseFormReturn,
} from 'react-hook-form'

export type SurfaceFormSectionProps = {
  installationPosition: google.maps.LatLngLiteral | null
  imageRGB: GeoTiff | null
  modifyMask: (points: { x: number; y: number }[]) => void
  isGettingSurfacesInformation: boolean
}

export function SurfaceFormSection({
  installationPosition,
  imageRGB,
  modifyMask,
  isGettingSurfacesInformation,
}: SurfaceFormSectionProps) {
  const quickQuoteT = useTranslations('users.quick_quote')
  const commonT = useTranslations('common')
  const form = useFormContext()

  const {
    fields: surfaceFields,
    append: appendSurface,
    remove: removeSurface,
  } = useFieldArray({
    control: form.control,
    name: 'surfaces',
  })

  return (
    <Card className="bg-transparent">
      <CardHeader className="flex flex-row items-center justify-center gap-2 border-b-2 bg-card">
        <Grid2X2 className="h-8 w-8" />
        <CardTitle className="!mt-0">{quickQuoteT('surfaces')}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col space-y-6 pt-6 lg:grid lg:grid-cols-2 lg:gap-6 lg:space-y-0">
        <Button
          type="button"
          onClick={() => {
            const newIndex = surfaceFields.length
            appendSurface({
              dimension: { X: '', Y: '' },
              slope: '',
              orientation: '',
              obstacles: [],
            })
            setTimeout(() => {
              form.setFocus(`surfaces.${newIndex}.dimension.X`)
            }, 0)
          }}
        >
          {quickQuoteT('add_surface_manually')}
        </Button>
        <StaticMap
          image={imageRGB}
          mapCenter={installationPosition}
          appendSurface={appendSurface}
          modifyMask={modifyMask}
          isLoading={isGettingSurfacesInformation}
        />
        <div className="col-span-2 grid grid-cols-2 gap-2">
          {surfaceFields.map((field, index) => (
            <SurfaceFormCard
              removeSurface={removeSurface}
              quickQuoteT={quickQuoteT}
              commonT={commonT}
              form={form}
              key={field.id}
              field={field}
              index={index}
              isLgColSpan2={
                index % 2 === 0 && index === surfaceFields.length - 1
              }
            />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export type SurfaceFormCardProps = {
  /** By default, SurfaceFormCards are col-span 2, but in lg they all should be col-span 1 except the last one of the array*/
  isLgColSpan2: boolean
  field: { id: string }
  index: number
  quickQuoteT: (key: string) => string
  commonT: (key: string) => string
  form: UseFormReturn<FieldValues, any, undefined>
  removeSurface: (index: number) => void
}

export function SurfaceFormCard({
  field,
  index,
  isLgColSpan2,
  quickQuoteT,
  commonT,
  form,
  removeSurface,
}: SurfaceFormCardProps) {
  return (
    <Card
      key={field.id}
      className={clsx(
        {
          'col-span-2': true,
          'border-primary bg-primary/15 dark:bg-transparent': true,
        },
        isLgColSpan2 ? 'lg:col-span-2' : 'lg:col-span-1',
      )}
    >
      <CardHeader className="flex flex-row items-center justify-center border-b border-primary bg-primary/20 dark:bg-card">
        <CardTitle className="text-xl">
          {quickQuoteT('surface')} {index + 1}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5 p-6">
        <FormField
          control={form.control}
          name={`surfaces.${index}.dimension.X`}
          render={({ field }) => (
            <FormInput
              description={quickQuoteT('surface_x_description')}
              field={field}
              label={quickQuoteT('surface_x')}
              placeholder="15"
              type="number"
              onWheel={(e) => e.currentTarget.blur()}
            />
          )}
        />
        <FormField
          control={form.control}
          name={`surfaces.${index}.dimension.Y`}
          render={({ field }) => (
            <FormInput
              description={quickQuoteT('surface_y_description')}
              field={field}
              label={quickQuoteT('surface_y')}
              placeholder="12"
              type="number"
              onWheel={(e) => e.currentTarget.blur()}
            />
          )}
        />
        <FormField
          control={form.control}
          name={`surfaces.${index}.slope`}
          render={({ field }) => (
            <FormInput
              description={quickQuoteT('slope_description')}
              field={field}
              label={quickQuoteT('slope')}
              placeholder="25"
              type="number"
              onWheel={(e) => e.currentTarget.blur()}
            />
          )}
        />
        <FormField
          control={form.control}
          name={`surfaces.${index}.orientation`}
          render={({ field }) => (
            <FormInputWithSuggestions
              field={field}
              label={quickQuoteT('orientation')}
              description={quickQuoteT('orientation_description')}
              inputPlaceholder="90"
              unit="°"
              suggestions={[
                { value: '0', label: quickQuoteT('south') },
                { value: '90', label: quickQuoteT('west') },
                { value: '180', label: quickQuoteT('north') },
                { value: '-90', label: quickQuoteT('east') },
                { value: '45', label: quickQuoteT('south_west') },
                { value: '-45', label: quickQuoteT('south_east') },
              ]}
            />
          )}
        />

        <ObstacleFields
          commonT={commonT}
          quickQuoteT={quickQuoteT}
          surfaceIndex={index}
          control={form.control}
        />
      </CardContent>
      <CardFooter>
        <Button
          onClick={() => removeSurface(index)}
          type="button"
          variant="destructive"
          className="w-full"
        >
          {quickQuoteT('remove_surface')}
        </Button>
      </CardFooter>
    </Card>
  )
}

interface ObstacleFieldsProps {
  commonT: (key: string) => string
  quickQuoteT: (key: string) => string
  surfaceIndex: number
  control: any
}
function ObstacleFields({
  surfaceIndex,
  control,
  quickQuoteT,
  commonT,
}: ObstacleFieldsProps) {
  const {
    fields: obstacleFields,
    append: appendObstacle,
    remove: removeObstacle,
  } = useFieldArray({
    control,
    name: `surfaces.${surfaceIndex}.obstacles`,
  })
  return (
    <div className="flex flex-col items-center justify-start border border-primary/50 p-2">
      <h4 className="flex w-full items-center justify-center text-lg font-semibold">
        {obstacleFields.length +
          ' ' +
          (obstacleFields.length <= 1
            ? quickQuoteT('obstacle')
            : quickQuoteT('obstacles'))}
      </h4>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-primary/15">
            <TableHead>{quickQuoteT('width')}</TableHead>
            <TableHead>{quickQuoteT('length')}</TableHead>
            <TableHead>{quickQuoteT('obstacle_offset_x')}</TableHead>
            <TableHead>{quickQuoteT('obstacle_offset_y')}</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {obstacleFields.map((field, index) => (
            <TableRow key={field.id}>
              <TableCell>
                <FormField
                  control={control}
                  name={`surfaces.${surfaceIndex}.obstacles.${index}.width`}
                  render={({ field }) => (
                    <FormInput
                      field={field}
                      placeholder="5"
                      type="number"
                      onWheel={(e) => e.currentTarget.blur()}
                    />
                  )}
                />
              </TableCell>
              <TableCell>
                <FormField
                  control={control}
                  name={`surfaces.${surfaceIndex}.obstacles.${index}.height`}
                  render={({ field }) => (
                    <FormInput
                      field={field}
                      placeholder="5"
                      type="number"
                      onWheel={(e) => e.currentTarget.blur()}
                    />
                  )}
                />
              </TableCell>
              <TableCell>
                <FormField
                  control={control}
                  name={`surfaces.${surfaceIndex}.obstacles.${index}.offSetX`}
                  render={({ field }) => (
                    <FormInput
                      field={field}
                      placeholder="4"
                      type="number"
                      onWheel={(e) => e.currentTarget.blur()}
                    />
                  )}
                />
              </TableCell>
              <TableCell>
                <FormField
                  control={control}
                  name={`surfaces.${surfaceIndex}.obstacles.${index}.offSetY`}
                  render={({ field }) => (
                    <FormInput
                      field={field}
                      placeholder="5"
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
                  onClick={() => removeObstacle(index)}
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
                  appendObstacle({
                    offSetX: NaN,
                    offSetY: NaN,
                    width: NaN,
                    height: NaN,
                  })
                }
                className="mb-4 box-border w-full"
              >
                {quickQuoteT('add_obstacle')}
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  )
}
