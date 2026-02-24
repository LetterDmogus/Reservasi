import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import { TrustLevel, PaginatedResponse, BreadcrumbItem } from '@/types';
import { useState, useEffect, useRef } from 'react';

interface TrashProps {
    items: PaginatedResponse<TrustLevel>;
    filters: {
        search?: string;
    };
    resource: string;
}

export default function Trash({ items, filters, resource }: TrashProps) {
    const [search, setSearch] = useState(filters.search || '');
    const isFirstRender = useRef(true);

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Trust Level',
            href: '/trust-levels',
        },
        {
            title: 'Recycle Bin',
            href: `/${resource}/trash`,
        },
    ];

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            router.get(
                `/${resource}/trash`,
                { search: search },
                { preserveState: true, replace: true, preserveScroll: true }
            );
        }, 300);

        return () => clearTimeout(timer);
    }, [search, resource]);

    const restore = (id: number) => {
        if (confirm('Are you sure you want to restore this trust level?')) {
            router.post(`/${resource}/${id}/restore`);
        }
    };

    const forceDelete = (id: number) => {
        if (confirm('Are you sure you want to permanently delete this trust level? This action cannot be undone.')) {
            router.delete(`/${resource}/${id}/force-delete`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Trust Level Recycle Bin" />
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="flex justify-end mb-4">
                        <div className="flex items-center space-x-2">
                            <input
                                type="text"
                                placeholder="Search..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-sidebar-foreground bg-sidebar"
                            />
                            <Link
                                href="/trust-levels"
                                className="text-gray-600 hover:text-gray-900 bg-gray-200 px-4 py-2 rounded"
                            >
                                Back to List
                            </Link>
                        </div>
                    </div>
                    <div className="bg-sidebar shadow-sm rounded-lg overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-sidebar-foreground">
                                <thead>
                                    <tr>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium uppercase tracking-wider">
                                            User ID
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium uppercase tracking-wider">
                                            Level
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium uppercase tracking-wider">
                                            Deleted At
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-sidebar divide-y divide-sidebar-foreground">
                                    {items.data.length > 0 ? (
                                        items.data.map((tl) => (
                                            <tr key={tl.id}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-sidebar-foreground">
                                                        User ID: {tl.user_id}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-sidebar-foreground">
                                                        {tl.trust_level}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-sidebar-foreground text-red-500">
                                                        {tl.deleted_at ? new Date(tl.deleted_at).toLocaleDateString() : '-'}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-4">
                                                    <button
                                                        onClick={() => restore(tl.id)}
                                                        className="text-green-600 hover:text-green-900"
                                                    >
                                                        Restore
                                                    </button>
                                                    <button
                                                        onClick={() => forceDelete(tl.id)}
                                                        className="text-red-600 hover:text-red-900"
                                                    >
                                                        Delete Permanently
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-4 text-center text-gray-500">
                                                No trashed trust levels found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
