import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';

interface User {
    id: number;
    name: string;
}

interface ReservationFormProps {
    reservation?: {
        id: number;
        user_id: number;
        reservation_code: string;
        expired_at: string;
        status: string;
        deposit_amount: number;
    };
    users: User[];
    onSuccess?: () => void;
    onCancel?: () => void;
    onProcessingChange?: (isProcessing: boolean) => void;
}

export default function ReservationForm({ reservation, users, onSuccess, onCancel, onProcessingChange }: ReservationFormProps) {

    const { data, setData, post, put, processing, errors, reset } = useForm({
        user_id: reservation?.user_id || '',
        reservation_code: reservation?.reservation_code || '',
        expired_at: reservation?.expired_at ?? '',
        status: reservation?.status ?? '',
        deposit_amount: reservation?.deposit_amount || '',
    });

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (reservation?.id) {
            put(`/reservations/${reservation.id}`, {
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
            post('/reservations', {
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
                <input
                    id="name"
                    type="text"
                    value={data.reservation_code}
                    onChange={(e) => setData('reservation_code', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                    autoFocus
                />
                {errors.reservation_code && (
                    <p className="mt-1 text-sm text-red-600">{errors.reservation_code}</p>
                )}
            </div>

            {/* Asset Type */}
            <div>
                <label htmlFor="user_id" className="block text-sm font-medium text-sidebar-foreground">
                    User *
                </label>
                <select
                    id="user_id"
                    value={data.user_id}
                    onChange={(e) => setData('user_id', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                >
                    <option className="text-sidebar-foreground bg-sidebar outline-white focus:outline-white" value="">Select a user</option>
                    {users.map((user) => (
                        <option key={user.id} value={user.id} className="text-sidebar-foreground bg-sidebar outline-white focus:outline-white">
                            {user.name}
                        </option>
                    ))}
                </select>
                {errors.user_id && (
                    <p className="mt-1 text-sm text-red-600">{errors.user_id}</p>
                )}
            </div>

            {/* Description */}
            <div>
                <label htmlFor="expired_at" className="block text-sm font-medium text-sidebar-foreground">
                    Expired At *
                </label>
                <input
                    id="expired_at"
                    type="datetime-local"
                    value={data.expired_at}
                    onChange={(e) => setData('expired_at', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
                {errors.expired_at && (
                    <p className="mt-1 text-sm text-red-600">{errors.expired_at}</p>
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
                    <option className="text-sidebar-foreground bg-sidebar outline-white focus:outline-white" value="pending">Pending</option>
                    <option className="text-sidebar-foreground bg-sidebar outline-white focus:outline-white" value="approved">Approved</option>
                    <option className="text-sidebar-foreground bg-sidebar outline-white focus:outline-white" value="rejected">Rejected</option>
                    <option className="text-sidebar-foreground bg-sidebar outline-white focus:outline-white" value="completed">Completed</option>
                    <option className="text-sidebar-foreground bg-sidebar outline-white focus:outline-white" value="cancelled">Cancelled</option>
                </select>
                {errors.status && (
                    <p className="mt-1 text-sm text-red-600">{errors.status}</p>
                )}
            </div>

            {/* Serial Number */}
            <div>
                <label htmlFor="deposit_amount" className="block text-sm font-medium text-sidebar-foreground">
                    Deposit Amount *
                </label>
                <input
                    id="deposit_amount"
                    type="number"
                    value={data.deposit_amount}
                    onChange={(e) => setData('deposit_amount', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                />
                {errors.deposit_amount && (
                    <p className="mt-1 text-sm text-red-600">{errors.deposit_amount}</p>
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
                    {processing ? 'Saving...' : (reservation?.id ? 'Update' : 'Create')}
                </button>
            </div>
        </form>
    );
}