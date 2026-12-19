
import { useEffect, useState } from "react";
import {
  Activity,
  Server,
  Bell,
  CheckCircle,
  Cpu,
  HardDrive,
  RefreshCw,
  AlertCircle,
  Download
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";

import api from "../services/api";
import "./Analytics.css";

function Analytics() {
  const [analytics, setAnalytics] = useState(null);
  const [metrics, setMetrics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/analytics");

      setAnalytics(response.data.analytics);
      setMetrics(response.data.recentMetrics || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load analytics"
      );
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = async () => {
    try {
      setDownloading(true);
      setError("");

      const response = await api.get("/reports/pdf", {
        responseType: "blob"
      });

      const pdfBlob = new Blob(
        [response.data],
        { type: "application/pdf" }
      );

      const downloadUrl = window.URL.createObjectURL(pdfBlob);

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = "InfraWatch-Report.pdf";

      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      setError("Unable to download PDF report. Please try again.");
      console.error("PDF download error:", err);
    } finally {
      setDownloading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const chartData = [...metrics]
    .reverse()
    .map((item, index) => ({
      reading: index + 1,
      server: item.server?.name || "Unknown",
      CPU: Number(item.cpu || 0),
      Memory: Number(item.memory || 0),
      Disk: Number(item.disk || 0)
    }));

  if (loading) {
    return (
      <div className="analytics-page">
        <p className="analytics-message">Loading analytics...</p>
      </div>
    );
  }

  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <div>
          <h1>Analytics & Reports</h1>
          <p>Analyze infrastructure performance and activity.</p>
        </div>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button
            className="analytics-refresh"
            onClick={fetchAnalytics}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            className="analytics-refresh"
            onClick={downloadPDF}
            disabled={downloading}
          >
            <Download size={17} />
            {downloading ? "Generating..." : "Download PDF"}
          </button>
        </div>
      </div>

      {error ? (
        <div className="analytics-error">
          <AlertCircle size={20} />
          {error}
        </div>
      ) : (
        <>
          <div className="analytics-cards">
            <div className="analytics-card">
              <Server />
              <div>
                <h3>{analytics?.totalServers ?? 0}</h3>
                <p>Total Servers</p>
              </div>
            </div>

            <div className="analytics-card">
              <Activity />
              <div>
                <h3>{analytics?.totalMetrics ?? 0}</h3>
                <p>Total Readings</p>
              </div>
            </div>

            <div className="analytics-card">
              <Bell />
              <div>
                <h3>{analytics?.totalAlerts ?? 0}</h3>
                <p>Total Alerts</p>
              </div>
            </div>

            <div className="analytics-card">
              <CheckCircle />
              <div>
                <h3>{analytics?.resolvedAlerts ?? 0}</h3>
                <p>Resolved Alerts</p>
              </div>
            </div>
          </div>

          <h2 className="analytics-section-title">
            Resource Utilization
          </h2>

          <div className="resource-cards">
            <div className="resource-card">
              <Cpu size={25} />
              <p>Average CPU</p>
              <h2>{analytics?.averageCPU ?? 0}%</h2>
            </div>

            <div className="resource-card">
              <Activity size={25} />
              <p>Average Memory</p>
              <h2>{analytics?.averageMemory ?? 0}%</h2>
            </div>

            <div className="resource-card">
              <HardDrive size={25} />
              <p>Average Disk</p>
              <h2>{analytics?.averageDisk ?? 0}%</h2>
            </div>
          </div>

          <div className="analytics-chart-card">
            <h2>Server Resource Usage</h2>

            {chartData.length === 0 ? (
              <p className="analytics-message">
                No monitoring readings available yet.
              </p>
            ) : (
              <div className="analytics-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="reading" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="CPU" stroke="#2563eb" strokeWidth={2} />
                    <Line type="monotone" dataKey="Memory" stroke="#16a34a" strokeWidth={2} />
                    <Line type="monotone" dataKey="Disk" stroke="#f59e0b" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="analytics-chart-card">
            <h2>Recent Monitoring Readings</h2>

            {metrics.length === 0 ? (
              <p className="analytics-message">
                No readings found.
              </p>
            ) : (
              <div className="analytics-table-wrapper">
                <table className="analytics-table">
                  <thead>
                    <tr>
                      <th>Server</th>
                      <th>CPU</th>
                      <th>Memory</th>
                      <th>Disk</th>
                      <th>Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {metrics.map((item) => (
                      <tr key={item._id}>
                        <td>{item.server?.name || "Unknown"}</td>
                        <td>{item.cpu}%</td>
                        <td>{item.memory}%</td>
                        <td>{item.disk}%</td>
                        <td>
                          {new Date(item.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Analytics;
