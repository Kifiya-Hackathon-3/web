"use client"

import { useRouter } from "next/navigation"
import { ChevronDownIcon, LogOutIcon } from "lucide-react"

import type { PortalSessionUser } from "@/config/portal-session"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2 && parts[0] && parts[parts.length - 1]) {
    return (
      parts[0][0] + parts[parts.length - 1][0]
    ).toUpperCase()
  }
  return name.slice(0, 2).toUpperCase() || '?'
}

export function HeaderProfileMenu({
  user,
  onSignOut,
}: {
  user: PortalSessionUser
  onSignOut?: () => void | Promise<void>
}) {
  const router = useRouter()

  const handleLogout = async () => {
    try {
      await onSignOut?.()
    } finally {
      router.push('/')
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className={cn(
          buttonVariants({ variant: 'outline', size: 'sm' }),
          'gap-2 rounded-full pr-2.5 pl-1 focus-visible:border-brand-secondary focus-visible:ring-brand-secondary/40',
        )}
      >
        <Avatar className="size-7">
          {user.imageUrl ? (
            <AvatarImage src={user.imageUrl} alt="" />
          ) : null}
          <AvatarFallback className="text-xs">{initials(user.name)}</AvatarFallback>
        </Avatar>
        <ChevronDownIcon className="size-3.5 opacity-60" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-56 w-56">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col gap-1 py-0.5">
            <span className="text-foreground text-sm font-medium">{user.name}</span>
            <span className="text-muted-foreground text-xs leading-snug break-words">
              {user.email}
            </span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={handleLogout}>
          <LogOutIcon />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
