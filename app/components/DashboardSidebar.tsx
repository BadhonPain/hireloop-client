"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
    BadgeDollarSign,
    Bookmark,
    Briefcase,
    Building2,
    CreditCard,
    FileText,
    Home,
    LayoutDashboard,
    LogIn,
    LogOut,
    PlusCircle,
    Search,
    Settings,
    Users,
    type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"

import logo from "@/app/images/logo.png"
import { UserAvatar } from "@/components/user-avatar"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
} from "@/components/ui/sidebar"
import { signOut, useSession } from "@/lib/auth-client"
import { isUserRole, roleLabels, type UserRole } from "@/lib/roles"

type DashboardMenuItem = {
    name: string
    url: string
    icon: LucideIcon
    /** Only mark active on an exact path match (used for overview/home). */
    exact?: boolean
}

const menuItemsByRole: Record<UserRole, DashboardMenuItem[]> = {
    seeker: [
        {
            name: "Overview",
            url: "/dashboard/seeker",
            icon: LayoutDashboard,
            exact: true,
        },
        { name: "Browse jobs", url: "/dashboard/seeker/jobs", icon: Search },
        { name: "Saved jobs", url: "/dashboard/seeker/saved", icon: Bookmark },
        {
            name: "My applications",
            url: "/dashboard/seeker/applications",
            icon: FileText,
        },
        { name: "Billing", url: "/dashboard/seeker/billing", icon: CreditCard },
        { name: "Settings", url: "/dashboard/seeker/settings", icon: Settings },
    ],
    recruiter: [
        {
            name: "Overview",
            url: "/dashboard/recruiter",
            icon: LayoutDashboard,
            exact: true,
        },
        {
            name: "My company",
            url: "/dashboard/recruiter/company",
            icon: Building2,
        },
        {
            name: "Manage jobs",
            url: "/dashboard/recruiter/jobs",
            icon: Briefcase,
            exact: true,
        },
        {
            name: "Post a job",
            url: "/dashboard/recruiter/jobs/new",
            icon: PlusCircle,
            exact: true,
        },
        { name: "Billing", url: "/dashboard/recruiter/billing", icon: CreditCard },
        { name: "Settings", url: "/dashboard/recruiter/settings", icon: Settings },
    ],
    admin: [
        {
            name: "Overview",
            url: "/dashboard/admin",
            icon: LayoutDashboard,
            exact: true,
        },
        { name: "Manage users", url: "/dashboard/admin/users", icon: Users },
        {
            name: "Manage companies",
            url: "/dashboard/admin/companies",
            icon: Building2,
        },
        { name: "Manage jobs", url: "/dashboard/admin/jobs", icon: Briefcase },
        {
            name: "Payments",
            url: "/dashboard/admin/payments",
            icon: BadgeDollarSign,
        },
        { name: "Settings", url: "/dashboard/admin/settings", icon: Settings },
    ],
}

const publicMenuItems: DashboardMenuItem[] = [
    { name: "Home", url: "/", icon: Home, exact: true },
    { name: "Browse jobs", url: "/jobs", icon: Search },
    { name: "Companies", url: "/companies", icon: Building2 },
    { name: "Pricing", url: "/pricing", icon: BadgeDollarSign },
]

function isItemActive(pathname: string, item: DashboardMenuItem) {
    if (item.exact) {
        return pathname === item.url
    }

    return pathname === item.url || pathname.startsWith(`${item.url}/`)
}

export function DashboardSidebar() {
    const pathname = usePathname()
    const router = useRouter()
    const { data: session, isPending } = useSession()
    const [signingOut, setSigningOut] = useState(false)

    const role: UserRole = isUserRole(session?.user.role)
        ? session.user.role
        : "seeker"

    async function handleSignOut() {
        if (signingOut) {
            return
        }

        setSigningOut(true)

        try {
            const { error } = await signOut()

            if (error) {
                toast.error("Couldn't sign you out", {
                    description: error.message || "Please try again in a moment.",
                })
                return
            }

            toast.success("Signed out", {
                description: "You've been safely signed out. See you soon.",
            })

            router.replace("/")
            router.refresh()
        } catch {
            toast.error("Couldn't sign you out", {
                description: "Please check your connection and try again.",
            })
        } finally {
            setSigningOut(false)
        }
    }

    return (
        <Sidebar>
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" render={<Link href="/" />}>
                            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#05050b] ring-1 ring-black/10 dark:ring-white/10">
                                <Image src={logo} alt="" className="size-6 object-contain" />
                            </span>
                            <div className="grid flex-1 text-left leading-tight">
                                <span className="truncate font-semibold">Hireloop</span>
                                <span className="truncate text-xs text-sidebar-foreground/60">
                                    {roleLabels[role]} dashboard
                                </span>
                            </div>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Dashboard</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {isPending
                                ? Array.from({ length: 6 }).map((_, index) => (
                                    <SidebarMenuItem key={index}>
                                        <div className="flex h-8 items-center gap-2 rounded-md px-2">
                                            <span className="size-4 shrink-0 animate-pulse rounded-md bg-sidebar-accent" />
                                            <span className="h-4 w-32 animate-pulse rounded bg-sidebar-accent" />
                                        </div>
                                    </SidebarMenuItem>
                                ))
                                : menuItemsByRole[role].map((item) => (
                                    <SidebarMenuItem key={item.name}>
                                        <SidebarMenuButton
                                            render={<Link href={item.url} />}
                                            isActive={isItemActive(pathname, item)}
                                            tooltip={item.name}
                                        >
                                            <item.icon />
                                            <span>{item.name}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>

                <SidebarGroup>
                    <SidebarGroupLabel>Explore Hireloop</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {publicMenuItems.map((item) => (
                                <SidebarMenuItem key={item.name}>
                                    <SidebarMenuButton
                                        render={<Link href={item.url} />}
                                        isActive={isItemActive(pathname, item)}
                                        tooltip={item.name}
                                    >
                                        <item.icon />
                                        <span>{item.name}</span>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter>
                {isPending ? (
                    <div className="flex items-center gap-2 p-2">
                        <span className="size-8 shrink-0 animate-pulse rounded-full bg-sidebar-accent" />
                        <div className="grid flex-1 gap-1.5 group-data-[collapsible=icon]:hidden">
                            <span className="h-3 w-24 animate-pulse rounded bg-sidebar-accent" />
                            <span className="h-2.5 w-32 animate-pulse rounded bg-sidebar-accent" />
                        </div>
                    </div>
                ) : session ? (
                    <>
                        <div className="flex items-center gap-2 rounded-md p-2">
                            <UserAvatar
                                name={session.user.name}
                                email={session.user.email}
                                image={session.user.image}
                                className="size-8"
                            />
                            <div className="grid min-w-0 flex-1 leading-tight group-data-[collapsible=icon]:hidden">
                                <span className="truncate text-sm font-medium">
                                    {session.user.name || session.user.email}
                                </span>
                                <span className="truncate text-xs text-sidebar-foreground/60">
                                    {session.user.email}
                                </span>
                            </div>
                        </div>

                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    onClick={handleSignOut}
                                    disabled={signingOut}
                                    tooltip="Sign out"
                                >
                                    <LogOut />
                                    <span>{signingOut ? "Signing out..." : "Sign out"}</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </>
                ) : (
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                render={<Link href="/sign-in" />}
                                tooltip="Sign in"
                            >
                                <LogIn />
                                <span>Sign in</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                )}
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    )
}
