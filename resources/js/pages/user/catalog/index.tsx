import AppLayout from '@/layouts/app-layout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { AssetUnit, PaginatedResponse, BreadcrumbItem, AssetType, Category, SharedData } from '@/types';
import { useState, useEffect, useRef } from 'react';
import Modal from '@/components/modal';
import InputError from '@/components/input-error';
import FlashMessage from '@/components/flash-message';

interface IndexProps {
    assetUnits: PaginatedResponse<AssetUnit>;
    categories: Category[];
    assetTypes: AssetType[];
    filters: {
        search?: string;
        category_id?: string;
        asset_type_id?: string;
    };
}

export default function Index({ assetUnits, categories, assetTypes, filters }: IndexProps) {
    const { auth, flash } = usePage<SharedData>().props;
    const user = auth.user;

    // Filter states
    const [search, setSearch] = useState(filters.search || '');
    const [categoryId, setCategoryId] = useState(filters.category_id || '');
    const [assetTypeId, setAssetTypeId] = useState(filters.asset_type_id || '');
    const isFirstRender = useRef(true);

    const [rentModalOpen, setRentModalOpen] = useState(false);
    const [selectedAsset, setSelectedAsset] = useState<AssetUnit | null>(null);

    // Form states
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [reason, setReason] = useState('');
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Catalog',
            href: '/catalog',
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
                '/catalog',
                { search: search, category_id: categoryId, asset_type_id: assetTypeId },
                { preserveState: true, replace: true, preserveScroll: true }
            );
        }, 300);

        return () => clearTimeout(timer);
    }, [search, categoryId, assetTypeId]);

    const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setCategoryId(e.target.value);
        setAssetTypeId(''); // Reset asset type when category changes
    };

    const handleShortcutClick = (id: string) => {
        setAssetTypeId(id === assetTypeId ? '' : id); // Toggle filter
    };

    const openRentModal = (assetUnit: AssetUnit) => {
        setSelectedAsset(assetUnit);
        setStartDate('');
        setEndDate('');
        setReason('');
        setErrors({});
        setRentModalOpen(true);
    };

    const submitRent = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedAsset) return;

        setProcessing(true);
        router.post(`/catalog/${selectedAsset.id}/rent`, {
            start_date: startDate,
            end_date: endDate,
            reason: reason,
        }, {
            preserveScroll: true,
            onError: (err) => {
                setErrors(err);
                setProcessing(false);
            },
            onSuccess: () => {
                setRentModalOpen(false);
                setProcessing(false);
            },
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Asset Catalog" />

            <div className="py-8">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <FlashMessage />

                    {/* Header Section */}
                    <div className="bg-sidebar rounded-xl shadow-sm p-6 mb-6">
                        <div className="flex flex-col md:flex-row gap-4 mb-4">
                            <div className="flex-1">
                                <input
                                    type="text"
                                    placeholder="Search by name, serial number, or description..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full border border-sidebar-foreground/20 rounded-lg shadow-sm py-2 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-background text-foreground"
                                />
                            </div>
                            <div className="w-full md:w-64">
                                <select
                                    onChange={handleCategoryChange}
                                    value={categoryId}
                                    className="w-full border border-sidebar-foreground/20 rounded-lg shadow-sm py-2 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-background text-foreground"
                                >
                                    <option value="">All Categories</option>
                                    {categories.map((category) => (
                                        <option key={category.id} value={category.id.toString()}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Shortcut Search */}
                        <div className="flex flex-wrap gap-2">
                            {assetTypes
                                .filter(at => !categoryId || at.category_id.toString() === categoryId)
                                .map((type) => (
                                    <button
                                        key={type.id}
                                        onClick={() => handleShortcutClick(type.id.toString())}
                                        className={`px-3 py-1 text-sm font-medium rounded-full transition-colors ${assetTypeId === type.id.toString()
                                                ? 'bg-indigo-600 text-white'
                                                : 'bg-sidebar-foreground/10 hover:bg-sidebar-foreground/20 text-sidebar-foreground'
                                            }`}
                                    >
                                        {type.name}
                                    </button>
                                ))}
                        </div>
                    </div>

                    {/* User Balance Info */}
                    <div className="mb-6 flex justify-end">
                        <div className="bg-sidebar rounded-lg shadow-sm px-4 py-2 border border-sidebar-foreground/10 font-medium text-sidebar-foreground">
                            Your Balance: <span className="text-green-600 ml-2 font-semibold">${parseFloat(user.balance || 0).toFixed(2)}</span>
                        </div>
                    </div>

                    {/* Product Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {assetUnits.data.length === 0 ? (
                            <div className="col-span-full text-center py-12 text-sidebar-foreground/60">
                                No assets found matching your criteria.
                            </div>
                        ) : (
                            assetUnits.data.map((unit) => (
                                <div key={unit.id} className="bg-sidebar rounded-xl shadow-sm border border-sidebar-foreground/10 overflow-hidden flex flex-col transition-all hover:shadow-md hover:-translate-y-1">
                                    <div className="p-5 flex-1 flex flex-col">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-xs font-semibold px-2 py-1 bg-indigo-100 text-indigo-800 rounded-md">
                                                {unit.asset_type.category?.name || 'Uncategorized'}
                                            </span>
                                            <span className={`text-xs font-semibold px-2 py-1 rounded-md ${unit.status === 'active' ? 'bg-green-100 text-green-800' :
                                                    unit.status === 'rented' ? 'bg-amber-100 text-amber-800' :
                                                        'bg-red-100 text-red-800'
                                                }`}>
                                                {unit.status.toUpperCase()}
                                            </span>
                                        </div>

                                        <h3 className="text-lg font-bold text-foreground mb-1">{unit.asset_type.name}</h3>
                                        <p className="text-sm font-medium text-sidebar-foreground/70 mb-3">S/N: {unit.serial_number}</p>

                                        <div className="mt-auto pt-4 border-t border-sidebar-foreground/10 flex justify-between items-center">
                                            <div className="font-semibold text-foreground">
                                                ${parseFloat(unit.asset_type.price_per_day).toFixed(2)}<span className="text-xs font-normal text-sidebar-foreground/60">/day</span>
                                            </div>
                                            <button
                                                onClick={() => openRentModal(unit)}
                                                disabled={unit.status !== 'active'}
                                                className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${unit.status === 'active'
                                                        ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                                                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                                    }`}
                                            >
                                                Rent Now
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Pagination */}
                    {assetUnits.data.length > 0 && assetUnits.last_page > 1 && (
                        <div className="mt-8 flex justify-center">
                            <nav className="inline-flex rounded-md shadow-sm -space-x-px">
                                {assetUnits.links.map((link, index) => (
                                    <Link
                                        key={index}
                                        href={link.url || '#'}
                                        onClick={(e) => {
                                            if (!link.url) e.preventDefault();
                                        }}
                                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${link.active
                                                ? 'z-10 bg-indigo-50 border-indigo-500 text-indigo-600'
                                                : 'bg-sidebar border-sidebar-foreground/20 text-sidebar-foreground hover:bg-sidebar-foreground/5'
                                            } ${!link.url ? 'opacity-50 cursor-not-allowed' : ''} ${index === 0 ? 'rounded-l-md' : index === assetUnits.links.length - 1 ? 'rounded-r-md' : ''
                                            }`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </nav>
                        </div>
                    )}
                </div>
            </div>

            {/* Rent Modal */}
            <Modal show={rentModalOpen} onClose={() => !processing && setRentModalOpen(false)}>
                <div className="p-6">
                    <h2 className="text-xl font-bold text-foreground mb-1">Rent {selectedAsset?.asset_type.name}</h2>
                    <p className="text-sm text-sidebar-foreground/70 mb-6">Serial Number: {selectedAsset?.serial_number}</p>

                    {selectedAsset?.description && (
                        <div className="mb-6 bg-sidebar-foreground/5 p-4 rounded-lg">
                            <h4 className="text-sm font-semibold text-foreground mb-1">Description</h4>
                            <p className="text-sm text-sidebar-foreground/80">{selectedAsset.description}</p>
                        </div>
                    )}

                    <form onSubmit={submitRent} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1">Start Date</label>
                                <input
                                    type="datetime-local"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="w-full border border-sidebar-foreground/20 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                    required
                                />
                                <InputError message={errors.start_date} className="mt-1" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1">End Date</label>
                                <input
                                    type="datetime-local"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="w-full border border-sidebar-foreground/20 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                    required
                                />
                                <InputError message={errors.end_date} className="mt-1" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-foreground mb-1">Reason for Renting</label>
                            <textarea
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                rows={3}
                                className="w-full border border-sidebar-foreground/20 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                required
                                placeholder="Please specify why you need to rent this asset..."
                            ></textarea>
                            <InputError message={errors.reason} className="mt-1" />
                        </div>

                        {selectedAsset && (
                            <div className="rounded-lg bg-indigo-50 p-4 border border-indigo-100">
                                <h4 className="text-sm font-semibold text-indigo-900 mb-2">Pricing Details</h4>
                                <div className="space-y-1 text-sm text-indigo-800">
                                    <div className="flex justify-between">
                                        <span>Rate per day:</span>
                                        <span>${parseFloat(selectedAsset.asset_type.price_per_day).toFixed(2)}</span>
                                    </div>
                                    {selectedAsset.asset_type.is_need_deposit == 1 && (
                                        <>
                                            <div className="flex justify-between">
                                                <span>Insurance Fee (One-time):</span>
                                                <span>${parseFloat(selectedAsset.asset_type.insurance_fee).toFixed(2)}</span>
                                            </div>
                                            <div className="flex justify-between text-xs opacity-75">
                                                <span>+ 50% deposit amount based on rate</span>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setRentModalOpen(false)}
                                disabled={processing}
                                className="px-4 py-2 border border-sidebar-foreground/20 rounded-lg text-foreground hover:bg-sidebar-foreground/5 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={processing}
                                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center"
                            >
                                {processing ? 'Processing...' : 'Confirm Rent'}
                            </button>
                        </div>
                    </form>
                </div>
            </Modal>
        </AppLayout>
    );
}
