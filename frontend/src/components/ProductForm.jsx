import { useState } from "react";
import { createProduct } from "../services/api";

function ProductForm({ onProductAdded }) {
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    category: "General",
    price: "",
    quantity: "",
    lowStockLimit: 5,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Runs whenever the user types inside any input box
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Runs when the user clicks "Add Product"
  const handleSubmit = async (e) => {
    e.preventDefault(); // Stops the browser from refreshing the whole page
    setError("");
    setLoading(true);

    try {
      await createProduct({
        ...formData,
        price: Number(formData.price),
        quantity: Number(formData.quantity || 0),
        lowStockLimit: Number(formData.lowStockLimit || 5),
      });

      // Reset the form boxes back to empty after saving
      setFormData({
        name: "",
        sku: "",
        category: "General",
        price: "",
        quantity: "",
        lowStockLimit: 5,
      });

      // Tell App.jsx to reload the product table from MongoDB
      onProductAdded();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add product.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="product-form" onSubmit={handleSubmit}>
      <h3>Add New Product</h3>

      {error && <p className="error-msg">{error}</p>}

      <div className="form-grid">
        <input
          type="text"
          name="name"
          placeholder="Product Name (e.g., Wireless Mouse)"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="sku"
          placeholder="Unique SKU (e.g., WM-101)"
          value={formData.sku}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="category"
          placeholder="Category (e.g., Electronics)"
          value={formData.category}
          onChange={handleChange}
        />

        <input
          type="number"
          name="price"
          placeholder="Price (₹)"
          min="0"
          step="0.01"
          value={formData.price}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="quantity"
          placeholder="Opening Stock Qty"
          min="0"
          value={formData.quantity}
          onChange={handleChange}
        />

        <input
          type="number"
          name="lowStockLimit"
          placeholder="Low Stock Alert Limit (default 5)"
          min="1"
          value={formData.lowStockLimit}
          onChange={handleChange}
        />
      </div>

      <button type="submit" className="btn-primary" disabled={loading}>
        {loading ? "Saving..." : "+ Add Product"}
      </button>
    </form>
  );
}

export default ProductForm;