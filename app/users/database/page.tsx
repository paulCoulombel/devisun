import { redirect } from 'next/navigation'

export default function RedirectUsers() {
  redirect('/users/database/solarPanels')
  return null
}
