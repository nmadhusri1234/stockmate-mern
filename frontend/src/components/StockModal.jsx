import { useState } from "react";
import { updateProductStock } from "../services/api";

function StockModal({ product, actionType, onClose, onStockUpdated }) {
  const [amount, setAmount] = useState(1);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // If no product is selected, don't show anything
  if (!product) return null;

  const isStockIn = actionType === "IN";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await updateProductStock(product._id, {
        type: actionType, // "IN" or "OUT"
        amount: Number(amount),
        note,
      });

      onStockUpdated(); // Refresh product list in App.jsx
      onClose(); // Close this popup window
    } catch (err) {
      // Shows backend message like "Insufficient stock! Only 4 units available."
      setError(err.response?.data?.message || "Failed to update stock.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-box">
        <h3>
          {isStockIn ? "➕ Add Stock (IN)" : "➖ Remove / Sell Stock (OUT)"}
        </h3>
        <p className="modal-subtitle">
          <strong>{product.name}</strong> (SKU: {product.sku}) — Current Stock:{" "}
          <strong>{product.quantity}</strong>
        </p>

        {error && <p className="error-msg">{error}</p>}

        <form onSubmit={handleSubmit}>
          <label>Quantity to {isStockIn ? "Add" : "Remove"}:</label>
          <input
            type="number"
            min="1"
            max={!isStockIn ? product.quantity : undefined}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />

          <label>Reason / Note (Optional):</label>
          <input
            type="text"
            placeholder={
              isStockIn
                ? "e.g., New shipment from supplier"
                : "e.g., Sold to walk-in customer"
            }
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className={isStockIn ? "btn-success" : "btn-danger"}
              disabled={loading}
            >
              {loading
                ? "Updating..."
                : isStockIn
                ? "Confirm Stock IN"
                : "Confirm Stock OUT"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default StockModal;