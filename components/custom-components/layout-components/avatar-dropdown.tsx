'use client'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { trpc } from '@/server/client'
import { useSession } from 'next-auth/react'
import { useTranslations } from 'next-intl'
import { useTheme } from 'next-themes'
import { useRouter } from 'next/navigation'

const getInitials = (firstName?: string, lastName?: string) => {
  if (!firstName || !lastName) return '--'
  return firstName[0].toUpperCase() + lastName[0].toUpperCase()
}

export function AvatarDropdown() {
  const { theme, setTheme } = useTheme()
  const t = useTranslations()
  const router = useRouter()
  const session = useSession()
  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      router.push('/')
    },
  })

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Avatar className="hover:cursor-pointer">
          <AvatarFallback>
            {getInitials(
              session.data?.user.firstName,
              session.data?.user.lastName,
            )}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{t('common.settings')}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <Select
            onValueChange={(value) => {
              setTheme(value)
            }}
            defaultValue={theme}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Theme" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="light">{t('common.light')}</SelectItem>
              <SelectItem value="dark">{t('common.dark')}</SelectItem>
            </SelectContent>
          </Select>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <Button
            onClick={() => {
              logoutMutation.mutate()
            }}
          >
            {t('common.logout')}
          </Button>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
