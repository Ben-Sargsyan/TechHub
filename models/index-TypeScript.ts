import Users from './Users-TypeScript.ts';
import Categories from './Categories-TypeScript.ts';
import Brands from './Brands-TypeScript.ts';
import Products from './Products-TypeScript.ts';
import ProductImages from './ProductImages-TypeScript.ts';
import ProductStores from './ProductStores-TypeScript.ts';
import Stores from './Stores-TypeScript.ts';
import Specifications from './Specifications-TypeScript.ts';
import Comparison from './Comparison-TypeScript.ts';
import Favorites from './Favorites-TypeScript.ts';
import Carts from './Carts-TypeScript.ts';
import CartItems from './CartItems-TypeScript.ts';
import Orders from './Orders-TypeScript.ts';
import OrderItems from './OrderItems-TypeScript.ts';
import PaymentMethods from "./PaymentMethods-TypeScript.ts";
import ChatConversations from './ChatConversations-TypeScript.ts';
import ChatMessages from './ChatMessages-TypeScript.ts';
import Notifications from './Notifications-TypeScript.ts';

Categories.hasMany(Products, {
    foreignKey: 'categoryId',
    as: 'products',
});

Products.belongsTo(Categories, {
    foreignKey: 'categoryId',
    as: 'category',
});

Brands.hasMany(Products, {
    foreignKey: 'brandId',
    as: 'products',
});

Products.belongsTo(Brands, {
    foreignKey: 'brandId',
    as: 'brand',
});

Products.hasMany(ProductImages, {
    foreignKey: 'productId',
    as: 'images',
    onDelete: 'CASCADE',
});

ProductImages.belongsTo(Products, {
    foreignKey: 'productId',
    as: 'product',
    onDelete: 'CASCADE',
});

Products.hasOne(Specifications, {
    foreignKey: 'productId',
    as: 'specification',
    onDelete: 'CASCADE',
});

Specifications.belongsTo(Products, {
    foreignKey: 'productId',
    as: 'product',
    onDelete: 'CASCADE',
});

Products.belongsToMany(Stores, {
    through: ProductStores,
    foreignKey: 'productId',
    otherKey: 'storeId',
    as: 'stores',
});

Stores.belongsToMany(Products, {
    through: ProductStores,
    foreignKey: 'storeId',
    otherKey: 'productId',
    as: 'products',
});

Products.hasMany(ProductStores, {
    foreignKey: 'productId',
    as: 'prices',
    onDelete: 'CASCADE',
});

ProductStores.belongsTo(Products, {
    foreignKey: 'productId',
    as: 'product',
    onDelete: 'CASCADE',
});

Stores.hasMany(ProductStores, {
    foreignKey: 'storeId',
    as: 'prices',
});

ProductStores.belongsTo(Stores, {
    foreignKey: 'storeId',
    as: 'store',
});

Users.hasMany(Favorites, {
    foreignKey: 'userId',
    as: 'favorites',
});

Favorites.belongsTo(Users, {
    foreignKey: 'userId',
    as: 'user',
});

Products.hasMany(Favorites, {
    foreignKey: 'productId',
    as: 'favorites',
    onDelete: 'CASCADE',
});

Favorites.belongsTo(Products, {
    foreignKey: 'productId',
    as: 'product',
    onDelete: 'CASCADE',
});

Users.hasMany(Comparison, {
    foreignKey: 'userId',
    as: 'comparison',
});

Comparison.belongsTo(Users, {
    foreignKey: 'userId',
    as: 'user',
});

Products.hasMany(Comparison, {
    foreignKey: 'productId',
    as: 'comparison',
});

Comparison.belongsTo(Products, {
    foreignKey: 'productId',
    as: 'product',
});

Users.hasOne(Carts, {
    foreignKey: 'userId',
    as: 'cart',
});

Carts.belongsTo(Users, {
    foreignKey: 'userId',
    as: 'user',
});

Carts.hasMany(CartItems, {
    foreignKey: 'cartId',
    as: 'items',
});

CartItems.belongsTo(Carts, {
    foreignKey: 'cartId',
    as: 'cart',
});

Products.hasMany(CartItems, {
    foreignKey: 'productId',
    as: 'cartItems'
});

CartItems.belongsTo(Products, {
    foreignKey: 'productId',
    as: 'product',
});

Users.hasMany(Orders, {
    foreignKey: 'userId',
    as: 'orders',
});

Orders.belongsTo(Users, {
    foreignKey: 'userId',
    as: 'user',
});

Orders.hasMany(OrderItems, {
    foreignKey: 'orderId',
    as: 'items',
});

OrderItems.belongsTo(Orders, {
    foreignKey: 'orderId',
    as: 'order',
});

Products.hasMany(OrderItems, {
    foreignKey: 'productId',
    as: 'orderItems',
});

OrderItems.belongsTo(Products, {
    foreignKey: 'productId',
    as: 'product',
});

Users.hasMany(PaymentMethods, {
    foreignKey: 'userId',
    as: 'paymentMethods',
    onDelete: 'CASCADE',
});

PaymentMethods.belongsTo(Users, {
    foreignKey: 'userId',
    as: 'user',
});


Users.hasMany(ChatConversations, {
    foreignKey: 'userId',
    as: 'chatConversations',
    onDelete: 'CASCADE'
});

ChatConversations.belongsTo(Users, {
    foreignKey: 'userId',
    as: 'user'
});

ChatConversations.hasMany(ChatMessages, {
    foreignKey: 'conversationId',
    as: 'messages',
    onDelete: 'CASCADE'
});

ChatMessages.belongsTo(ChatConversations, {
    foreignKey: 'conversationId',
    as: 'conversation'
});

Users.hasMany(ChatMessages, {
    foreignKey: 'senderId',
    as: 'sentChatMessages'
});

ChatMessages.belongsTo(Users, {
    foreignKey: 'senderId',
    as: 'sender'
});

Users.hasMany(Notifications, {
    foreignKey: 'recipientId',
    as: 'notifications',
    onDelete: 'CASCADE'
});

Notifications.belongsTo(Users, {
    foreignKey: 'recipientId',
    as: 'recipient'
});

ChatConversations.hasMany(Notifications, {
    foreignKey: 'conversationId',
    as: 'notifications',
    onDelete: 'CASCADE'
});

Notifications.belongsTo(ChatConversations, {
    foreignKey: 'conversationId',
    as: 'conversation'
});

ChatMessages.hasMany(Notifications, {
    foreignKey: 'messageId',
    as: 'notifications',
    onDelete: 'CASCADE'
});

Notifications.belongsTo(ChatMessages, {
    foreignKey: 'messageId',
    as: 'chatMessage'
});