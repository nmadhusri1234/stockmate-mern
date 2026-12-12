# 📦 StockMate — Inventory & Stock Movement Tracker

StockMate is a full-stack MERN (MongoDB, Express.js, React, Node.js) inventory management application designed for small retail shops and warehouses to track product stock levels, record validated Stock IN/OUT movements with audit logs, and highlight low-stock items on a central dashboard.

---

## 1. Problem Statement & Solution Overview
Small shop owners often manage stock manually on paper or disconnected spreadsheets, leading to overselling out-of-stock items, missing reorder windows, and having zero visibility into when or why stock changed.

**StockMate** solves this by providing:
- A centralized product catalog with unique SKU enforcement.
- Validated **Stock IN** (restock) and **Stock OUT** (sale/dispatch) workflows with backend checks to prevent negative inventory.
- Automatic audit trails (`StockLog`) recording every stock movement with timestamps and notes.
- Dashboard summary metrics, search by product name or SKU, and visual low-stock indicators.

---

## 2. Features & Functionality
- **Product Management:** Add products with Name, unique uppercase SKU, Category, Price, Opening Quantity, and custom Low-Stock Alert Threshold, or delete obsolete items along with their logs.
- **Validated Stock Movements (`IN` / `OUT`):** Add incoming shipments (`IN`) or record customer sales (`OUT`) with optional notes; backend blocks `OUT` requests exceeding available stock.
- **Per-Product Audit History:** View a chronological passbook of every `IN` and `OUT` transaction with timestamps and notes.
- **Search & Low-Stock Filtering:** Case-insensitive search across product name and SKU, plus a one-click **Show Low Stock Only** toggle.
- **Dashboard Summary Cards:** Live counters for Total Products, Total Stock Units, and Low Stock Alerts calculated from current inventory.

---

## 3. Technologies Used
- **Frontend:** React 19, Vite, Axios, Custom CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Community Server, Mongoose ODM
- **AI Development Assistant:** Code0 VS Code Extension (`frigga.code0`)

---

## 4. Application Architecture
StockMate follows an **MVC (Model-View-Controller)** RESTful architecture:
- **Database Layer (`backend/models/`):** `Product` and `StockLog` Mongoose schemas enforce field types, unique uppercase SKUs, and non-negative numeric bounds, linked via `ObjectId` references.
- **API & Business Logic Layer (`backend/routes/` & `backend/controllers/`):** Express routes map HTTP verbs (`GET`, `POST`, `PATCH`, `DELETE`) to controller functions that enforce business rules (preventing negative stock and duplicate SKUs) before writing to MongoDB.
- **Presentation Layer (`frontend/src/`):** React components (`ProductForm`, `StockModal`, `LogsModal`, `App`) communicate with the backend through a centralized Axios service module (`services/api.js`).

```text
stockmate-mern/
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
├── screenshots/
│   ├── dashboard.png
│   ├── stock-modal.png
│   └── logs-modal.png
└── README.md
```

---

## 5. Setup & Installation Instructions

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB Community Server & MongoDB Compass running locally on port `27017`

### Step 1: Clone the Repository
```bash
git clone https://github.com/nmadhusri1234/stockmate-mern.git
cd stockmate-mern
```

### Step 2: Install Backend Dependencies & Configure Environment
```bash
cd backend
npm install
```
Create a `.env` file inside `backend/` (refer to `backend/.env.example`):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/stockmate
```

### Step 3: Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

---

## 6. Instructions to Run the Application

1. **Start MongoDB** locally (ensure `mongodb://127.0.0.1:27017` is active).
2. **Start the Backend Server** (Terminal 1):
   ```bash
   cd backend
   npm run dev
   ```
   The API server starts on `http://localhost:5000`.
3. **Start the Frontend App** (Terminal 2):
   ```bash
   cd frontend
   npm run dev
   ```
   Open **`http://localhost:5173`** in your browser.

### API Endpoints Reference (`http://localhost:5000/api/products`)
| Method | Endpoint | Description | Request Body / Query |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Fetch all products (newest first) | `?search=mouse&lowStock=true` |
| `POST` | `/` | Create a new product & initial log | `{ name, sku, category, price, quantity, lowStockLimit }` |
| `PATCH` | `/:id/stock` | Record Stock IN or OUT & update quantity | `{ type: "IN" \| "OUT", amount, note }` |
| `GET` | `/:id/logs` | Retrieve stock movement history for a product | — |
| `DELETE` | `/:id` | Delete a product and its associated logs | — |

---

## 7. Screenshots & Demonstration

### Inventory Dashboard & Low-Stock Alerts
![StockMate Dashboard](screenshots/dashboard.png)

### Stock IN / OUT Movement Modal
![Stock Movement Modal](screenshots/stock-modal.png)

### Product Stock Audit History
![Stock Logs Modal](screenshots/logs-modal.png)

---

## 8. AI Development Experience (Code0 Usage)
The **Code0 VS Code Extension (`frigga.code0`)** was used throughout development in interactive planning and code-generation mode to accelerate schema design, Express API implementation, error-handling review, and frontend-backend contract alignment. Rather than accepting generated code blindly, every output was tested against edge cases via REST API calls, UI workflows, and MongoDB Compass inspection.

---

## 9. Specific Development Activities Using Code0

### Activity 1: Mongoose Schema Design (`backend/models/Product.js` & `StockLog.js`)
- **How Code0 Helped:** Generated the initial Mongoose schemas with field validations (`unique: true`, `uppercase: true`, `min: 0` bounds) and `ObjectId` references linking `StockLog` entries to `Product` documents.
- **Independently Verified:** Tested duplicate SKU insertion (`wm-101` vs. `WM-101`) and negative price/quantity inputs via API requests, and inspected the created collections and indexes in MongoDB Compass.
- **Final Outcome:** Clean, self-validating schemas that automatically normalize SKUs and reject malformed product or log payloads before persistence.

### Activity 2: Express Controller & Negative-Stock Guardrails (`backend/controllers/productController.js`)
- **How Code0 Helped:** Scaffolded the 5 CRUD and stock-movement controller handlers (`getProducts`, `createProduct`, `updateStock`, `getProductLogs`, `deleteProduct`) along with case-insensitive regex search filtering.
- **Independently Verified:** Tested boundary conditions on `PATCH /api/products/:id/stock`—specifically attempting `OUT` deductions larger than current `quantity`, zero/negative amounts, and non-existent product IDs—to confirm proper HTTP `400`, `404`, and `409` status responses.
- **Final Outcome:** Reliable stock movement logic that prevents negative inventory and automatically writes an audit entry to `StockLog` on every initial stock creation, restock, and sale.

### Activity 3: Frontend-Backend API Service Alignment (`frontend/src/services/api.js` & React Components)
- **How Code0 Helped:** Assisted in mapping Express endpoint paths and request/response field names (`name`, `sku`, `lowStockLimit`, `type`, `amount`, `note`) to Axios helper functions and React modal state handlers.
- **Independently Verified:** Ran both servers concurrently (`:5173` and `:5000`), verified CORS preflight and JSON responses in browser DevTools Network tab, and confirmed live UI updates across add, restock, sell, filter, and delete flows.
- **Final Outcome:** Seamless end-to-end communication between React components and Express REST endpoints with user-friendly backend error messages displayed directly in forms and modals.

### Activity 4: Documentation & Codebase Accuracy Review (`README.md`)
- **How Code0 Helped:** Assisted in organizing the technical documentation structure and cross-checking documented endpoints and concurrency behavior against the actual controller implementation.
- **Independently Verified:** Audited `updateStock` implementation details and corrected documentation wording from "atomic" to "validated" read-then-save updates while noting atomic `$inc` queries under future enhancements.
- **Final Outcome:** Accurate, transparent documentation matching the exact behavior of the repository.