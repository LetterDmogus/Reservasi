import { Head, useForm } from '@inertiajs/react';
import { Settings, Save, Upload, Type, Palette, Smartphone, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { AppHeader } from '@/components/app-header';
import { BreadcrumbItem } from '@/types';
import FlashMessage from '@/components/flash-message';
import { update } from '@/routes/site-settings';

interface Props {
    settings: Record<string, { value: any; type: string }>;
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Site Settings',
        href: '/site-settings',
    },
];

export default function SiteSettings({ settings }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        settings: settings
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(update().url, {
            forceFormData: true,
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Site Setting" />
            <div className="flex-1 flex flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
                    <FlashMessage />
                    <div className="mx-auto max-w-4xl space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold tracking-tight">Site Settings</h1>
                                <p className="text-muted-foreground">Manage your website's appearance and contact information.</p>
                            </div>
                            <Button onClick={handleSubmit} disabled={processing}>
                                <Save className="mr-2 h-4 w-4" />
                                Save Changes
                            </Button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* General Settings */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <Settings className="mr-2 h-5 w-5" />
                                        General Information
                                    </CardTitle>
                                    <CardDescription>Basic website identification and contact details.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="site_title">Website Title</Label>
                                        <Input
                                            id="site_title"
                                            value={data.settings.site_title.value || ''}
                                            onChange={(e) => setData('settings', {
                                                ...data.settings,
                                                site_title: { ...data.settings.site_title, value: e.target.value }
                                            })}
                                            placeholder="RentalKuy"
                                        />
                                    </div>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="grid gap-2">
                                            <Label htmlFor="site_contact">Contact Number</Label>
                                            <div className="relative">
                                                <Smartphone className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                                <Input
                                                    id="site_contact"
                                                    className="pl-9"
                                                    value={data.settings.site_contact.value || ''}
                                                    onChange={(e) => setData('settings', {
                                                        ...data.settings,
                                                        site_contact: { ...data.settings.site_contact, value: e.target.value }
                                                    })}
                                                />
                                            </div>
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="site_location">Location</Label>
                                            <div className="relative">
                                                <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                                <Input
                                                    id="site_location"
                                                    className="pl-9"
                                                    value={data.settings.site_location.value || ''}
                                                    onChange={(e) => setData('settings', {
                                                        ...data.settings,
                                                        site_location: { ...data.settings.site_location, value: e.target.value }
                                                    })}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Assets */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <Upload className="mr-2 h-5 w-5" />
                                        Logo & Favicon
                                    </CardTitle>
                                    <CardDescription>Upload your brand assets.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="grid gap-4">
                                        <div className="space-y-2">
                                            <Label>Website Logo</Label>
                                            <div className="flex items-center gap-4">
                                                {data.settings.site_logo.value && typeof data.settings.site_logo.value === 'string' && (
                                                    <div className="h-16 w-16 border rounded bg-sidebar flex items-center justify-center p-2">
                                                        <img src={data.settings.site_logo.value} alt="Logo" className="max-h-full max-w-full object-contain" />
                                                    </div>
                                                )}
                                                <Input
                                                    type="file"
                                                    onChange={(e) => setData('settings', {
                                                        ...data.settings,
                                                        site_logo: { ...data.settings.site_logo, value: e.target.files?.[0] }
                                                    })}
                                                    accept="image/*"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Favicon</Label>
                                            <div className="flex items-center gap-4">
                                                {data.settings.site_favicon.value && typeof data.settings.site_favicon.value === 'string' && (
                                                    <div className="h-10 w-10 border rounded flex items-center justify-center p-1">
                                                        <img src={data.settings.site_favicon.value} alt="Favicon" className="max-h-full max-w-full" />
                                                    </div>
                                                )}
                                                <Input
                                                    type="file"
                                                    onChange={(e) => setData('settings', {
                                                        ...data.settings,
                                                        site_favicon: { ...data.settings.site_favicon, value: e.target.files?.[0] }
                                                    })}
                                                    accept="image/x-icon,image/png,image/svg+xml"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Look & Feel */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <Palette className="mr-2 h-5 w-5" />
                                        Design & Theme
                                    </CardTitle>
                                    <CardDescription>Customize the typography and color scheme.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="grid gap-4">
                                        <div className="grid gap-2">
                                            <Label htmlFor="site_font">
                                                <Type className="inline-block mr-2 h-4 w-4" />
                                                Typography (Font Family)
                                            </Label>
                                            <Input
                                                id="site_font"
                                                value={data.settings.site_font.value || ''}
                                                onChange={(e) => setData('settings', {
                                                    ...data.settings,
                                                    site_font: { ...data.settings.site_font, value: e.target.value }
                                                })}
                                                placeholder="Instrument Sans, system-ui, sans-serif"
                                            />
                                        </div>

                                        <div className="grid md:grid-cols-3 gap-6">
                                            <div className="space-y-2">
                                                <Label>Primary Color</Label>
                                                <div className="flex gap-2">
                                                    <Input
                                                        type="color"
                                                        className="h-10 w-12 p-1"
                                                        value={data.settings.site_color_primary.value || '#3b82f6'}
                                                        onChange={(e) => setData('settings', {
                                                            ...data.settings,
                                                            site_color_primary: { ...data.settings.site_color_primary, value: e.target.value }
                                                        })}
                                                    />
                                                    <Input
                                                        value={data.settings.site_color_primary.value || ''}
                                                        onChange={(e) => setData('settings', {
                                                            ...data.settings,
                                                            site_color_primary: { ...data.settings.site_color_primary, value: e.target.value }
                                                        })}
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <Label>Sidebar BG (Light)</Label>
                                                <div className="flex gap-2">
                                                    <Input
                                                        type="color"
                                                        className="h-10 w-12 p-1"
                                                        value={data.settings.site_sidebar_bg.value || '#ffffff'}
                                                        onChange={(e) => setData('settings', {
                                                            ...data.settings,
                                                            site_sidebar_bg: { ...data.settings.site_sidebar_bg, value: e.target.value }
                                                        })}
                                                    />
                                                    <Input
                                                        value={data.settings.site_sidebar_bg.value || ''}
                                                        onChange={(e) => setData('settings', {
                                                            ...data.settings,
                                                            site_sidebar_bg: { ...data.settings.site_sidebar_bg, value: e.target.value }
                                                        })}
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <Label>Sidebar BG (Dark)</Label>
                                                <div className="flex gap-2">
                                                    <Input
                                                        type="color"
                                                        className="h-10 w-12 p-1"
                                                        value={data.settings.site_sidebar_bg_dark.value || '#0f172a'}
                                                        onChange={(e) => setData('settings', {
                                                            ...data.settings,
                                                            site_sidebar_bg_dark: { ...data.settings.site_sidebar_bg_dark, value: e.target.value }
                                                        })}
                                                    />
                                                    <Input
                                                        value={data.settings.site_sidebar_bg_dark.value || ''}
                                                        onChange={(e) => setData('settings', {
                                                            ...data.settings,
                                                            site_sidebar_bg_dark: { ...data.settings.site_sidebar_bg_dark, value: e.target.value }
                                                        })}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </form>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
