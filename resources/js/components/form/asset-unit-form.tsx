import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';

interface AssetType {
    id: number;
    name: string;
}

interface AssetUnitFormProps {
    assetUnit?: {
        id: number;
        asset_type_id: number;
        name: string;
        description?: string;
        status: string;
        serial_number: string;
    };
    assetTypes: AssetType[];
    onSuccess?: () => void;
    onCancel?: () => void;
    onProcessingChange?: (isProcessing: boolean) => void;
}

export default function AssetUnitForm({ assetUnit, assetTypes, onSuccess, onCancel, onProcessingChange }: AssetUnitFormProps) {

    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: assetUnit?.name || '',
        asset_type_id: assetUnit?.asset_type_id || '',
        description: assetUnit?.description ?? '',
        status: assetUnit?.status ?? '',
        serial_number: assetUnit?.serial_number || '',
    });

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (assetUnit?.id) {
            put(`/asset-units/${assetUnit.id}`, {
                preserveScroll: true,
                preserveState: true, // ← Important: keep form state
                onSuccess: () => {
                    onSuccess?.();
                },
                onError: (errors) => {
                    alert('Error: ' + JSON.stringify(errors));
                },
            });
        } else {
            post('/asset-units', {
                preserveScroll: true,
                preserveState: true, // ← Important: keep form state
                onSuccess: () => {
                    onSuccess?.();
                },
                onError: (errors) => {
                    alert('Error: ' + JSON.stringify(errors));
                },
            });
        }
    };

    return (
        <form onSubmit={onSubmit} className="space-y-4">
            {/* Name */}
            <div>
                <label htmlFor="name" className="block text-sm font-medium text-sidebar-foreground">
                    Asset Unit Name *
                </label>
                <input
                    id="name"
                    type="text"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                    autoFocus
                />
                {errors.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                )}
            </div>

            {/* Asset Type */}
            <div>
                <label htmlFor="asset_type_id" className="block text-sm font-medium text-sidebar-foreground">
                    Asset Type *
                </label>
                <select
                    id="asset_type_id"
                    value={data.asset_type_id}
                    onChange={(e) => setData('asset_type_id', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                >
                    <option className="text-sidebar-foreground bg-sidebar outline-white focus:outline-white" value="">Select an asset type</option>
                    {assetTypes.map((assetType) => (
                        <option key={assetType.id} value={assetType.id} className="text-sidebar-foreground bg-sidebar outline-white focus:outline-white">
                            {assetType.name}
                        </option>
                    ))}
                </select>
                {errors.asset_type_id && (
                    <p className="mt-1 text-sm text-red-600">{errors.asset_type_id}</p>
                )}
            </div>

            {/* Description */}
            <div>
                <label htmlFor="description" className="block text-sm font-medium text-sidebar-foreground">
                    Description
                </label>
                <textarea
                    id="description"
                    value={data.description}
                    onChange={(e) => setData('description', e.target.value)}
                    rows={3}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
                {errors.description && (
                    <p className="mt-1 text-sm text-red-600">{errors.description}</p>
                )}
            </div>

            {/* Status */}
            <div>
                <label htmlFor="status" className="block text-sm font-medium text-sidebar-foreground">
                    Status *
                </label>
                <select
                    id="status"
                    value={data.status}
                    onChange={(e) => setData('status', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                >
                    <option className="text-sidebar-foreground bg-sidebar outline-white focus:outline-white" value="">Select a status</option>
                    <option className="text-sidebar-foreground bg-sidebar outline-white focus:outline-white" value="active">Active</option>
                    <option className="text-sidebar-foreground bg-sidebar outline-white focus:outline-white" value="rented">Rented</option>
                    <option className="text-sidebar-foreground bg-sidebar outline-white focus:outline-white" value="maintenance">Maintenance</option>
                    <option className="text-sidebar-foreground bg-sidebar outline-white focus:outline-white" value="broken">Broken</option>
                </select>
                {errors.status && (
                    <p className="mt-1 text-sm text-red-600">{errors.status}</p>
                )}
            </div>

            {/* Serial Number */}
            <div>
                <label htmlFor="serial_number" className="block text-sm font-medium text-sidebar-foreground">
                    Serial Number *
                </label>
                <input
                    id="serial_number"
                    type="text"
                    value={data.serial_number}
                    onChange={(e) => setData('serial_number', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                />
                {errors.serial_number && (
                    <p className="mt-1 text-sm text-red-600">{errors.serial_number}</p>
                )}
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 pt-4">
                <button
                    type="button"
                    onClick={onCancel || onSuccess}
                    className="inline-flex justify-center rounded-md border border-sidebar bg-gray-500 px-4 py-2 text-sm font-medium text-white hover:text-gray-500 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={processing}
                    className="inline-flex justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
                >
                    {processing ? 'Saving...' : (assetUnit?.id ? 'Update' : 'Create')}
                </button>
            </div>
        </form>
    );
}