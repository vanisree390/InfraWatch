
import { useEffect, useState } from "react";
import api from "../services/api";
import "./ActivityLogs.css";

import {
  Activity,
  RefreshCw,
  Server,
  Bell,
  Gauge,
  User,
  Clock,
  AlertCircle,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

function ActivityLogs() {
  const [activities, setActivities] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchActivities = async (selectedPage = page) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/activity-logs?page=${selectedPage}&limit=10`
      );

      setActivities(response.data.activities || []);
      setTotal(response.data.total || 0);
      setTotalPages(response.data.totalPages || 1);
      setPage(selectedPage);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load activity logs"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities(1);
  }, []);

  const getIcon = (resourceType) => {
    switch (resourceType) {
      case "Server":
        return <Server size={20} />;
      case "Alert":
        return <Bell size={20} />;
      case "Metric":
        return <Gauge size={20} />;
      default:
        return <User size={20} />;
    }
  };

  return (
    <div className="activity-page">
      <div className="activity-header">
        <div>
          <h1>Activity Logs</h1>
          <p>Track all activities performed in InfraWatch.</p>
        </div>

        <button
          className="refresh-btn"
          onClick={() => fetchActivities(page)}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="activity-summary">
        <div className="activity-summary-card">
          <Activity size={24} />
          <div>
            <h3>{total}</h3>
            <p>Total Activities</p>
          </div>
        </div>
      </div>

      <div className="activity-list-card">
        <h2>Recent Activities</h2>

        {loading ? (
          <p className="activity-message">
            Loading activities...
          </p>
        ) : error ? (
          <p className="activity-error">
            <AlertCircle size={18} />
            {error}
          </p>
        ) : activities.length === 0 ? (
          <p className="activity-message">
            No activities found yet.
          </p>
        ) : (
          <>
            <div className="activity-list">
              {activities.map((activity) => (
                <div
                  className="activity-item"
                  key={activity._id}
                >
                  <div className="activity-icon">
                    {getIcon(activity.resourceType)}
                  </div>

                  <div className="activity-details">
                    <h3>
                      {activity.action.replaceAll("_", " ")}
                    </h3>

                    <p>{activity.description}</p>

                    <div className="activity-meta">
                      <span>
                        <User size={14} />
                        {activity.user?.name || "Unknown user"}
                      </span>

                      <span>
                        <Clock size={14} />
                        {new Date(
                          activity.createdAt
                        ).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <span className="activity-resource">
                    {activity.resourceType}
                  </span>
                </div>
              ))}
            </div>

            <div className="activity-pagination">
              <button
                onClick={() => fetchActivities(page - 1)}
                disabled={page <= 1 || loading}
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <span>
                Page {page} of {totalPages}
              </span>

              <button
                onClick={() => fetchActivities(page + 1)}
                disabled={page >= totalPages || loading}
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default ActivityLogs;
