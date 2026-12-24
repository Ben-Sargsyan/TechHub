export type orderStatus = 'pending' | 'processing' | 'shipped' | 'completed' | 'cancelled';

export type Orders = {
    id: number;
    userId: number;
    fullName: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    postalCode: string;
    status: orderStatus;
    totalPrice: string | null;
}