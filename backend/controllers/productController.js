const Product = require("../models/Product");
const StockLog = require("../models/StockLog");

// 1. GET all products (with optional search & low-stock filter)
const getProducts = async (req, res) => {
  try {
    const { search, lowStock } = req.query;
    let query = {};

    // Search by product name OR SKU (case-insensitive)
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { sku: { $regex: search, $options: "i" } },
      ];
    }

    let products = await Product.find(query).sort({ createdAt: -1 });

    // If user clicked "Low Stock Only", filter items where quantity <= lowStockLimit
    if (lowStock === "true") {
      products = products.filter((item) => item.quantity <= item.lowStockLimit);
    }

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch products", error: error.message });
  }
};

// 2. POST create a new product
const createProduct = async (req, res) => {
  try {
    const { name, sku, category, price, quantity, lowStockLimit } = req.body;

    if (!name || !sku || price === undefined) {
      return res.status(400).json({ message: "Name, SKU, and Price are required." });
    }

    const existingProduct = await Product.findOne({ sku: sku.toUpperCase().trim() });
    if (existingProduct) {
      return res.status(409).json({ message: `Product with SKU '${sku}' already exists.` });
    }

    const product = await Product.create({
      name,
      sku,
      category,
      price,
      quantity: quantity || 0,
      lowStockLimit: lowStockLimit || 5,
    });

    // If starting quantity > 0, record an initial IN log
    if (product.quantity > 0) {
      await StockLog.create({
        productId: product._id,
        type: "IN",
        amount: product.quantity,
        note: "Initial opening stock",
      });
    }

    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// 3. PATCH update stock (IN or OUT)
const updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { type, amount, note } = req.body;
    const changeAmount = Number(amount);

    if (!["IN", "OUT"].includes(type)) {
      return res.status(400).json({ message: "Stock type must be 'IN' or 'OUT'." });
    }

    if (!changeAmount || changeAmount <= 0) {
      return res.status(400).json({ message: "Amount must be greater than 0." });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    // Core Problem-Solving Validation: Stop selling more stock than available!
    if (type === "OUT" && changeAmount > product.quantity) {
      return res.status(400).json({
        message: `Insufficient stock! Only ${product.quantity} units available.`,
      });
    }

    // Update quantity safely
    product.quantity =
      type === "IN" ? product.quantity + changeAmount : product.quantity - changeAmount;
    await product.save();

    // Save history entry in StockLog
    await StockLog.create({
      productId: product._id,
      type,
      amount: changeAmount,
      note: note || (type === "IN" ? "Stock restocked" : "Stock sold"),
    });

    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ message: "Failed to update stock", error: error.message });
  }
};

// 4. GET stock history logs for one product
const getProductLogs = async (req, res) => {
  try {
    const logs = await StockLog.find({ productId: req.params.id }).sort({ createdAt: -1 });
    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch stock history", error: error.message });
  }
};

// 5. DELETE a product and its logs
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    await StockLog.deleteMany({ productId: req.params.id });
    res.status(200).json({ message: "Product deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete product", error: error.message });
  }
};

module.exports = {
  getProducts,
  createProduct,
  updateStock,
  getProductLogs,
  deleteProduct,
};