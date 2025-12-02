Clothing Brand Frontend

A modern React application for a clothing e-commerce store. Features a guest cart system, responsive design, and seamless authentication integration.

🛠 Tech Stack

Library: React (v18)

Routing: React Router DOM (v6)

State Management: Context API (StoreProvider) + useReducer

HTTP Client: Axios

Styling: Plain CSS (Modular & Global)

🚀 Getting Started

Prerequisites

Node.js (v14+)

Backend server running on port 5000

1. Installation

Navigate to the frontend folder and install dependencies:

cd frontend
npm install


Note: If you encounter dependency conflicts, try deleting node_modules and running npm install again.

2. Configuration

The application is pre-configured to talk to http://localhost:5000/api.
If you need to change this, check src/context/Store.jsx.

3. Running the App

npm start


The app will open at http://localhost:3000.

📦 Features

🛒 Shopping Cart

Guest Mode: Users can add items to the cart without logging in (persisted in localStorage).

Auto-Merge: When a guest logs in, their local items are automatically uploaded and merged with their database cart.

Management: Users can view totals and delete items directly from the cart page.

🔐 Authentication

User Registration & Login

JWT Token handling with Axios Interceptors

Protected Routes (Checkout, Orders)

Auto-redirects (e.g., trying to access Login while logged in redirects to Home)

🛍 Product Browsing

Filters: Category (Men/Women), Size, and Price Range.

Search: Real-time text search.

Pagination: Browse through pages of products.

📄 Pages

Home: Hero banner and featured categories.

Shop: Main product listing with sidebar filters.

Product Detail: Full view with size selection.

Cart & Checkout: Order summary and mock payment flow.

My Orders: History of past purchases.