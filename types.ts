export enum ProductType {
    TSHIRT = 'T-Shirt',
    HOODIE = 'Hoodie',
    MUG = 'Ceramic Mug',
    CAP = 'Baseball Cap',
    TOTE = 'Tote Bag',
    NOTEBOOK = 'Notebook',
    PHONE_CASE = 'Phone Case',
    BOTTLE = 'Water Bottle'
}

export interface Mockup {
    id: string;
    productType: ProductType;
    imageUrl: string; // Base64 or URL
    originalPrompt: string;
    timestamp: number;
}

export type MockupGenerationStatus = 'idle' | 'loading' | 'success' | 'error';
