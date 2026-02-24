import { Link } from '@inertiajs/react';
import { PenBox, BookTemplate, BookMarked, Wine, Box, BookOpen, Folder, LayoutGrid, User, ShieldCheck, DollarSign, History, FileText, Grid, ClipboardList, Settings } from 'lucide-react';
import { usePage } from '@inertiajs/react';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavDataMaster } from '@/components/nav-data-master';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarGroup,
    SidebarGroupLabel,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem, SharedData } from '@/types';
import AppLogo from './app-logo';
import { useCurrentUrl } from '@/hooks/use-current-url';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
        icon: LayoutGrid,
    },
    {
        title: 'Notes',
        href: '/notes',
        icon: PenBox,
    },
];

const dataMasterNavItems: NavItem[] = [
    {
        title: 'Categories',
        href: '/categories',
        icon: BookTemplate,
    },
    {
        title: 'Asset Types',
        href: '/asset-types',
        icon: Box,
    },
    {
        title: 'Asset Units',
        href: '/asset-units',
        icon: Wine,
    },
    {
        title: 'Reservations',
        href: '/reservations',
        icon: BookMarked,
    },
    {
        title: 'Reservation Details',
        href: '/reservation-details',
        icon: BookOpen,
    },
    {
        title: 'Users',
        href: '/users',
        icon: User,
    },
    {
        title: 'Trust Levels',
        href: '/trust-levels',
        icon: ShieldCheck,
    },
    {
        title: 'Transactions',
        href: '/transactions',
        icon: DollarSign,
    },
    {
        title: 'Activity Logs',
        href: '/activity-logs',
        icon: History,
    }
];

const managerNavItems: NavItem[] = [
    {
        title: 'Transaction Report',
        href: '/manager/reports/transactions',
        icon: FileText,
    },
];

import { index as siteSettingsIndex } from '@/routes/site-settings';

const superAdminNavItems: NavItem[] = [
    {
        title: 'Site Settings',
        href: siteSettingsIndex().url,
        icon: Settings,
    },
    {
        title: 'Maintenance',
        href: '/maintenance',
        icon: ShieldCheck,
    },
];

const footerNavItems: NavItem[] = [
    {
        title: 'Repository',
        href: 'https://github.com/laravel/react-starter-kit',
        icon: Folder,
    },
    {
        title: 'Documentation',
        href: 'https://laravel.com/docs/starter-kits#react',
        icon: BookOpen,
    },
];

export function AppSidebar() {
    const { auth } = usePage<SharedData>().props;
    const { isCurrentUrl } = useCurrentUrl();
    const user = auth.user;
    const roleId = user?.role_id;

    const isAdmin = roleId === 4 || roleId === 5;
    const isSuperAdmin = roleId === 5;
    const isManager = roleId === 3;
    const isUser = roleId === 1;
    const isStaff = roleId === 2;

    const userNavItems: NavItem[] = [
        {
            title: 'Catalog',
            href: '/catalog',
            icon: Grid,
        },
    ];

    const staffNavItems: NavItem[] = [
        {
            title: 'Reservation Management',
            href: '/staff/reservations',
            icon: ClipboardList,
        },
    ];

    const filteredMainNav = isAdmin ? mainNavItems : (isManager ? [mainNavItems[0]] : (isUser ? userNavItems : (isStaff ? staffNavItems : [])));
    const filteredDataMaster = (isAdmin || isStaff) ? dataMasterNavItems.filter(item =>
        isAdmin ? true : ['Categories', 'Asset Types', 'Asset Units'].includes(item.title)
    ) : [];
    const showManagerReports = isManager || isAdmin;

    return (
        <Sidebar collapsible="icon" variant="sidebar">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard().url} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={filteredMainNav} />
                <NavDataMaster items={filteredDataMaster} />

                {showManagerReports && (
                    <SidebarGroup className="px-2 py-0">
                        <SidebarGroupLabel>Reports</SidebarGroupLabel>
                        <SidebarMenu>
                            {managerNavItems.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton
                                        asChild
                                        isActive={isCurrentUrl(item.href)}
                                        tooltip={{ children: item.title }}
                                    >
                                        <Link href={item.href} prefetch>
                                            {item.icon && <item.icon />}
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroup>
                )}

                {isSuperAdmin && (
                    <SidebarGroup className="px-2 py-0">
                        <SidebarGroupLabel>Administration</SidebarGroupLabel>
                        <SidebarMenu>
                            {superAdminNavItems.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton
                                        asChild
                                        isActive={isCurrentUrl(item.href)}
                                        tooltip={{ children: item.title }}
                                    >
                                        <Link href={item.href} prefetch>
                                            {item.icon && <item.icon />}
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroup>
                )}

            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}

