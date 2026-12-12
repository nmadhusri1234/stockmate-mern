import { useEffect, useState } from "react";
import { fetchProductLogs } from "../services/api";

function LogsModal({ product, onClose }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // Only fetch logs if a product is selected
    if (!product) return;

    const loadLogs = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetchProductLogs(product._id);
        setLogs(res.data);
      } catch (err) {
        setError("Failed to load stock history.");
      } finally {
        setLoading(false);
      }
    };

    loadLogs();
  }, [product]);

  if (!product) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal-box modal-wide">
        <h3>Stock History: {product.name}</h3>
        <p className="modal-subtitle">
          SKU: <strong>{product.sku}</strong> | Current Stock:{" "}
          <strong>{product.quantity}</strong>
        </p>

        {loading && <p>Loading history...</p>}
        {error && <p className="error-msg">{error}</p>}

        {!loading && !error && logs.length === 0 && (
          <p className="empty-text">No stock movements recorded yet.</p>
        )}

        {!loading && logs.length > 0 && (
          <table className="logs-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Quantity</th>
                <th>Note</th>
                <th>Date & Time</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log._id}>
                  <td>
                    <span
                      className={
                        log.type === "IN" ? "badge-in" : "badge-out"
                      }
                    >
                      {log.type}
                    </span>
                  </td>
                  <td>
                    {log.type === "IN" ? `+${log.amount}` : `-${log.amount}`}
                  </td>
                  <td>{log.note || "-"}</td>
                  <td>{new Date(log.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default LogsModal;