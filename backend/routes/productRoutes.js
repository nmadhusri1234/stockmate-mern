const express = require("express");
const router = express.Router();
const{
    getProducts,
    createProduct,
    updateStock,
    getProductLogs,
    deleteProduct,
} = require("../controllers/productController");

// Base path in server.js will be: /api/products
router.get("/", getProducts);
router.post("/", createProduct);
router.patch("/:id/stock", updateStock);
router.get("/:id/logs", getProductLogs);
router.delete("/:id", deleteProduct);

module.exports = router;