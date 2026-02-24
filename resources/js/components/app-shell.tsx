import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import type { SharedData } from '@/types';
import { useSiteSettings } from '@/hooks/use-site-settings';

type Props = {
    children: ReactNode;
    variant?: 'header' | 'sidebar';
};

export function AppShell({ children, variant = 'header' }: Props) {
    const isOpen = usePage<SharedData>().props.sidebarOpen;
    const site = useSiteSettings();

    const dynamicStyles = {
        '--font-family': site.font,
        '--primary': site.primaryColor,
        '--sidebar-background': site.sidebarBg,
        '--sidebar-background-dark': site.sidebarBgDark,
    } as React.CSSProperties;

    return (
        <div style={dynamicStyles} className="contents font-[family-name:var(--font-family)]">
            {variant === 'header' ? (
                <div className="flex min-h-screen w-full flex-col">{children}</div>
            ) : (
                <SidebarProvider defaultOpen={isOpen}>{children}</SidebarProvider>
            )}
        </div>
    );
}
