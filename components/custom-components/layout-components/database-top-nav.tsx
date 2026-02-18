import { useTranslations } from 'next-intl'
import { DatabaseTopNavButton } from './database-top-nav-button'

export default function DatabaseTopNav() {
  const t = useTranslations('users.data_base')
  return (
    <div className="flex h-14 w-full items-center justify-center gap-4 border-b-2 border-t-2 [border-image-slice:1] [border-image:linear-gradient(to_right,transparent,hsl(var(--foreground)/0.6),transparent)_1] lg:w-3/4">
      <DatabaseTopNavButton
        text={t('solar_panels.solar_panels')}
        href={'/users/database/solarPanels'}
      />
      <DatabaseTopNavButton
        text={t('inverters.inverters')}
        href={'/users/database/inverters'}
      />
    </div>
  )
}
