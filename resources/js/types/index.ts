export type * from './auth';
export type * from './navigation';
export type * from './ui';

import type { Auth } from './auth';

export interface SiteSettings {
    site_title?: string;
    site_logo?: string;
    site_favicon?: string;
    site_contact?: string;
    site_location?: string;
    site_font?: string;
    site_color_primary?: string;
    site_sidebar_bg?: string;
    site_sidebar_bg_dark?: string;
}

export type SharedData = {
    name: string;
    auth: Auth;
    sidebarOpen: boolean;
    flash: {
        success: string | null;
        error: string | null;
    };
    site: SiteSettings;
    recaptcha_site_key: string | null;
    [key: string]: unknown;
};

// Type for individual category
export interface Category {
    id: number;
    name: string;
    slug: string;
    description?: string;
    created_at: string;
    updated_at: string;
    deleted_at?: string;
}

// Type for individual asset type
export interface AssetType {
    id: number;
    category_id: number;
    name: string;
    description?: string;
    stock_total: number;
    stock_available: number;
    is_need_deposit: boolean;
    insurance_fee: number;
    price_per_day: number;
    created_at: string;
    updated_at: string;
    deleted_at?: string;
    category: Category;
    slug: string;
}

export interface AssetUnit {
    id: number;
    asset_type_id: number;
    name: string;
    serial_number: string;
    description?: string;
    status: string;
    created_at: string;
    updated_at: string;
    deleted_at?: string;
    asset_type: AssetType;

}

// Type for Laravel paginator response
export interface PaginatedResponse<T> {
    data: T[];
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
    current_page: number;
    first_page_url: string;
    from: number;
    last_page: number;
    last_page_url: string;
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number;
    total: number;
}

export interface User {
    id: number;
    name: string;
    email: string;
    role_id: number;
    balance: number;
    email_verified_at: string;
    created_at: string;
    updated_at: string;
    role: Role;
}

export interface Role {
    id: number;
    name: string;
    description?: string;
    created_at: string;
    updated_at: string;
}

export interface Reservation {
    id: number;
    user_id: number;
    reservation_code: string;
    expired_at: string;
    status: string;
    deposit_amount: number;
    created_at: string;
    updated_at: string;
    user: User;
    reservation_details?: ReservationDetail[];
    deleted_at?: string;
}

export interface ReservationDetail {
    id: number;
    reservation_id: number;
    asset_unit_id: number;
    quantity: number;
    start_date: string;
    end_date: string;
    actual_return_date: string | null;
    initial_condition?: string;
    return_condition?: string;
    fine_amount?: number;
    created_at: string;
    updated_at: string;
    deleted_at?: string;
    reservation: Reservation;
    asset_unit: AssetUnit;
}

export interface TrustLevel {
    id: number;
    user_id: number;
    trust_point: number;
    trust_level: string;
    max_borrow_limit: number;
    created_at: string;
    updated_at: string;
    deleted_at?: string;
    user: User;
}
export interface Transaction {
    id: number;
    reservation_id: number | null;
    user_id: number;
    date: string;
    desc: string;
    type: 'debit' | 'kredit';
    amount: number;
    status: string;
    created_at: string;
    updated_at: string;
    deleted_at?: string;
    user: User;
    reservation?: Reservation;
}

// For your breadcrumb
export interface BreadcrumbItem {
    title: string;
    href: string;
}
export interface Activity {
    id: number;
    log_name: string | null;
    description: string;
    subject_type: string | null;
    event: string | null;
    subject_id: number | null;
    causer_type: string | null;
    causer_id: number | null;
    properties: Record<string, any> | null;
    batch_uuid: string | null;
    created_at: string;
    updated_at: string;
    causer?: User;
}
