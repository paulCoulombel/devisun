import { IndividualElectricityPrice } from '@/objects/type'

export type GuestListItem = {
  email: string | null
  firstName: string | null
  lastName: string
  phone: string | null
  streetAddress: string
  city: string
  postalCode: string
  usagePointId: string
  country: string
  individualElectricityPrice: IndividualElectricityPrice
}
export type GuestList = GuestListItem[]
