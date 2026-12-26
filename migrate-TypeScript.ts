import Users from './models/Users-TypeScript.ts';
import Categories from './models/Categories-TypeScript.ts';
import Brands from './models/Brands-TypeScript.ts';
import Products from './models/Products-TypeScript.ts';
import ProductImages from './models/ProductImages-TypeScript.ts';
import ProductStores from './models/ProductStores-TypeScript.ts';
import Stores from './models/Stores-TypeScript.ts';
import Specifications from './models/Specifications-TypeScript.ts';
import Comparison from './models/Comparison-TypeScript.ts';
import Favorites from './models/Favorites-TypeScript.ts';
import Carts from './models/Carts-TypeScript.ts';
import CartItems from './models/CartItems-TypeScript.ts';
import Orders from './models/Orders-TypeScript.ts';
import OrderItems from './models/OrderItems-TypeScript.ts';
import PaymentMethods from './models/PaymentMethods-TypeScript.ts';
import ChatConversations from './models/ChatConversations-TypeScript.ts';
import ChatMessages from './models/ChatMessages-TypeScript.ts';
import Notifications from './models/Notifications-TypeScript.ts';

const models = [
    Users,
    Categories,
    Brands,
    Stores,
    Products,
    ProductImages,
    ProductStores,
    Specifications,
    Comparison,
    Favorites,
    Carts,
    CartItems,
    Orders,
    OrderItems,
    PaymentMethods,
    ChatConversations,
    ChatMessages,
    Notifications,
];

const migrate = async (): Promise<void> => {
    try {
        console.log('Running TypeScript Migration');

        for (const model of models) {
            console.log(`Syncing model: ${model.name}`);

            await model.sync({ alter: true });

            console.log(`Model ${model.name} synchronized successfully`);
        }

        console.log('TypeScript Migration completed successfully');
    } catch (error) {
        console.error('Migration failed:', error);
        process.exitCode = 1;
    }
};

migrate();
