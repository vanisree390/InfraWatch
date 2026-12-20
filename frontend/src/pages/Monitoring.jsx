
import { useEffect, useState } from "react";
import api from "../services/api";

function Monitoring() {
  const [servers, setServers] = useState([]);
  const [serverId, setServerId] = useState("");

  const [form, setForm] = useState({
    cpu: "45",
    memory: "62",
    disk: "70",
    uptime: "120"
  });

  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [metrics, setMetrics] = useState([]);

  useEffect(() => {
    loadServers();
  }, []);

  const loadServers = async () => {
    try {
      const response = await api.get("/servers");
      const list = response.data.servers || [];

      setServers(list);

      if (list.length > 0) {
        setServerId(list[0]._id);
      }
    } catch (error) {
      setIsError(true);
      setMessage("Unable to load servers.");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const saveMetrics = async (e) => {
    e.preventDefault();

    setMessage("");
    setIsError(false);

    if (!serverId) {
      setIsError(true);
      setMessage("Please select a server.");
      return;
    }

    const requiredFields = ["cpu", "memory", "disk", "uptime"];

    for (const field of requiredFields) {
      if (form[field].trim() === "") {
        setIsError(true);
        setMessage(`Please enter ${field}.`);
        return;
      }
    }

    const values = {
      cpu: Number(form.cpu),
      memory: Number(form.memory),
      disk: Number(form.disk),
      uptime: Number(form.uptime)
    };

    for (const field of ["cpu", "memory", "disk"]) {
      if (
        !Number.isFinite(values[field]) ||
        values[field] < 0 ||
        values[field] > 100
      ) {
        setIsError(true);
        setMessage(`${field.toUpperCase()} must be between 0 and 100.`);
        return;
      }
    }

    if (!Number.isFinite(values.uptime) || values.uptime < 0) {
      setIsError(true);
      setMessage("Uptime must be a valid non-negative number.");
      return;
    }

    try {
      const response = await api.post("/metrics", {
        serverId,
        ...values
      });

      setIsError(false);
      setMessage(response.data.message || "Monitoring metrics saved successfully.");

      await loadHistory();
    } catch (error) {
      setIsError(true);
      setMessage(
        error.response?.data?.message || "Unable to save metrics."
      );
    }
  };

  const loadHistory = async () => {
    if (!serverId) return;

    try {
      const response = await api.get(`/metrics/history/${serverId}`);
      setMetrics(response.data.metrics || []);
    } catch (error) {
      setIsError(true);
      setMessage("Unable to load metric history.");
    }
  };

  useEffect(() => {
    loadHistory();
  }, [serverId]);

  return (
    <div style={{ padding: "30px" }}>
      <h1>Server Monitoring</h1>
      <p>Enter simulated monitoring readings for your servers.</p>

      <form
        onSubmit={saveMetrics}
        style={{
          maxWidth: "500px",
          background: "white",
          padding: "25px",
          borderRadius: "10px"
        }}
      >
        <label>Select Server</label>
        <select
          value={serverId}
          onChange={(e) => setServerId(e.target.value)}
          required
          style={fieldStyle}
        >
          <option value="">Select a server</option>
          {servers.map((server) => (
            <option key={server._id} value={server._id}>
              {server.name}
            </option>
          ))}
        </select>

        <label>CPU Usage (%)</label>
        <input
          type="number"
          name="cpu"
          min="0"
          max="100"
          step="any"
          value={form.cpu}
          onChange={handleChange}
          style={fieldStyle}
          required
        />

        <label>Memory Usage (%)</label>
        <input
          type="number"
          name="memory"
          min="0"
          max="100"
          step="any"
          value={form.memory}
          onChange={handleChange}
          style={fieldStyle}
          required
        />

        <label>Disk Usage (%)</label>
        <input
          type="number"
          name="disk"
          min="0"
          max="100"
          step="any"
          value={form.disk}
          onChange={handleChange}
          style={fieldStyle}
          required
        />

        <label>Uptime (hours)</label>
        <input
          type="number"
          name="uptime"
          min="0"
          step="any"
          value={form.uptime}
          onChange={handleChange}
          style={fieldStyle}
          required
        />

        <button type="submit" style={buttonStyle}>
          Save Monitoring Data
        </button>
      </form>

      {message && (
        <p style={{ color: isError ? "red" : "green" }}>
          {message}
        </p>
      )}

      <h2>Monitoring History</h2>

      {metrics.length === 0 ? (
        <p>No monitoring records yet.</p>
      ) : (
        <table style={{ width: "100%", background: "white" }}>
          <thead>
            <tr>
              <th>CPU</th>
              <th>Memory</th>
              <th>Disk</th>
              <th>Uptime</th>
              <th>Recorded At</th>
            </tr>
          </thead>

          <tbody>
            {metrics.map((metric) => (
              <tr key={metric._id}>
                <td>{metric.cpu}%</td>
                <td>{metric.memory}%</td>
                <td>{metric.disk}%</td>
                <td>{metric.uptime} hrs</td>
                <td>
                  {new Date(metric.createdAt).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

const fieldStyle = {
  display: "block",
  width: "100%",
  padding: "10px",
  margin: "8px 0 15px",
  border: "1px solid #ccc",
  borderRadius: "5px",
  boxSizing: "border-box"
};

const buttonStyle = {
  padding: "12px 18px",
  background: "#2563eb",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer"
};

export default Monitoring;
