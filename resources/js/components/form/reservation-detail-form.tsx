import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';

interface Reservation {
    id: number;
    reservation_code: string;
}
interface AssetUnit {
    id: number;
    name: string;
}

interface ReservationDetailFormProps {
    reservationDetail?: {
        id: number;
        reservation_id: number;
        asset_unit_id: number;
        quantity: number;
        start_date: string;
        end_date: string;
        actual_return_date: string;
    };
    assetUnits: AssetUnit[];
    reservations: Reservation[];
    onSuccess?: () => void;
    onCancel?: () => void;
    onProcessingChange?: (isProcessing: boolean) => void;
}

export default function ReservationDetailForm({ reservationDetail, assetUnits, reservations, onSuccess, onCancel, onProcessingChange }: ReservationDetailFormProps) {

    const { data, setData, post, put, processing, errors, reset } = useForm({
        reservation_id: reservationDetail?.reservation_id || '',
        asset_unit_id: reservationDetail?.asset_unit_id || '',
        quantity: reservationDetail?.quantity || '',
        start_date: reservationDetail?.start_date || '',
        end_date: reservationDetail?.end_date || '',
        actual_return_date: reservationDetail?.actual_return_date || '',
    });

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (reservationDetail?.id) {
            put(`/reservation-details/${reservationDetail.id}`, {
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
            post('/reservation-details', {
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
                    Reservation Code *
                </label>
                <select
                    id="name"
                    value={data.reservation_id}
                    onChange={(e) => setData('reservation_id', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                    autoFocus
                >
                    <option className="text-sidebar-foreground bg-sidebar outline-white focus:outline-white" value="">Select a reservation code</option>
                    {reservations.map((reservation) => (
                        <option key={reservation.id} value={reservation.id} className="text-sidebar-foreground bg-sidebar outline-white focus:outline-white">
                            {reservation.reservation_code}
                        </option>
                    ))}
                </select>
                {errors.reservation_id && (
                    <p className="mt-1 text-sm text-red-600">{errors.reservation_id}</p>
                )}
            </div>

            {/* Asset Type */}
            <div>
                <label htmlFor="asset_unit_id" className="block text-sm font-medium text-sidebar-foreground">
                    Asset Unit *
                </label>
                <select
                    id="asset_unit_id"
                    value={data.asset_unit_id}
                    onChange={(e) => setData('asset_unit_id', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                >
                    <option className="text-sidebar-foreground bg-sidebar outline-white focus:outline-white" value="">Select an asset unit</option>
                    {assetUnits.map((assetUnit) => (
                        <option key={assetUnit.id} value={assetUnit.id} className="text-sidebar-foreground bg-sidebar outline-white focus:outline-white">
                            {assetUnit.name}
                        </option>
                    ))}
                </select>
                {errors.asset_unit_id && (
                    <p className="mt-1 text-sm text-red-600">{errors.asset_unit_id}</p>
                )}
            </div>

            {/* Description */}
            <div>
                <label htmlFor="quantity" className="block text-sm font-medium text-sidebar-foreground">
                    Quantity *
                </label>
                <input
                    id="quantity"
                    type="number"
                    value={data.quantity}
                    onChange={(e) => setData('quantity', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
                {errors.quantity && (
                    <p className="mt-1 text-sm text-red-600">{errors.quantity}</p>
                )}
            </div>

            {/* Start Date */}
            <div>
                <label htmlFor="start_date" className="block text-sm font-medium text-sidebar-foreground">
                    Start Date *
                </label>
                <input
                    id="start_date"
                    type="datetime-local"
                    value={data.start_date}
                    onChange={(e) => setData('start_date', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                />
                {errors.start_date && (
                    <p className="mt-1 text-sm text-red-600">{errors.start_date}</p>
                )}
            </div>

            {/* End Date */}
            <div>
                <label htmlFor="end_date" className="block text-sm font-medium text-sidebar-foreground">
                    End Date *
                </label>
                <input
                    id="end_date"
                    type="datetime-local"
                    value={data.end_date}
                    onChange={(e) => setData('end_date', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                />
                {errors.end_date && (
                    <p className="mt-1 text-sm text-red-600">{errors.end_date}</p>
                )}
            </div>

            {/* Status */}
            <div>
                <label htmlFor="actual_return_date" className="block text-sm font-medium text-sidebar-foreground">
                    Actual Return Date *
                </label>
                <input
                    id="actual_return_date"
                    type="datetime-local"
                    value={data.actual_return_date}
                    onChange={(e) => setData('actual_return_date', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                />
                {errors.actual_return_date && (
                    <p className="mt-1 text-sm text-red-600">{errors.actual_return_date}</p>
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
                    {processing ? 'Saving...' : (reservationDetail?.id ? 'Update' : 'Create')}
                </button>
            </div>
        </form>
    );
}