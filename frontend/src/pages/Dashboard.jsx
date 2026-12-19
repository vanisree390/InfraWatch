
import { useEffect, useState } from "react";
import api from "../services/api";

import {
  Server,
  Activity,
  AlertTriangle,
  Cpu,
  MemoryStick,
  HardDrive,
  RefreshCw,
  LogOut,
  ClipboardList
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar
} from "recharts";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [servers, setServers] = useState([]);
  const [metrics, setMetrics] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [statistics, setStatistics] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [dashboardResponse, serverResponse, metricResponse, alertResponse] =
        await Promise.all([
          api.get("/dashboard"),
          api.get("/servers"),
          api.get("/metrics/latest"),
          api.get("/alerts")
        ]);

      setStatistics(dashboardResponse.data.statistics || {});
      setServers(serverResponse.data.servers || []);
      setMetrics(metricResponse.data.metrics || []);
      setAlerts(alertResponse.data.alerts || []);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const totalServers =
    statistics.totalServers ?? servers.length;

  const onlineServers =
    statistics.onlineServers ??
    servers.filter(server => server.status === "Online").length;

  const offlineServers =
    statistics.offlineServers ??
    servers.filter(server => server.status === "Offline").length;

  const activeAlerts =
    statistics.activeAlerts ??
    alerts.filter(alert =>
      ["Active", "Acknowledged"].includes(alert.status)
    ).length;

  const average = (key) => {
    if (metrics.length === 0) return 0;

    const total = metrics.reduce(
      (sum, item) => sum + Number(item[key] || 0),
      0
    );

    return Math.round(total / metrics.length);
  };

  const cpuAverage =
    statistics.averageCPU ?? average("cpu");

  const memoryAverage =
    statistics.averageMemory ?? average("memory");

  const diskAverage =
    statistics.averageDisk ?? average("disk");

  const chartData = metrics.map(item => ({
    name: item.server?.name || "Server",
    CPU: item.cpu,
    Memory: item.memory,
    Disk: item.disk
  }));

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="dashboard-page">

      <div className="dashboard-header">
        <div>
          <h1>InfraWatch Dashboard</h1>
          <p>Cloud infrastructure monitoring and management</p>
        </div>

        <div className="dashboard-header-actions">
          <button onClick={fetchDashboardData}>
            <RefreshCw size={17} /> Refresh
          </button>

          <button onClick={() => navigate("/activity-logs")}>
            <ClipboardList size={17} /> Activity Logs
          </button>

          <button onClick={handleLogout}>
            <LogOut size={17} /> Logout
          </button>
        </div>
      </div>

      {error && (
        <p className="dashboard-error">{error}</p>
      )}

      <div className="dashboard-stats">

        <div className="stat-card">
          <Server size={25} />
          <h3>Total Servers</h3>
          <h2>{totalServers}</h2>
        </div>

        <div className="stat-card">
          <Activity size={25} />
          <h3>Online Servers</h3>
          <h2>{onlineServers}</h2>
        </div>

        <div className="stat-card">
          <AlertTriangle size={25} />
          <h3>Active Alerts</h3>
          <h2>{activeAlerts}</h2>
        </div>

        <div className="stat-card">
          <Server size={25} />
          <h3>Offline Servers</h3>
          <h2>{offlineServers}</h2>
        </div>

      </div>

      <h2 className="section-heading">
        Resource Utilization
      </h2>

      <div className="resource-grid">

        <div className="resource-card">
          <Cpu size={24} />
          <h3>Average CPU</h3>
          <h2>{Math.round(cpuAverage)}%</h2>
          <div className="progress-track">
            <div
              className="progress-fill cpu-fill"
              style={{ width: `${cpuAverage}%` }}
            />
          </div>
        </div>

        <div className="resource-card">
          <MemoryStick size={24} />
          <h3>Average Memory</h3>
          <h2>{Math.round(memoryAverage)}%</h2>
          <div className="progress-track">
            <div
              className="progress-fill memory-fill"
              style={{ width: `${memoryAverage}%` }}
            />
          </div>
        </div>

        <div className="resource-card">
          <HardDrive size={24} />
          <h3>Average Disk</h3>
          <h2>{Math.round(diskAverage)}%</h2>
          <div className="progress-track">
            <div
              className="progress-fill disk-fill"
              style={{ width: `${diskAverage}%` }}
            />
          </div>
        </div>

      </div>

      <h2 className="section-heading">
        Monitoring Analytics
      </h2>

      <div className="dashboard-charts">

        <div className="chart-card">
          <h3>Server Resource Usage</h3>

          {chartData.length === 0 ? (
            <p>No monitoring data available.</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="CPU" fill="#3b82f6" />
                <Bar dataKey="Memory" fill="#16a34a" />
                <Bar dataKey="Disk" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="chart-card">
          <h3>Latest Resource Comparison</h3>

          {chartData.length === 0 ? (
            <p>No monitoring data available.</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />

                <Line
                  type="monotone"
                  dataKey="CPU"
                  stroke="#3b82f6"
                  strokeWidth={3}
                />

                <Line
                  type="monotone"
                  dataKey="Memory"
                  stroke="#16a34a"
                  strokeWidth={3}
                />

                <Line
                  type="monotone"
                  dataKey="Disk"
                  stroke="#f59e0b"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

      </div>

      <h2 className="section-heading">
        Server Health Overview
      </h2>

      <div className="dashboard-table-wrapper">
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>Server Name</th>
              <th>Hostname</th>
              <th>Environment</th>
              <th>CPU</th>
              <th>Memory</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {servers.length === 0 ? (
              <tr>
                <td colSpan="6">No servers registered.</td>
              </tr>
            ) : (
              servers.map(server => (
                <tr key={server._id}>
                  <td>{server.name}</td>
                  <td>{server.hostname}</td>
                  <td>{server.environment}</td>
                  <td>{server.metrics?.cpu ?? 0}%</td>
                  <td>{server.metrics?.memory ?? 0}%</td>
                  <td>
                    <span
                      className={`dashboard-status ${server.status.toLowerCase()}`}
                    >
                      {server.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="dashboard-note">
        Monitoring readings are simulated test data, not live measurements
        from physical infrastructure.
      </p>

    </div>
  );
}

export default Dashboard;
