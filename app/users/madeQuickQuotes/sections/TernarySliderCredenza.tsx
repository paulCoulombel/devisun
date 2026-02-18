import TernarySlider from '@/components/custom-components/ternary-slider/ternary-slider'
import { Button } from '@/components/ui/button'
import {
  Credenza,
  CredenzaContent,
  CredenzaDescription,
  CredenzaTitle,
  CredenzaTrigger,
} from '@/components/ui/credenza'
import { WantedCoefficients } from '@/objects/type'
import { useTranslations } from 'next-intl'

export type TernarySliderCredenzaProps = {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  currentCoefs: WantedCoefficients
  ternarySliderRef: React.MutableRefObject<null | {
    getCoefficients: () => WantedCoefficients
  }>
  onSubmit: () => void
}

export const TernarySliderCredenza = ({
  isOpen,
  onOpenChange,
  currentCoefs,
  ternarySliderRef,
  onSubmit,
}: TernarySliderCredenzaProps) => {
  const quickQuoteT = useTranslations('users.quick_quote')
  const commonT = useTranslations('common')

  return (
    <Credenza open={isOpen} onOpenChange={onOpenChange}>
      <CredenzaTitle className="hidden">
        {quickQuoteT('edit_coefs')}
      </CredenzaTitle>
      <CredenzaDescription>{''}</CredenzaDescription>
      <CredenzaTrigger asChild>
        <Button>{quickQuoteT('edit_coefs')}</Button>
      </CredenzaTrigger>
      {/* This !animate-none is needed to disable the scale animation that prevents the ternary slider from getting its real size on mount */}
      <CredenzaContent className="!animate-none">
        <TernarySlider
          containerClassName="flex flex-col items-center"
          triangleClassName="max-w-[80%] w-[400px]"
          coefsContainerClassName=""
          defaultValues={currentCoefs}
          ref={ternarySliderRef}
        />
        <Button className="w-full" type="button" onClick={onSubmit}>
          {commonT('submit')}
        </Button>
      </CredenzaContent>
    </Credenza>
  )
}
