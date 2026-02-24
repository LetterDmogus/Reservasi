import AppLogoIcon from './app-logo-icon';
import { useSiteSettings } from '@/hooks/use-site-settings';

export default function AppLogo() {
    const site = useSiteSettings();

    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                {site.logo ? (
                    <img src={site.logo} alt={site.title} className="size-5 object-contain" />
                ) : (
                    <AppLogoIcon className="size-5 fill-current text-white dark:text-black" />
                )}
            </div>
            <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-tight font-semibold">
                    {site.title}
                </span>
            </div>
        </>
    );
}
