
import { useEffect, useState } from "react";
import api from "../services/api";
import { AlertTriangle, RefreshCw } from "lucide-react";

function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const response = await api.get("/alerts");
      setAlerts(response.data.alerts || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load alerts."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/alerts/${id}/status`, { status });
      fetchAlerts();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to update alert."
      );
    }
  };

  return (
    <div className="alerts-page">
      <div className="alerts-header">
        <div>
          <h1>Infrastructure Alerts</h1>
          <p>Monitor and manage infrastructure warnings.</p>
        </div>

        <button onClick={fetchAlerts}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="alert-summary">
        <div>
          <h3>{alerts.filter(a => a.status === "Active").length}</h3>
          <p>Active Alerts</p>
        </div>

        <div>
          <h3>{alerts.filter(a => a.status === "Acknowledged").length}</h3>
          <p>Acknowledged</p>
        </div>

        <div>
          <h3>{alerts.filter(a => a.status === "Resolved").length}</h3>
          <p>Resolved</p>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      {loading ? (
        <p>Loading alerts...</p>
      ) : alerts.length === 0 ? (
        <div className="empty-state">
          <AlertTriangle size={40} />
          <h3>No alerts found</h3>
          <p>Your infrastructure has no recorded alerts yet.</p>
          <p>For testing, save monitoring metrics with CPU, memory or disk at 90% or above.</p>
        </div>
      ) : (
        <div className="alerts-list">
          {alerts.map(alert => (
            <div className="alert-card" key={alert._id}>
              <div className="alert-card-header">
                <div>
                  <h3>{alert.metricType} Usage Alert</h3>
                  <p>
                    Server: {alert.server?.name || "Unknown"}
                  </p>
                </div>

                <span className={`severity ${alert.severity.toLowerCase()}`}>
                  {alert.severity}
                </span>
              </div>

              <p>{alert.message}</p>

              <p>
                Usage: <strong>{alert.value}%</strong>
                {" | "}
                Threshold: {alert.threshold}%
              </p>

              <p>
                Status: <strong>{alert.status}</strong>
              </p>

              <small>
                {new Date(alert.createdAt).toLocaleString()}
              </small>

              <div className="alert-actions">
                {alert.status === "Active" && (
                  <button
                    onClick={() =>
                      updateStatus(alert._id, "Acknowledged")
                    }
                  >
                    Acknowledge
                  </button>
                )}

                {alert.status !== "Resolved" && (
                  <button
                    onClick={() =>
                      updateStatus(alert._id, "Resolved")
                    }
                  >
                    Resolve
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Alerts;
