import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarHeader,
    SidebarMenu,
} from "@/components/ui/sidebar"
import { useSession } from "@/lib/auth-client"


const menuItemsbyRole = {
    admin: [

    ],
    seeker: [

    ],
    recruiter: [

    ]
}
export function DashboardSidebar() {

    const { data: session, isPending } = useSession();
    const role = session?.user?.role || 'seeker';   // setting seeker by default because undefined can't be an index

    return (
        <Sidebar>
            <SidebarHeader />
            <SidebarContent>
                <SidebarGroup />
                <SidebarGroup>
                    <SidebarMenu>
                        {
                            // menuItemsbyRole[role].map((item) => (
                            //     <SidebarMenuItem key={item.name}>
                            //         <SidebarMenuButton render={<a href={item.url} />}>
                            //             <item.icon />
                            //             <span>{item.name}</span>
                            //         </SidebarMenuButton>
                            //     </SidebarMenuItem>
                            // ))
                        }
                    </SidebarMenu>
                </SidebarGroup>
                <SidebarGroup />
            </SidebarContent>
            <SidebarFooter />
        </Sidebar>
    )
}