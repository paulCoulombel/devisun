import CollapsibleCard from '@/components/collapsible-card'
import { CardContent, CardFooter } from '@/components/ui/card'
import {
  Credenza,
  CredenzaBody,
  CredenzaClose,
  CredenzaContent,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaTrigger,
} from '@/components/ui/credenza'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Grid2X2, Sun, ZoomIn } from 'lucide-react'
import { useTranslations } from 'next-intl'

export type SurfacesSectionProps = {
  surfaces: {
    dimension: {
      X: number
      Y: number
    }
    slope: number
    orientation: number
    obstacles: {
      offSetX: number
      offSetY: number
      width: number
      height: number
    }[]
  }[]
  openedByDefault: boolean
  imageWithSolarPotential?: string | null
}

export function SurfacesSection({
  surfaces,
  openedByDefault,
  imageWithSolarPotential,
}: SurfacesSectionProps) {
  const quickQuoteT = useTranslations('users.quick_quote')

  return (
    <CollapsibleCard
      className="border-foreground/50"
      cardTitle={
        surfaces.length > 0 ? quickQuoteT('surfaces') : quickQuoteT('surface')
      }
      icon={<Grid2X2 className="h-8 w-8" />}
      openedByDefault={openedByDefault}
      isEditable={false}
    >
      <CardContent className="grid grid-cols-1 gap-4 pt-6">
        {surfaces.map((surface, surfaceIndex) => (
          <SurfaceCard
            width={surface.dimension.X}
            height={surface.dimension.Y}
            number={surfaceIndex + 1}
            obstacles={surface.obstacles}
            orientation={surface.orientation}
            slope={surface.slope}
            openedByDefault={false}
            className="avoid-break border-2 border-primary"
            key={surfaceIndex}
          />
        ))}
        {imageWithSolarPotential && (
          <CollapsibleCard
            className="avoid-break border-2 border-primary"
            cardTitle={quickQuoteT('solar_potential_analysis')}
            icon={<Sun className="h-8 w-8" />}
            openedByDefault={openedByDefault}
            isEditable={false}
          >
            <CardContent className="px-6">
              <div className="flex flex-col items-center space-y-4">
                <Credenza>
                  <CredenzaTrigger asChild>
                    <div className="group relative cursor-pointer overflow-hidden rounded-lg border-2 border-primary/20 shadow-lg">
                      <img
                        src={imageWithSolarPotential}
                        className="max-h-96 w-full object-contain transition-transform duration-200 group-hover:scale-105"
                        draggable={false}
                      />
                      {/* Zoom indicator overlay */}
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 transition-all duration-200 group-hover:bg-black/10">
                        <ZoomIn className="h-8 w-8 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
                      </div>
                    </div>
                  </CredenzaTrigger>

                  <CredenzaContent className="h-auto max-h-[98vh] w-auto max-w-[98vw] px-6">
                    <CredenzaHeader className="px-6 pt-2">
                      <CredenzaTitle className="text-center text-xl font-semibold">
                        {quickQuoteT('solar_potential_analysis')}
                      </CredenzaTitle>
                      <CredenzaClose children />
                    </CredenzaHeader>
                    <CredenzaBody className="px-4">
                      <div className="flex items-center justify-center">
                        <img
                          src={imageWithSolarPotential}
                          className="h-auto max-h-[85vh] w-auto max-w-[90vw] rounded-lg object-contain shadow-lg"
                          alt={quickQuoteT('solar_potential_analysis')}
                        />
                      </div>
                      {/* Color Legend in modal */}
                      <div className="mt-4 flex justify-center">
                        <div className="flex items-center space-x-4 rounded-lg bg-muted/50 p-3">
                          <div className="flex items-center space-x-2">
                            <div
                              className="h-4 w-8 rounded"
                              style={{
                                background:
                                  'linear-gradient(to right, #4B0082, #800080, #FF0000, #FF4500, #FFA500, #FFD700, #FFFF66)',
                              }}
                            ></div>
                            <span className="text-xs">
                              {quickQuoteT('solar_flux_legend')}
                            </span>
                          </div>
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>0 kWh/kW/{quickQuoteT('year')}</span>
                            <span className="mx-2">→</span>
                            <span>1500 kWh/kW/{quickQuoteT('year')}</span>
                          </div>
                        </div>
                      </div>
                    </CredenzaBody>
                  </CredenzaContent>
                </Credenza>

                {/* Color Legend */}
                <div className="flex items-center space-x-4 rounded-lg bg-muted/50 p-3">
                  <div className="flex items-center space-x-2">
                    <div
                      className="h-4 w-8 rounded"
                      style={{
                        background:
                          'linear-gradient(to right, #4B0082, #800080, #FF0000, #FF4500, #FFA500, #FFD700, #FFFF66)',
                      }}
                    ></div>
                    <span className="text-xs">
                      {quickQuoteT('solar_flux_legend')}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>0 kWh/kW/{quickQuoteT('year')}</span>
                    <span className="mx-2">→</span>
                    <span>1500 kWh/kW/{quickQuoteT('year')}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </CollapsibleCard>
        )}
      </CardContent>
    </CollapsibleCard>
  )
}

type SurfaceCardProps = {
  className: string
  width: number
  height: number
  slope: number
  orientation: number
  number: number
  obstacles: {
    width: number
    height: number
    offSetX: number
    offSetY: number
  }[]
  openedByDefault: boolean
}
export function SurfaceCard({
  number,
  width,
  height,
  slope,
  orientation,
  obstacles,
  className,
  openedByDefault,
}: SurfaceCardProps) {
  const quickQuoteT = useTranslations('users.quick_quote')
  return (
    <CollapsibleCard
      cardTitle={quickQuoteT('surface') + (number > 0 ? ' ' + number : '')}
      key={number}
      isEditable={false}
      className={className}
      openedByDefault={openedByDefault}
    >
      <CardContent className="grid grid-cols-1 gap-4 border-primary pt-6 lg:grid-cols-2">
        <span>{quickQuoteT('width') + ' : ' + width + ' m'}</span>
        <span>{quickQuoteT('length') + ' : ' + height + ' m'}</span>
        <span>{quickQuoteT('orientation') + ' : ' + orientation + '°'}</span>
        <span>{quickQuoteT('slope') + ' : ' + slope + '°'}</span>
      </CardContent>
      {obstacles.length > 0 && (
        <CardFooter className="flex flex-col items-center space-y-4 border-t-2 p-6">
          <h4 className="flex w-full items-center justify-center text-lg font-semibold">
            {obstacles.length +
              ' ' +
              (obstacles.length <= 1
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
              </TableRow>
            </TableHeader>
            <TableBody>
              {obstacles.map((obstacle, index) => (
                <TableRow className="hover:bg-primary/15" key={index}>
                  <TableCell>{obstacle.width}</TableCell>
                  <TableCell>{obstacle.height}</TableCell>
                  <TableCell>{obstacle.offSetX}</TableCell>
                  <TableCell>{obstacle.offSetY}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardFooter>
      )}
    </CollapsibleCard>
  )
}
