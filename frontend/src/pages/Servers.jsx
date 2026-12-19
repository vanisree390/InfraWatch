
import { useEffect, useState } from "react";
import api from "../services/api";
import { Plus, RefreshCw, Trash2, Pencil, Server } from "lucide-react";

function Servers() {
  const [servers, setServers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    name: "",
    hostname: "",
    ipAddress: "",
    environment: "Development",
    region: "",
    operatingSystem: "Linux"
  };

  const [form, setForm] = useState(initialForm);

  const fetchServers = async () => {
    try {
      setLoading(true);
      const response = await api.get("/servers");
      setServers(response.data.servers || []);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load servers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServers();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await api.put(`/servers/${editingId}`, form);
      } else {
        await api.post("/servers", form);
      }

      setForm(initialForm);
      setEditingId(null);
      setShowForm(false);
      fetchServers();
    } catch (err) {
      alert(err.response?.data?.message || "Could not save server.");
    }
  };

  const handleEdit = (server) => {
    setForm({
      name: server.name,
      hostname: server.hostname,
      ipAddress: server.ipAddress,
      environment: server.environment,
      region: server.region,
      operatingSystem: server.operatingSystem
    });
    setEditingId(server._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this server?")) {
      return;
    }

    try {
      await api.delete(`/servers/${id}`);
      fetchServers();
    } catch (err) {
      alert(err.response?.data?.message || "Could not delete server.");
    }
  };

  return (
    <div className="servers-page">
      <div className="servers-header">
        <div>
          <h1>Server Management</h1>
          <p>Monitor and manage your infrastructure servers.</p>
        </div>

        <button onClick={() => {
          setForm(initialForm);
          setEditingId(null);
          setShowForm(!showForm);
        }}>
          <Plus size={18} /> Add Server
        </button>
      </div>

      {showForm && (
        <form className="server-form" onSubmit={handleSubmit}>
          <h2>{editingId ? "Edit Server" : "Register New Server"}</h2>

          <div className="server-form-grid">
            <input name="name" placeholder="Server Name" value={form.name} onChange={handleChange} required />
            <input name="hostname" placeholder="Hostname" value={form.hostname} onChange={handleChange} required />
            <input name="ipAddress" placeholder="IP Address" value={form.ipAddress} onChange={handleChange} required />
            <select name="environment" value={form.environment} onChange={handleChange}>
              <option>Development</option>
              <option>Testing</option>
              <option>Staging</option>
              <option>Production</option>
            </select>
            <input name="region" placeholder="Region (e.g. India)" value={form.region} onChange={handleChange} required />
            <select name="operatingSystem" value={form.operatingSystem} onChange={handleChange}>
              <option>Linux</option>
              <option>Windows</option>
              <option>Ubuntu</option>
              <option>macOS</option>
            </select>
          </div>

          <button type="submit">{editingId ? "Update Server" : "Save Server"}</button>
          <button type="button" onClick={() => {
            setShowForm(false);
            setEditingId(null);
            setForm(initialForm);
          }}>
            Cancel
          </button>
        </form>
      )}

      {error && <p className="error-message">{error}</p>}

      {loading ? (
        <p>Loading servers...</p>
      ) : servers.length === 0 ? (
        <div className="empty-state">
          <Server size={42} />
          <h3>No servers registered</h3>
          <p>Add your first server to start managing infrastructure.</p>
        </div>
      ) : (
        <div className="servers-table-wrapper">
          <table className="servers-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Hostname</th>
                <th>IP Address</th>
                <th>Environment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {servers.map((server) => (
                <tr key={server._id}>
                  <td>{server.name}</td>
                  <td>{server.hostname}</td>
                  <td>{server.ipAddress}</td>
                  <td>{server.environment}</td>
                  <td>
                    <span className={`status ${server.status.toLowerCase()}`}>
                      {server.status}
                    </span>
                  </td>
                  <td>
                    <button onClick={() => handleEdit(server)} title="Edit">
                      <Pencil size={16} />
                    </button>
                    <button onClick={() => handleDelete(server._id)} title="Delete">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <button className="refresh-button" onClick={fetchServers}>
        <RefreshCw size={16} /> Refresh Servers
      </button>
    </div>
  );
}

export default Servers;
