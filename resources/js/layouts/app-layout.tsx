import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import FlashMessage from '@/components/flash-message';
import type { AppLayoutProps } from '@/types';

export default ({ children, breadcrumbs, ...props }: AppLayoutProps) => (
    <AppLayoutTemplate breadcrumbs={breadcrumbs} {...props}>
        <FlashMessage />
        {children}
    </AppLayoutTemplate>
);
