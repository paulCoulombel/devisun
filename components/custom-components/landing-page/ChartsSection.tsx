import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { useEffect, useState } from 'react'
import { AreaChartConsumptionProductionFirstWeek } from '../charts/areaCharts/dailyAverage'
import { BarChartTotalMonthlyProduction } from '../charts/barCharts/totalMonthlyProduction'
import { PieChartProportionBoughtProduced } from '../charts/pieChart/consumptionBoughtProduced'
// cspell:disable
export default function LandingPageChartsSection() {
  const [currentValue, setCurrentValue] = useState<string>('production')
  const [windowWidth, setWindowWidth] = useState<number>(0)
  const resizeListener = () => {
    setWindowWidth(window.innerWidth)
  }
  useEffect(() => {
    // Set initial window width after component mounts
    setWindowWidth(window.innerWidth)

    window.addEventListener('resize', resizeListener)
    return () => window.removeEventListener('resize', resizeListener)
  }, [])
  return (
    <section
      id="chartsSection"
      className="p-6 py-16 md:flex-row lg:p-10 lg:py-16"
    >
      <h2 className="mb-10 w-full text-center text-4xl font-bold text-primary">
        Visualisations professionnelles
      </h2>
      <div className="flex w-full flex-col items-center justify-center gap-4 md:flex-row">
        <Accordion
          value={currentValue}
          onValueChange={setCurrentValue}
          className="h-full w-full p-4 md:w-1/2"
          type="single"
        >
          <AccordionItem value="production">
            <AccordionTrigger className="text-lg font-semibold">
              Visualisation de la production annuelle
            </AccordionTrigger>
            <AccordionContent>
              Nous simulons la production de la future installation à l'année,
              en fonction de l'éclairement moyen dans la zone, de l'orientation
              des panneaux et de la configuration de l'installation.
            </AccordionContent>
          </AccordionItem>{' '}
          <AccordionItem value="proportion">
            <AccordionTrigger className="text-lg font-semibold">
              Rapport direct entre consommation et production
            </AccordionTrigger>
            <AccordionContent>
              Visualisez avec un diagramme circulaire la proportion de
              l'électricité consommée par votre client qu'il serait en capacité
              de produire. Vous pouvez aussi voir la proportion de l'électricité
              produite qui serait revendue.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="consumption-profile">
            <AccordionTrigger className="text-lg font-semibold">
              Aidez vos clients à optimiser leur consommation.
            </AccordionTrigger>
            <AccordionContent>
              Grâce aux données de consommation réelles récoltées, il nous est
              possible d'établir un profil de consommation, et de le mettre,
              mois par mois, face à la production estimée de l'installation. Ces
              graphiques permettent à vos clients d'imaginer comment ils
              pourraient optimiser leur consommation pour faire des économies.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
        <div className="flex w-full items-center justify-center rounded-r bg-[#f5c60a] bg-[radial-gradient(circle_at_top_right,rgba(245,198,10,1)_10%,rgba(207,168,12,1)_25%,rgba(23,20,3,1)_73%)] p-6 py-16 md:w-1/2 lg:p-10 lg:py-16">
          {currentValue == 'proportion' && (
            <div className="flex h-[250px] w-[250px] items-center justify-center rounded-lg border border-white/10 bg-neutral-700/20 p-4 backdrop-blur-lg">
              <PieChartProportionBoughtProduced
                proportionProduced={{
                  contractType: 'OffPeaks',
                  proportion: {
                    HC: 12,
                    HP: 70,
                  },
                }}
                proportionBought={{
                  contractType: 'OffPeaks',
                  proportion: {
                    HC: 3,
                    HP: 5,
                  },
                }}
              />
            </div>
          )}
          {currentValue == 'production' && (
            <div className="flex h-full w-full items-center justify-center rounded-lg border border-white/10 bg-neutral-700/20 p-4 backdrop-blur-lg">
              <BarChartTotalMonthlyProduction
                monthlyTotalProduction={[
                  { month: 'january', production: 1000 },
                  { month: 'february', production: 1200 },
                  { month: 'march', production: 1500 },
                  { month: 'april', production: 1800 },
                  { month: 'may', production: 2000 },
                  { month: 'june', production: 2200 },
                  { month: 'july', production: 2500 },
                  { month: 'august', production: 2400 },
                  { month: 'september', production: 2100 },
                  { month: 'october', production: 1800 },
                  { month: 'november', production: 1500 },
                  { month: 'december', production: 1300 },
                ]}
                windowWidth={windowWidth / 2}
              />
            </div>
          )}
          {currentValue == 'consumption-profile' && (
            <div className="flex h-full w-full items-center justify-center rounded-lg border border-white/10 bg-neutral-700/20 p-4 backdrop-blur-lg">
              <AreaChartConsumptionProductionFirstWeek
                month="Juillet"
                windowWidth={windowWidth / 2}
                isConsentGiven={true}
                consumption={[
                  1400, 1200, 1100, 1050, 1000, 1100, 1500, 2000, 1800, 1500,
                  1300, 1250, 1400, 1450, 1500, 1550, 1700, 2200, 2400, 2100,
                  1900, 1700, 1500, 1400,
                ]}
                production={[
                  0, 0, 0, 0, 0, 0, 300, 1000, 1800, 2500, 3200, 3600, 3800,
                  3600, 3200, 2500, 1800, 1000, 300, 0, 0, 0, 0, 0,
                ]}
                firstWeekConsumption={[
                  [
                    1450, 1250, 1150, 1100, 1050, 1150, 1550, 2100, 1900, 1550,
                    1350, 1300, 1450, 1500, 1550, 1600, 1750, 2300, 2500, 2200,
                    2000, 1800, 1600, 1500,
                  ],
                  [
                    1500, 1100, 1000, 950, 900, 1800, 2400, 2200, 1400, 2100,
                    1200, 1100, 1800, 1500, 1300, 1200, 2600, 2800, 3000, 2400,
                    1100, 1000, 1800, 1600,
                  ],
                  [
                    1400, 1200, 1100, 1050, 1000, 1100, 1500, 2000, 1800, 1500,
                    1300, 1250, 1400, 1450, 1500, 1550, 1700, 2200, 2400, 2100,
                    1900, 1700, 1500, 1400,
                  ],
                  [
                    1420, 1230, 1130, 1070, 1030, 1120, 1520, 2050, 1850, 1520,
                    1330, 1270, 1420, 1470, 1520, 1570, 1720, 2250, 2450, 2150,
                    1950, 1750, 1530, 1430,
                  ],
                  [
                    1380, 1170, 1070, 1030, 970, 1080, 1480, 1950, 1750, 1480,
                    1270, 1230, 1380, 1430, 1480, 1530, 1680, 2150, 2350, 2050,
                    1850, 1650, 1520, 1420,
                  ],
                  [
                    1440, 1240, 1140, 1080, 1040, 1130, 1540, 2080, 1880, 1540,
                    1340, 1290, 1440, 1490, 1540, 1590, 1740, 2280, 2480, 2180,
                    1980, 1780, 1610, 1510,
                  ],
                  [
                    1410, 1210, 1110, 1060, 1010, 1110, 1510, 2020, 1820, 1510,
                    1310, 1260, 1410, 1460, 1510, 1560, 1710, 2220, 2420, 2120,
                    1920, 1720, 1570, 1470,
                  ],
                ]}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
