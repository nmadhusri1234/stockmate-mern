import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api/products",
});

// 1. Get all products (with optional search text & lowStock filter)
export const fetchProducts = (search = "", lowStock = false) =>
  API.get("/", {
    params: {
      search: search || undefined,
      lowStock: lowStock ? "true" : undefined,
    },
  });

// 2. Add a new product
export const createProduct = (productData) => API.post("/", productData);

// 3. Update stock (IN or OUT)
export const updateProductStock = (id, stockData) =>
  API.patch(`/${id}/stock`, stockData);

// 4. Get stock history logs for a product
export const fetchProductLogs = (id) => API.get(`/${id}/logs`);

// 5. Delete a product
export const deleteProduct = (id) => API.delete(`/${id}`);