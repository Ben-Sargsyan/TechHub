export type Products = {
    id: number;
    title: string;
    slug: string;
    description: string | null;
    image: string | null;
    price: string;
    brandId: number;
    categoryId: number;
}