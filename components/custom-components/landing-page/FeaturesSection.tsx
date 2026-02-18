// cspell: word bento
import { BentoCard, BentoGrid } from '@/components/magicui/bento-grid'
import {
  CalendarCheck,
  Hammer,
  ChartColumn,
  Euro,
  PlugZap,
  Zap,
} from 'lucide-react'
//cspell:disable
export function LandingPageFeaturesSection() {
  const features = [
    {
      Icon: Euro,
      name: 'Prix précis à 95%',
      description:
        "Calcul du prix et de la puissance de l'installation solaire finale précis à 95%, pour fiabiliser vos accords avec les clients.",
      href: '',
      cta: 'Découvrir',
      background: <img className="absolute -right-20 -top-20 opacity-60" />,
      className: 'lg:col-start-1 lg:col-end-2 lg:row-start-1 lg:row-end-2',
    },
    {
      Icon: CalendarCheck,
      name: 'Calcul du retour sur investissement',
      description:
        'Analyse de la rentabilité selon 3 scénarios : revente totale, revente de surplus et autoconsommation.',
      href: '',
      cta: 'Découvrir',
      background: <img className="absolute -right-20 -top-20 opacity-60" />,
      className: 'lg:col-start-3 lg:col-end-4 lg:row-start-1 lg:row-end-2',
    },
    {
      Icon: ChartColumn,
      name: 'Visualisation graphique des résultats',
      description:
        "Visualisez de manière intuitive le rapport entre la consommation réelle des clients et la production de l'installation solaire",
      href: '#chartsSection',
      cta: 'Découvrir',
      background: <img className="absolute -right-20 -top-20 opacity-60" />,
      className: 'lg:col-start-2 lg:col-end-3 lg:row-start-1 lg:row-end-2',
    },
    {
      Icon: Hammer,
      name: 'Utilisez votre propre matériel',
      description:
        "Vous pouvez renseigner votre propre catalogue de matériel photovoltaïque, avec les prix que vous pratiquez, tous les calculs s'adapteront automatiquement.",
      href: '',
      cta: 'Découvrir',
      background: <img className="absolute -right-20 -top-20 opacity-60" />,
      className: 'lg:col-start-1 lg:col-end-2 lg:row-start-2 lg:row-end-3',
    },
    {
      Icon: PlugZap,
      name: 'Prise en compte de la consommation réelle',
      description:
        'Grâce à une intégration avec le compteur intelligent Linky, nous pouvons récupérer les données de consommation réelles des clients, afin de dimensionner une installation sur mesure.',
      href: '',
      cta: 'Découvrir',
      background: <img className="absolute -right-20 -top-20 opacity-60" />,
      className: 'lg:col-start-2 lg:col-end-3 lg:row-start-2 lg:row-end-3',
    },
    {
      Icon: Zap,
      name: 'Dimensionnement Intelligent',
      description:
        "Calcul du nombre optimal de panneaux solaires et de la meilleure combinaison d'onduleurs pour la future installation.",
      href: '',
      cta: 'Découvrir',
      background: <img className="absolute -right-20 -top-20 opacity-60" />,
      className: 'lg:col-start-3 lg:col-end-4 lg:row-start-2 lg:row-end-3',
    },
  ]
  return (
    <section className="flex w-full justify-center p-6 py-16 lg:p-10 lg:py-16">
      <BentoGrid className="lg:grid-rows-2">
        {features.map((feature) => (
          <BentoCard key={feature.name} {...feature} />
        ))}
      </BentoGrid>
    </section>
  )
}
