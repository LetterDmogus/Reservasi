import { SharedData } from '@/types';
import { usePage } from '@inertiajs/react';

export const useSiteSettings = () => {
    const { site } = usePage<SharedData>().props;

    return {
        title: site?.site_title || 'RentalKuy',
        logo: site?.site_logo || null,
        favicon: site?.site_favicon || '/favicon.ico',
        contact: site?.site_contact || '',
        location: site?.site_location || '',
        font: site?.site_font || 'Instrument Sans',
        primaryColor: site?.site_color_primary || '#3b82f6',
        sidebarBg: site?.site_sidebar_bg || '#ffffff',
        sidebarBgDark: site?.site_sidebar_bg_dark || '#0f172a',
    };
};
