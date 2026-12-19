export type UserRole = 'admin' | 'user';

export type User = {
    id: number;
    name: string;
    email: string;
    password: string;
    birthDate: string;
    phoneNumber?: string | number;
    googleId?: number | string | null;
    avatar?: string | null;
    role: UserRole;
}