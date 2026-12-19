export type UserRole = 'admin' | 'user';

export type UserAccountStatus = 'pending' | 'active';

export type UserStatus = 'banned' | 'active';

export type User = {
    id: number;
    name: string;
    email: string;
    password: string;
    birthDate: string;
    phoneNumber?: string | null;
    googleId?: string | null;
    accountStatus?: UserStatus | null;
    avatar?: string | null;
    status?: UserAccountStatus | null;
    activationToken?: string | null;
    resetToken?: string | null;
    role?: UserRole | null;
};