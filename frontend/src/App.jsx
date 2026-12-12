import { useEffect, useState } from "react";
import { fetchProducts, deleteProduct } from "./services/api";
import ProductForm from "./components/ProductForm";
import StockModal from "./components/StockModal";
import LogsModal from "./components/LogsModal";
import "./App.css";

function App() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // State for controlling popups (modals)
  const [stockModalData, setStockModalData] = useState({
    product: null,
    actionType: "IN",
  });
  const [logsProduct, setLogsProduct] = useState(null);

  // Load products from backend whenever search or lowStockOnly changes
  const loadProducts = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchProducts(search, lowStockOnly);
      setProducts(res.data);
    } catch (err) {
      setError("Could not connect to server. Make sure backend is running on port 5000.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [search, lowStockOnly]);

  // Delete a product after confirmation
  const handleDelete = async (product) => {
    const confirmDelete = window.confirm(
      `Delete "${product.name}" (${product.sku}) and all its stock logs?`
    );
    if (!confirmDelete) return;

    try {
      await deleteProduct(product._id);
      loadProducts();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete product.");
    }
  };

  // Summary numbers for the top cards
  const totalProducts = products.length;
  const totalUnits = products.reduce((sum, item) => sum + item.quantity, 0);
  const lowStockCount = products.filter(
    (item) => item.quantity <= item.lowStockLimit
  ).length;

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>📦 StockMate</h1>
        <p>Simple Real-Time Inventory & Stock Movement Tracker</p>
      </header>

      {/* Top Summary Cards */}
      <div className="stats-row">
        <div className="stat-card">
          <span className="stat-label">Total Products</span>
          <span className="stat-value">{totalProducts}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Stock Units</span>
          <span className="stat-value">{totalUnits}</span>
        </div>
        <div className="stat-card stat-warning">
          <span className="stat-label">Low Stock Alerts</span>
          <span className="stat-value">{lowStockCount}</span>
        </div>
      </div>

      {/* Add New Product Form */}
      <ProductForm onProductAdded={loadProducts} />

      {/* Search & Low Stock Filter Bar */}
      <div className="filter-bar">
        <input
          type="text"
          placeholder="🔍 Search by product name or SKU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={lowStockOnly}
            onChange={(e) => setLowStockOnly(e.target.checked)}
          />
          Show Low Stock Only
        </label>
      </div>

      {/* Product Inventory Table */}
      {error && <p className="error-msg">{error}</p>}

      {loading ? (
        <p>Loading inventory...</p>
      ) : products.length === 0 ? (
        <p className="empty-text">No products found. Add your first item above!</p>
      ) : (
        <div className="table-wrapper">
          <table className="product-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Price (₹)</th>
                <th>In Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((item) => {
                const isLow = item.quantity <= item.lowStockLimit;
                return (
                  <tr key={item._id} className={isLow ? "row-low-stock" : ""}>
                    <td>
                      <strong>{item.name}</strong>
                    </td>
                    <td>{item.sku}</td>
                    <td>{item.category}</td>
                    <td>₹{item.price}</td>
                    <td>
                      <strong>{item.quantity}</strong>
                    </td>
                    <td>
                      {item.quantity === 0 ? (
                        <span className="status-out">Out of Stock</span>
                      ) : isLow ? (
                        <span className="status-low">
                          Low Stock (≤ {item.lowStockLimit})
                        </span>
                      ) : (
                        <span className="status-ok">In Stock</span>
                      )}
                    </td>
                    <td className="action-buttons">
                      <button
                        className="btn-in"
                        onClick={() =>
                          setStockModalData({ product: item, actionType: "IN" })
                        }
                      >
                        + IN
                      </button>
                      <button
                        className="btn-out"
                        disabled={item.quantity === 0}
                        onClick={() =>
                          setStockModalData({ product: item, actionType: "OUT" })
                        }
                      >
                        - OUT
                      </button>
                      <button
                        className="btn-logs"
                        onClick={() => setLogsProduct(item)}
                      >
                        History
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => handleDelete(item)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Popup 1: Stock IN / OUT Modal */}
      <StockModal
        product={stockModalData.product}
        actionType={stockModalData.actionType}
        onClose={() => setStockModalData({ product: null, actionType: "IN" })}
        onStockUpdated={loadProducts}
      />

      {/* Popup 2: Stock History Logs Modal */}
      <LogsModal product={logsProduct} onClose={() => setLogsProduct(null)} />
    </div>
  );
}

export default App;