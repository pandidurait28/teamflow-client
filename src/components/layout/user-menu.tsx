import { useNavigate } from "react-router"
import { LogOut } from "lucide-react"
import { useAppDispatch, useAppSelector } from "@/app/hooks"
import { clearCredentials } from "@/features/auth/authSlice"
import { useLogout } from "@/features/auth/hooks"
import { queryClient } from "@/lib/query-client"
import { useTheme } from "@/hooks/Usetheme"
import { Avatar } from "@/components/layout/avatar"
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

export function UserMenu() {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const user = useAppSelector((state) => state.auth.user)
    const { theme, setTheme } = useTheme()

    // sign out, then clear everything even if the request fails
    const logout = useLogout({
        onSettled: () => {
            dispatch(clearCredentials())
            queryClient.clear()
            navigate("/login", { replace: true })
        },
    })

    if (!user) return null
    const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ")

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                aria-label="Account menu"
                className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary-focus/50"
            >
                <Avatar name={fullName} src={user.avatarUrl} className="size-8" />
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-56">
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
                <DropdownMenuItem onSelect={() => logout.mutate()}>
                    <LogOut strokeWidth={1.5} />
                    Sign out
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}