import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { Button } from '@headlessui/react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { AssetUnit, PaginatedResponse, BreadcrumbItem, AssetType, SharedData } from '@/types';
import { useState, useEffect, useRef } from 'react';
import Modal from '@/components/modal';
import AssetUnitForm from '@/components/form/asset-unit-form';
import { RecycleBin } from '@/components/recycle-bin';

interface IndexProps {
    assetUnits: PaginatedResponse<AssetUnit>;
    assetTypes: AssetType[];
    filters: {
        search?: string;
        asset_type_id?: string;
    };
}

export default function Index({ assetUnits, assetTypes, filters }: IndexProps) {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingAssetUnit, setEditingAssetUnit] = useState<AssetUnit | null>(null);
    const [isFormProcessing, setIsFormProcessing] = useState(false);
    const { auth } = usePage<SharedData>().props;
    const isAdmin = auth.user?.role_id === 4 || auth.user?.role_id === 5;
    const isStaff = auth.user?.role_id === 2;

    // Filter states
    const [search, setSearch] = useState(filters.search || '');
    const [assetTypeId, setAssetTypeId] = useState(filters.asset_type_id || '');
    const isFirstRender = useRef(true);

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Asset Unit',
            href: '/asset-unit',
        },
    ];

    // Debounce search and filter
    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            router.get(
                '/asset-units',
                { search: search, asset_type_id: assetTypeId },
                { preserveState: true, replace: true, preserveScroll: true }
            );
        }, 300);

        return () => clearTimeout(timer);
    }, [search, assetTypeId]);

    const handleAssetTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setAssetTypeId(e.target.value);
    };

    const handleFormSuccess = () => {
        setShowCreateModal(false);
        setEditingAssetUnit(null);
    };

    const deleteAssetUnit = (id: number) => {
        if (confirm('Are you sure you want to delete this asset type?')) {
            router.delete(`/asset-units/${id}`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Asset Type" />
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="flex justify-end mb-4">
                        <label htmlFor="category" className="mr-2 mt-2 text-sidebar-foreground">Asset Type</label>
                        <select
                            onChange={handleAssetTypeChange}
                            value={assetTypeId}
                            name="asset_type"
                            id="asset_type"
                            className="mr-5 text-sidebar-foreground bg-sidebar border border-sidebar-foreground rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        >
                            <option value="">All</option>
                            {assetTypes.map((assetType) => (
                                <option key={assetType.id} value={assetType.id}>
                                    {assetType.name}
                                </option>
                            ))}
                        </select>
                        <input
                            type="text"
                            placeholder="Search..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="mr-5 border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-sidebar-foreground bg-sidebar"
                        />
                        <RecycleBin path="asset-unit" />
                        {isAdmin && (
                            <Button
                                onClick={() => setShowCreateModal(true)}
                                className="text-white hover:text-white bg-blue-500 px-4 py-2 rounded cursor-pointer"
                            >
                                Create Asset Unit
                            </Button>
                        )}
                    </div>
                    <div className="bg-sidebar shadow-sm rounded-lg overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-sidebar-foreground">
                                <thead>
                                    <tr>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Name
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Asset Type
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Description
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Serial Number
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-sidebar divide-y divide-sidebar-foreground">
                                    {assetUnits.data.map((assetUnit) => (
                                        <tr key={assetUnit.id}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-sidebar-foreground">
                                                    {assetUnit.name}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {assetUnit.asset_type.name}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {assetUnit.description || 'No description'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {assetUnit.serial_number}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {assetUnit.status}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-4">
                                                <button
                                                    onClick={() => setEditingAssetUnit(assetUnit)}
                                                    className="text-indigo-600 hover:text-indigo-900"
                                                >
                                                    Edit
                                                </button>
                                                {isAdmin && (
                                                    <button
                                                        onClick={() => deleteAssetUnit(assetUnit.id)}
                                                        className="text-red-600 hover:text-red-900"
                                                    >
                                                        Delete
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {assetUnits.data && assetUnits.links && assetUnits.links.length > 3 && (
                            <div className="px-6 py-4 border-t border-gray-200">
                                <nav className="flex items-center justify-between">
                                    <div className="flex-1 flex justify-between sm:hidden">
                                        {/* Previous and Next buttons for mobile */}
                                    </div>
                                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                        <div>
                                            <p className="text-sm text-sidebar-foreground">
                                                Showing <span className="font-medium">{assetUnits.from}</span> to{' '}
                                                <span className="font-medium">{assetUnits.to}</span> of{' '}
                                                <span className="font-medium">{assetUnits.total}</span> results
                                            </p>
                                        </div>
                                        <div>
                                            <nav className="relative z-0 inline-flex rounded-full shadow-sm -space-x-px">
                                                {assetUnits.links.map((link, index) => (
                                                    <Link
                                                        key={index}
                                                        href={link.url || '#'}
                                                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${link.active
                                                            ? 'z-10 bg-sidebar border-white text-white'
                                                            : 'bg-sidebar border-white text-gray-500 hover:bg-gray-50'
                                                            } ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                                    />
                                                ))}
                                            </nav>
                                        </div>
                                    </div>
                                </nav>
                            </div>
                        )}
                    </div>
                </div>

                {/* Create Modal */}
                <Modal
                    show={showCreateModal}
                    onClose={() => setShowCreateModal(false)}
                    title="Create New Asset Unit"
                    maxWidth="lg"
                >
                    <AssetUnitForm
                        assetTypes={assetTypes}
                        onSuccess={handleFormSuccess}
                        onCancel={() => setShowCreateModal(false)}
                    />
                </Modal>

                {/* Edit Modal */}
                <Modal
                    show={!!editingAssetUnit}
                    onClose={() => !isFormProcessing && setEditingAssetUnit(null)}
                    title={`Edit Asset Unit: ${editingAssetUnit?.name}`}
                    maxWidth="lg"
                >
                    {editingAssetUnit && (
                        <AssetUnitForm
                            assetUnit={{
                                id: editingAssetUnit.id,
                                asset_type_id: editingAssetUnit.asset_type_id,
                                name: editingAssetUnit.name,
                                description: editingAssetUnit.description ?? '',
                                status: editingAssetUnit.status,
                                serial_number: editingAssetUnit.serial_number,
                            }}
                            assetTypes={assetTypes}
                            onSuccess={handleFormSuccess}
                            onCancel={() => setEditingAssetUnit(null)}
                        />
                    )}
                </Modal>
            </div>
        </AppLayout>
    );
}