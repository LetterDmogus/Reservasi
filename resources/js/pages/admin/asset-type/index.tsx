import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { Button } from '@headlessui/react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { AssetType, PaginatedResponse, BreadcrumbItem, Category, SharedData } from '@/types';
import { useState, useEffect, useRef } from 'react';
import Modal from '@/components/modal';
import AssetTypeForm from '@/components/form/asset-type-form';
import { RecycleBin } from '@/components/recycle-bin';

interface IndexProps {
    assetTypes: PaginatedResponse<AssetType>;
    categories: Category[];
    filters: {
        search?: string;
        category_id?: string;
    };
}

export default function Index({ assetTypes, categories, filters }: IndexProps) {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingAssetType, setEditingAssetType] = useState<AssetType | null>(null);
    const [isFormProcessing, setIsFormProcessing] = useState(false);
    const { auth } = usePage<SharedData>().props;
    const isAdmin = auth.user?.role_id === 4 || auth.user?.role_id === 5;

    // Filter states
    const [search, setSearch] = useState(filters.search || '');
    const [categoryId, setCategoryId] = useState(filters.category_id || '');
    const isFirstRender = useRef(true);

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Asset Type',
            href: '/asset-type',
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
                '/asset-types',
                { search: search, category_id: categoryId },
                { preserveState: true, replace: true, preserveScroll: true }
            );
        }, 300);

        return () => clearTimeout(timer);
    }, [search, categoryId]);

    const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setCategoryId(e.target.value);
    };

    const handleFormSuccess = () => {
        setShowCreateModal(false);
        setEditingAssetType(null);
    };

    const deleteAssetType = (id: number) => {
        if (confirm('Are you sure you want to delete this asset type?')) {
            router.delete(`/asset-types/${id}`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Asset Type" />
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="flex justify-end mb-4">
                        <label htmlFor="category" className="mr-2 mt-2 text-sidebar-foreground">Category</label>
                        <select
                            onChange={handleCategoryChange}
                            value={categoryId}
                            name="category"
                            id="category"
                            className="mr-5 text-sidebar-foreground bg-sidebar border border-sidebar-foreground rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        >
                            <option value="">All</option>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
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
                        <RecycleBin path="asset-type" />
                        {isAdmin && (
                            <Button
                                onClick={() => setShowCreateModal(true)}
                                className="text-white hover:text-white bg-blue-500 px-4 py-2 rounded cursor-pointer"
                            >
                                Create Asset Type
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
                                            Category
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Description
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Stock Total
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Stock Available
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Is Need Deposit
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Price Per Day
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Insurance Fee
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-sidebar divide-y divide-sidebar-foreground">
                                    {assetTypes.data.map((assetType) => (
                                        <tr key={assetType.id}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-sidebar-foreground">
                                                    {assetType.name}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {assetType.category.name}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {assetType.description || 'No description'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {assetType.stock_total}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {assetType.stock_available}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {assetType.is_need_deposit ? 'Yes' : 'No'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {assetType.price_per_day}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {assetType.insurance_fee}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-4">
                                                {isAdmin ? (
                                                    <>
                                                        <button
                                                            onClick={() => setEditingAssetType(assetType)}
                                                            className="text-indigo-600 hover:text-indigo-900"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            onClick={() => deleteAssetType(assetType.id)}
                                                            className="text-red-600 hover:text-red-900"
                                                        >
                                                            Delete
                                                        </button>
                                                    </>
                                                ) : (
                                                    <span className="text-gray-400 italic">View Only</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {assetTypes.data && assetTypes.links && assetTypes.links.length > 3 && (
                            <div className="px-6 py-4 border-t border-gray-200">
                                <nav className="flex items-center justify-between">
                                    <div className="flex-1 flex justify-between sm:hidden">
                                        {/* Previous and Next buttons for mobile */}
                                    </div>
                                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                        <div>
                                            <p className="text-sm text-sidebar-foreground">
                                                Showing <span className="font-medium">{assetTypes.from}</span> to{' '}
                                                <span className="font-medium">{assetTypes.to}</span> of{' '}
                                                <span className="font-medium">{assetTypes.total}</span> results
                                            </p>
                                        </div>
                                        <div>
                                            <nav className="relative z-0 inline-flex rounded-full shadow-sm -space-x-px">
                                                {assetTypes.links.map((link, index) => (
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
                    title="Create New Asset Type"
                    maxWidth="lg"
                >
                    <AssetTypeForm
                        categories={categories}
                        onSuccess={handleFormSuccess}
                        onCancel={() => setShowCreateModal(false)}
                    />
                </Modal>

                {/* Edit Modal */}
                <Modal
                    show={!!editingAssetType}
                    onClose={() => !isFormProcessing && setEditingAssetType(null)}
                    title={`Edit Asset Type: ${editingAssetType?.name}`}
                    maxWidth="lg"
                >
                    {editingAssetType && (
                        <AssetTypeForm
                            assetType={{
                                id: editingAssetType.id,
                                category_id: editingAssetType.category_id,
                                name: editingAssetType.name,
                                description: editingAssetType.description ?? '',
                                stock_total: editingAssetType.stock_total,
                                stock_available: editingAssetType.stock_available,
                                is_need_deposit: Boolean(editingAssetType.is_need_deposit),
                                insurance_fee: editingAssetType.insurance_fee,
                                price_per_day: editingAssetType.price_per_day,
                            }}
                            categories={categories}
                            onSuccess={handleFormSuccess}
                            onCancel={() => setEditingAssetType(null)}
                        />
                    )}
                </Modal>
            </div>
        </AppLayout>
    );
}