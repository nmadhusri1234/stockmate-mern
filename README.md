# 📦 StockMate — Inventory & Stock Movement Tracker

StockMate is a full-stack MERN (MongoDB, Express.js, React, Node.js) inventory management application designed for small retail shops and warehouses to track product stock levels, record stock IN/OUT movements with audit logs, and highlight low-stock items on a central dashboard.

---

## 1. Problem Statement & Solution Overview
Small shop owners often manage stock manually on paper or disconnected spreadsheets, leading to overselling out-of-stock items, missing reorder windows, and having zero visibility into when or why stock changed.

**StockMate** solves this by providing:
- A centralized product catalog with unique SKU enforcement.
- Validated **Stock IN** (restock) and **Stock OUT** (sale/dispatch) workflows with backend checks to prevent negative inventory.
- Automatic audit trails (`StockLog`) recording every stock movement with timestamps and notes.
- Dashboard summary metrics, search by product name or SKU, and visual low-stock indicators.

---

## 2. Tech Stack & Architecture
- **Frontend:** React (Vite), Axios, Custom CSS (`http://localhost:5173`)
- **Backend:** Node.js, Express.js (`http://localhost:5000`)
- **Database:** MongoDB with Mongoose ODM (`mongodb://127.0.0.1:27017/stockmate`)
- **Architecture:** MVC (Model-View-Controller) RESTful API architecture separating database schemas (`models/`), business validation (`controllers/`), endpoints (`routes/`), and React UI components (`components/`).

---

## 3. Setup & Installation Instructions

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB Community Server & MongoDB Compass running locally

### 1. Clone the Repository
```bash
git clone https://github.com/nmadhusri1234/stockmate-mern.git
cd stockmate-mern
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file inside `backend/` (refer to `backend/.env.example`):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/stockmate
```
Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 4. Database Schema Design

### `Product` Collection (`backend/models/Product.js`)
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `name` | String | Required, trimmed |
| `sku` | String | Required, unique, uppercase, trimmed |
| `category` | String | Required, defaults to `"General"` |
| `price` | Number | Required, minimum `0` |
| `quantity` | Number | Required, minimum `0`, defaults to `0` |
| `lowStockLimit` | Number | Minimum `1`, defaults to `5` |
| `timestamps` | Date | Auto-generated `createdAt` & `updatedAt` |

### `StockLog` Collection (`backend/models/StockLog.js`)
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `productId` | ObjectId | Reference to `Product` (`_id`), required |
| `type` | String | Enum: `"IN"` or `"OUT"`, required |
| `amount` | Number | Required, minimum `1` |
| `note` | String | Optional reason/reference note |
| `timestamps` | Date | Auto-generated `createdAt` & `updatedAt` |

---

## 5. API Endpoints Reference

Base URL: `http://localhost:5000/api/products`

| Method | Endpoint | Description | Request Body / Query |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Fetch all products (newest first) | `?search=mouse&lowStock=true` |
| `POST` | `/` | Create a new product & initial log | `{ name, sku, category, price, quantity, lowStockLimit }` |
| `PATCH` | `/:id/stock` | Record Stock IN or OUT & update quantity | `{ type: "IN" \| "OUT", amount, note }` |
| `GET` | `/:id/logs` | Retrieve stock movement history for a product | — |
| `DELETE` | `/:id` | Delete a product and its associated logs | — |

---

## 6. Key Features & Edge-Case Validations
- **Negative Stock Prevention:** Backend checks `if (type === "OUT" && changeAmount > product.quantity)` and rejects over-deductions with HTTP `400`.
- **Duplicate SKU Protection:** Checks existing SKUs (case-insensitive) and returns HTTP `409 Conflict` with a descriptive message.
- **Automated Audit Trail:** Every initial stock entry, restock (`IN`), and sale (`OUT`) automatically generates a `StockLog` entry.
- **Visual Low-Stock Indicators:** Products with `quantity <= lowStockLimit` are counted in the dashboard summary card, highlighted in the table, and filterable via the **Show Low Stock Only** toggle.

---

## 7. AI-Assisted Development Log (CodeZero Usage)
CodeZero was integrated into VS Code during development to accelerate planning, schema scaffolding, and verification:
1. **Database Schema Scaffolding (`backend/models/Product.js`):** Used CodeZero in *asks first* mode to generate the initial Mongoose `Product` schema with `sku` uniqueness, uppercase normalization, and non-negative numeric bounds, followed by manual validation of error messages.
2. **Controller Logic & Edge-Case Review (`backend/controllers/productController.js`):** Used CodeZero to structure CRUD handlers and verify HTTP status codes (`400`, `404`, `409`, `201`) for duplicate SKU conflicts and insufficient stock checks during `PATCH /:id/stock`.
3. **API & Frontend Alignment:** Cross-checked request/response payload field names between Express controllers and React Axios service functions (`frontend/src/services/api.js`).

---

## 8. Folder Structure
```text
stockmate/
├── backend/
│   ├── config/db.js
│   ├── controllers/productController.js
│   ├── models/Product.js
│   ├── models/StockLog.js
│   ├── routes/productRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/ProductForm.jsx
│   │   ├── components/StockModal.jsx
│   │   ├── components/LogsModal.jsx
│   │   ├── services/api.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
└── README.md
```

---

## 9. Future Enhancements
- Atomic stock updates using MongoDB `$inc` conditional queries (`quantity: { $gte: amount }`) to safely handle concurrent requests.
- Automated email/push low-stock notifications and WebSocket live sync across multiple open sessions.
- User authentication and role-based access (Admin vs. Store Staff) using JWT.
- Export inventory reports and stock movement logs to CSV/PDF.
