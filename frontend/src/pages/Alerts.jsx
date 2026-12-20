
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
      await fetchAlerts();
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

        <button onClick={fetchAlerts} disabled={loading}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="alert-summary">
        <div>
          <h3>{alerts.filter(a => a.status === "Active").length}</h3>
          <p>Active Alerts</p>
        </div>

        <div>
          <h3>
            {alerts.filter(a => a.status === "Acknowledged").length}
          </h3>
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
        </div>
      ) : (
        <div className="alerts-list">
          {alerts.map(alert => (
            <div className="alert-card" key={alert._id}>
              <div className="alert-card-header">
                <div>
                  <h3>{alert.metricType} Usage Alert</h3>

                  <p>
                    Server:{" "}
                    {alert.server?.name ||
                      `Deleted or unavailable server (${alert.server?._id || "reference missing"})`}
                  </p>

                  {alert.server?.hostname && (
                    <p>Hostname: {alert.server.hostname}</p>
                  )}
                </div>

                <span
                  className={`severity ${(alert.severity || "warning").toLowerCase()}`}
                >
                  {alert.severity || "Warning"}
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

              {alert.acknowledgedBy && (
                <p>
                  Acknowledged by: {alert.acknowledgedBy.name}
                </p>
              )}

              {alert.acknowledgedAt && (
                <p>
                  Acknowledged at:{" "}
                  {new Date(alert.acknowledgedAt).toLocaleString()}
                </p>
              )}

              {alert.resolvedBy && (
                <p>
                  Resolved by: {alert.resolvedBy.name}
                </p>
              )}

              {alert.resolvedAt && (
                <p>
                  Resolved at:{" "}
                  {new Date(alert.resolvedAt).toLocaleString()}
                </p>
              )}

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
