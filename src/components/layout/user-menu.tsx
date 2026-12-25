import { useAppSelector } from "@/app/hooks"
import { cn } from "@/lib/utils"
import { useTheme } from "@/hooks/Usetheme"
import { Avatar } from "@/components/layout/avatar"
import { useSignOut } from "@/features/auth/useSignOut"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

// account name, email, theme and log out
export function UserMenu({ collapsed = false }: { collapsed?: boolean }) {
  const user = useAppSelector((state) => state.auth.user)
  const { theme, setTheme } = useTheme()
  const { signOut, isSigningOut } = useSignOut()

  if (!user) return null
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ")

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        title={collapsed ? fullName : undefined}
        className={cn(
          "flex h-9 min-w-0 items-center gap-2 rounded-md outline-none transition-colors duration-150",
          "hover:bg-surface-3/50 focus-visible:ring-2 focus-visible:ring-primary-focus/50 data-[state=open]:bg-surface-3/50",
          collapsed ? "w-9 justify-center" : "flex-1 px-1.5"
        )}
      >
        <Avatar name={fullName} src={user.avatarUrl} className="bg-surface-4 text-ink" />
        {!collapsed && <span className="truncate text-sm text-ink-muted">{fullName}</span>}
      </DropdownMenuTrigger>

      <DropdownMenuContent side="top" align="start" className="w-56">
        <div className="px-2 py-1.5">
          <p className="truncate text-sm font-medium text-ink">{fullName}</p>
          <p className="truncate text-xs text-ink-muted">{user.email}</p>
        </div>

        <DropdownMenuSeparator />
        <DropdownMenuLabel>Theme</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={theme}
          onValueChange={(value) => setTheme(value as "light" | "dark" | "system")}
        >
          <DropdownMenuRadioItem value="light">Light</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark">Dark</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="system">System</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>

        <DropdownMenuSeparator />
        <DropdownMenuItem disabled={isSigningOut} onSelect={signOut}>
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}