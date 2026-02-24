import AppLayout from '@/layouts/app-layout';
import { Button } from '@headlessui/react';
import { Head, Link, router } from '@inertiajs/react';
import { Reservation, PaginatedResponse, BreadcrumbItem, User } from '@/types';
import { useState, useEffect, useRef } from 'react';
import Modal from '@/components/modal';
import ReservationForm from '@/components/form/reservation-form';
import { RecycleBin } from '@/components/recycle-bin';

interface IndexProps {
    reservations: PaginatedResponse<Reservation>;
    users: User[];
    filters: {
        search?: string;
        user_id?: string;
    };
}

export default function Index({ reservations, users, filters }: IndexProps) {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingReservation, setEditingReservation] = useState<Reservation | null>(null);
    const [isFormProcessing, setIsFormProcessing] = useState(false);

    // Filter states
    const [search, setSearch] = useState(filters.search || '');
    const [userId, setUserId] = useState(filters.user_id || '');
    const isFirstRender = useRef(true);

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Reservation',
            href: '/reservations',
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
                '/reservations',
                { search: search, user_id: userId },
                { preserveState: true, replace: true, preserveScroll: true }
            );
        }, 300);

        return () => clearTimeout(timer);
    }, [search, userId]);

    const handleUserChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setUserId(e.target.value);
    };

    const handleFormSuccess = () => {
        setShowCreateModal(false);
        setEditingReservation(null);
    };

    const deleteReservation = (id: number) => {
        if (confirm('Are you sure you want to delete this reservation?')) {
            router.delete(`/reservations/${id}`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Reservation" />
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="flex justify-end mb-4">
                        <label htmlFor="category" className="mr-2 mt-2 text-sidebar-foreground">User</label>
                        <select
                            onChange={handleUserChange}
                            value={userId}
                            name="user"
                            id="user"
                            className="mr-5 text-sidebar-foreground bg-sidebar border border-sidebar-foreground rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        >
                            <option value="">All</option>
                            {users.map((user) => (
                                <option key={user.id} value={user.id}>
                                    {user.name}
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
                        <RecycleBin path="reservation" />
                        <Button
                            onClick={() => setShowCreateModal(true)}
                            className="text-white hover:text-white bg-blue-500 px-4 py-2 rounded cursor-pointer"
                        >
                            Create Reservation
                        </Button>
                    </div>
                    <div className="bg-sidebar shadow-sm rounded-lg overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-sidebar-foreground">
                                <thead>
                                    <tr>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Reservation Code
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            User
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Expired At
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Deposit Amount
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-sidebar divide-y divide-sidebar-foreground">
                                    {reservations.data.map((reservation) => (
                                        <tr key={reservation.id}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-sidebar-foreground">
                                                    {reservation.reservation_code}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {reservation.user.name}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {reservation.expired_at}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {reservation.status}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {reservation.deposit_amount}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-4">
                                                <button
                                                    onClick={() => setEditingReservation(reservation)}
                                                    className="text-indigo-600 hover:text-indigo-900"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => deleteReservation(reservation.id)}
                                                    className="text-red-600 hover:text-red-900"
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {reservations.data && reservations.links && reservations.links.length > 3 && (
                            <div className="px-6 py-4 border-t border-gray-200">
                                <nav className="flex items-center justify-between">
                                    <div className="flex-1 flex justify-between sm:hidden">
                                        {/* Previous and Next buttons for mobile */}
                                    </div>
                                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                        <div>
                                            <p className="text-sm text-sidebar-foreground">
                                                Showing <span className="font-medium">{reservations.from}</span> to{' '}
                                                <span className="font-medium">{reservations.to}</span> of{' '}
                                                <span className="font-medium">{reservations.total}</span> results
                                            </p>
                                        </div>
                                        <div>
                                            <nav className="relative z-0 inline-flex rounded-full shadow-sm -space-x-px">
                                                {reservations.links.map((link, index) => (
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
                    title="Create New Reservation"
                    maxWidth="lg"
                >
                    <ReservationForm
                        users={users}
                        onSuccess={handleFormSuccess}
                        onCancel={() => setShowCreateModal(false)}
                    />
                </Modal>

                {/* Edit Modal */}
                <Modal
                    show={!!editingReservation}
                    onClose={() => !isFormProcessing && setEditingReservation(null)}
                    title={`Edit Reservation: ${editingReservation?.reservation_code}`}
                    maxWidth="lg"
                >
                    {editingReservation && (
                        <ReservationForm
                            users={users}
                            reservation={{
                                id: editingReservation.id,
                                user_id: editingReservation.user_id,
                                expired_at: editingReservation.expired_at,
                                reservation_code: editingReservation.reservation_code,
                                status: editingReservation.status,
                                deposit_amount: editingReservation.deposit_amount,
                            }}
                            onSuccess={handleFormSuccess}
                            onCancel={() => setEditingReservation(null)}
                        />
                    )}
                </Modal>
            </div>
        </AppLayout>
    );
}