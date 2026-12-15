# TechHub — Electronics Price Comparison Platform

**TechHub** is a web-based platform designed to make electronics shopping easier by bringing products, stores, and prices together in one place.

The platform allows users to explore electronic products, compare prices from different stores, manage favorites, add products to their shopping cart, and place orders.

---

## 🚀 Features

### 🛍️ Product Catalog
- Browse electronic products by categories.
- View detailed product information.
- Explore product images and specifications.
- Discover popular products.

### 💰 Price Comparison
- Compare product prices across multiple electronics stores.
- Find the best available offers.
- View store information and product availability.

### ❤️ Favorites
- Add products to favorites.
- Remove products from favorites.
- Keep track of interesting products.

### 🛒 Shopping Cart
- Add products to the shopping cart.
- Manage cart items.
- Update product quantities.
- Proceed to checkout.

### 📦 Orders & Checkout
- Place orders.
- Select a payment method.
- View order information.

### 🔐 Authentication & Authorization
- User registration and login.
- Session-based authentication.
- Role-based access control.
- Separate administrator functionality.

### 💬 Live Support Chat
- Real-time communication between users and administrators.
- Socket.IO integration.
- Chat notifications.

### 🔔 Notifications
- Receive notifications about new chat messages.
- View unread notifications.
- Manage notifications.

### ⚙️ Admin Panel
- Manage products.
- Manage categories and brands.
- Manage stores.
- Manage users.
- Manage customer support conversations.

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| Express.js | Web application framework |
| MySQL | Relational database |
| Sequelize | ORM |
| EJS | Server-side templating |
| JavaScript | Application logic |
| HTML5 | Page structure |
| CSS3 | Styling and responsive design |
| Socket.IO | Real-time communication |
| Express Session | Session management |
| Passport.js | Authentication integration |
| Multer | File uploads |

---

## 📂 Project Structure

```text
TechHub/
│
├── clients/
│   └── db.sequelize.js
│
├── controllers/
│
├── models/
│
├── routes/
│
├── middleware/
│
├── services/
│   └── email.js
│
├── sockets/
│   └── chat.socket.js
│
├── public/
│   ├── image/
│   ├── js/
│   ├── media/
│   └── stylesheets/
│
├── views/
│   ├── partials/
│   ├── products/
│   ├── users/
│   └── admin/
│
├── app.js
├── package.json
├── package-lock.json
├── .env
└── README.md
```

---

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/Ben-Sargsyan/TechHub.git
```

### 2. Navigate to the project directory

```bash
cd avartakan
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the root directory:

```env
PORT=
PASSWORD_SECRET=
NODE_ENV=
COOKIE_MAX_AGE=
COOKIE_SECRET=
SESSION_SECRET=
GOOGLE_ID=
GOOGLE_SECRET=
GOOGLE_REDIRECT_URI=

MY_SQL_HOST=
MY_SQL_PORT=
MY_SQL_USER=
MY_SQL_PASSWORD=
MY_SQL_DATABASE=
BACKEND_HOST=

EMAIL_HOST=
EMAIL_PORT=
EMAIL_USER=
EMAIL_PASSWORD=
```

Configure the variables according to your local environment.

### 5. Start the application

```bash
npm run dev
```

If no start script is configured, you can run:

```bash
node app.js
```

### 6. Open the application

```text
http://localhost:3008
```

---

## 🗄️ Database

TechHub uses MySQL as its relational database and Sequelize as its ORM.

The database includes entities for:

- Users
- Categories
- Brands
- Products
- Product Images
- Stores
- Product Stores
- Specifications
- Favorites
- Comparisons
- Carts
- Cart Items
- Orders
- Order Items
- Payment Methods
- Chat Conversations
- Chat Messages
- Notifications

---

## 🔒 Security

- Session-based authentication.
- Role-based authorization.
- Environment variables for sensitive configuration.
- Protected administrative routes.
- Password hashing.

---

## 🎯 Project Goal

The main goal of TechHub is to simplify electronics shopping by providing a centralized platform where users can discover products, compare prices across different stores, and make more informed purchasing decisions.

---

---

Команда	Что демонстрирует
docker compose up -d --build	Сборка и запуск
docker compose ps	Состояние контейнеров
docker compose logs -f	Логирование
docker compose restart techhub	Перезапуск
docker compose down	Остановка
docker volume ls	Постоянное хранение данных
docker images	Созданные Docker-образы

## 👨‍💻 Author

**Ben Sargsyan**

GitHub: [@Ben-Sargsyan](https://github.com/Ben-Sargsyan)

---

*TechHub — All electronics stores in one place.*
