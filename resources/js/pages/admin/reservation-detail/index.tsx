import AppLayout from '@/layouts/app-layout';
import { Button } from '@headlessui/react';
import { Head, Link, router } from '@inertiajs/react';
import { ReservationDetail, Reservation, AssetUnit, PaginatedResponse, BreadcrumbItem, User } from '@/types';
import { useState, useEffect, useRef } from 'react';
import Modal from '@/components/modal';
import ReservationForm from '@/components/form/reservation-form';
import { RecycleBin } from '@/components/recycle-bin';
import ReservationDetailForm from '@/components/form/reservation-detail-form';

interface IndexProps {
    reservationDetails: PaginatedResponse<ReservationDetail>;
    assetUnits: AssetUnit[];
    reservations: Reservation[];
    filters: {
        search?: string;
        asset_unit_id?: string;
        reservation_id?: string;
    };
}

export default function Index({ reservationDetails, assetUnits, reservations, filters }: IndexProps) {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingReservationDetail, setEditingReservationDetail] = useState<ReservationDetail | null>(null);
    const [isFormProcessing, setIsFormProcessing] = useState(false);

    // Filter states
    const [search, setSearch] = useState(filters.search || '');
    const [assetUnitId, setAssetUnitId] = useState(filters.asset_unit_id || '');
    const [reservationId, setReservationId] = useState(filters.reservation_id || '');
    const isFirstRender = useRef(true);

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Reservation Detail',
            href: '/reservation-details',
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
                '/reservation-details',
                { search: search, asset_unit_id: assetUnitId, reservation_id: reservationId },
                { preserveState: true, replace: true, preserveScroll: true }
            );
        }, 300);

        return () => clearTimeout(timer);
    }, [search, assetUnitId, reservationId]);

    const handleAssetUnitChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setAssetUnitId(e.target.value);
    };

    const handleReservationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setReservationId(e.target.value);
    };

    const handleFormSuccess = () => {
        setShowCreateModal(false);
        setEditingReservationDetail(null);
    };

    const deleteReservationDetail = (id: number) => {
        if (confirm('Are you sure you want to delete this reservation?')) {
            router.delete(`/reservation-details/${id}`);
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
                            onChange={handleAssetUnitChange}
                            value={assetUnitId}
                            name="asset_unit"
                            id="asset_unit"
                            className="mr-5 text-sidebar-foreground bg-sidebar border border-sidebar-foreground rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        >
                            <option value="">All</option>
                            {assetUnits.map((assetUnit) => (
                                <option key={assetUnit.id} value={assetUnit.id}>
                                    {assetUnit.name}
                                </option>
                            ))}
                        </select>
                        <label htmlFor="reservation" className="mr-2 mt-2 text-sidebar-foreground">Reservation</label>
                        <select
                            onChange={handleReservationChange}
                            value={reservationId}
                            name="reservation"
                            id="reservation"
                            className="mr-5 text-sidebar-foreground bg-sidebar border border-sidebar-foreground rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        >
                            <option value="">All</option>
                            {reservations.map((reservation) => (
                                <option key={reservation.id} value={reservation.id}>
                                    {reservation.reservation_code}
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
                        <RecycleBin path="reservation-detail" />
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
                                            Asset Unit
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Start Date
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            End Date
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Actual Return Date
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Quantity
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-sidebar divide-y divide-sidebar-foreground">
                                    {reservationDetails.data.map((reservationDetail) => (
                                        <tr key={reservationDetail.id}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-sidebar-foreground">
                                                    {reservationDetail.reservation.reservation_code}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {reservationDetail.asset_unit.name}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {reservationDetail.start_date}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {reservationDetail.end_date}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {reservationDetail.actual_return_date}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {reservationDetail.quantity}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-4">
                                                <button
                                                    onClick={() => setEditingReservationDetail(reservationDetail)}
                                                    className="text-indigo-600 hover:text-indigo-900"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => deleteReservationDetail(reservationDetail.id)}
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
                        {reservationDetails.data && reservationDetails.links && reservationDetails.links.length > 3 && (
                            <div className="px-6 py-4 border-t border-gray-200">
                                <nav className="flex items-center justify-between">
                                    <div className="flex-1 flex justify-between sm:hidden">
                                        {/* Previous and Next buttons for mobile */}
                                    </div>
                                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                        <div>
                                            <p className="text-sm text-sidebar-foreground">
                                                Showing <span className="font-medium">{reservationDetails.from}</span> to{' '}
                                                <span className="font-medium">{reservationDetails.to}</span> of{' '}
                                                <span className="font-medium">{reservationDetails.total}</span> results
                                            </p>
                                        </div>
                                        <div>
                                            <nav className="relative z-0 inline-flex rounded-full shadow-sm -space-x-px">
                                                {reservationDetails.links.map((link, index) => (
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
                    <ReservationDetailForm
                        assetUnits={assetUnits}
                        reservations={reservations}
                        onSuccess={handleFormSuccess}
                        onCancel={() => setShowCreateModal(false)}
                    />
                </Modal>

                {/* Edit Modal */}
                <Modal
                    show={!!editingReservationDetail}
                    onClose={() => !isFormProcessing && setEditingReservationDetail(null)}
                    title={`Edit Reservation Detail: ${editingReservationDetail?.id}`}
                    maxWidth="lg"
                >
                    {editingReservationDetail && (
                        <ReservationDetailForm
                            assetUnits={assetUnits}
                            reservations={reservations}
                            reservationDetail={{
                                id: editingReservationDetail.id,
                                reservation_id: editingReservationDetail.reservation_id,
                                asset_unit_id: editingReservationDetail.asset_unit_id,
                                start_date: editingReservationDetail.start_date,
                                end_date: editingReservationDetail.end_date,
                                actual_return_date: editingReservationDetail.actual_return_date,
                                quantity: editingReservationDetail.quantity,
                            }}
                            onSuccess={handleFormSuccess}
                            onCancel={() => setEditingReservationDetail(null)}
                        />
                    )}
                </Modal>
            </div>
        </AppLayout>
    );
}