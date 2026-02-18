import {
  ClockPlus,
  HandCoins,
  MessageCircle,
  UserRoundCheck,
} from 'lucide-react'
import GlowingBorderCard from '../general/GlowingBorderCard'
import { Highlighter } from '@/components/magicui/highlighter'

//cspell:disable
export default function LandingPageBenefitsSection() {
  const benefits = [
    {
      icon: <ClockPlus />,
      title: 'Gain de temps',
      description:
        'Avec des simulations réalisées en quelques minutes, ne perdez plus votre temps dans des études inutiles et trouvez facilement un accord avec votre client.',
      className: 'md:col-start-1 md:col-end-2 md:row-start-1 md:row-end-2',
    },
    {
      icon: <HandCoins />,
      title: 'Avantage commercial',
      description:
        'Devisun vous fournit en quelques instants des arguments commerciaux impactants et personnalisés, qui vous démarqueront de vos concurrents.',
      className: 'md:col-start-2 md:col-end-3 md:row-start-1 md:row-end-2',
    },
    {
      icon: <MessageCircle />,
      title: 'Facilite la communication',
      description:
        "Devisun étant une application web, elle est disponible sur tous les supports, à tout moment. Le bureau d'étude peut donc récupérer les données recueillies par les commerciaux en temps réel.",
      className: 'md:col-start-1 md:col-end-2 md:row-start-2 md:row-end-3',
    },
    {
      icon: <UserRoundCheck />,
      title: 'Augmentez la satisfaction client',
      description:
        'Grâce à Devisun et ses graphiques de consommation et de production personnalisés, il devient facile pour vos clients de se projeter dans les solutions sur mesures que vous leur proposez.',
      className: 'md:col-start-2 md:col-end-3 md:row-start-2 md:row-end-3',
    },
  ]
  return (
    <section className="flex flex-col items-center gap-8 p-6 py-16 lg:p-10 lg:py-16">
      <div className="space-y-4">
        <h2 className="text-4xl font-bold">
          Pourquoi choisir{' '}
          <Highlighter action="underline" color="#F7B500">
            Devisun ?
          </Highlighter>
        </h2>
        <p className="text-lg">
          La solution qui transforme votre approche commerciale
        </p>
      </div>
      <div className="md:grid-cols:2 grid gap-2 md:grid-rows-2">
        {benefits.map(({ description, className, title, icon }) => (
          <GlowingBorderCard
            title={title}
            description={description}
            icon={icon}
            className={className}
            key={title}
          />
        ))}
      </div>
    </section>
  )
}
