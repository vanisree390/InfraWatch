
import PDFDocument from "pdfkit";
import Server from "../models/Server.js";
import Metric from "../models/Metric.js";
import Alert from "../models/Alert.js";

export const generatePDFReport = async (req, res) => {
  try {
    const [servers, metrics, alerts] = await Promise.all([
      Server.find().lean(),
      Metric.find()
        .populate("server", "name hostname")
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
      Alert.find().populate("server", "name").lean()
    ]);

    const onlineServers = servers.filter(
      server => server.status === "Online"
    ).length;

    const activeAlerts = alerts.filter(
      alert => ["Active", "Acknowledged"].includes(alert.status)
    ).length;

    const average = field => {
      if (!metrics.length) return 0;

      const total = metrics.reduce(
        (sum, metric) => sum + Number(metric[field] || 0),
        0
      );

      return (total / metrics.length).toFixed(2);
    };

    const doc = new PDFDocument({ margin: 50 });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="InfraWatch-Report.pdf"'
    );

    doc.pipe(res);

    doc.fontSize(24).text("InfraWatch Report", {
      align: "center"
    });

    doc.moveDown();
    doc.fontSize(10).text(
      `Generated: ${new Date().toLocaleString()}`
    );

    doc.moveDown(2);
    doc.fontSize(16).text("Server Summary");
    doc.moveDown(0.5);

    doc.fontSize(11);
    doc.text(`Total Servers: ${servers.length}`);
    doc.text(`Online Servers: ${onlineServers}`);
    doc.text(`Offline Servers: ${servers.length - onlineServers}`);

    doc.moveDown();
    doc.fontSize(16).text("Resource Utilization");
    doc.moveDown(0.5);

    doc.fontSize(11);
    doc.text(`Average CPU: ${average("cpu")}%`);
    doc.text(`Average Memory: ${average("memory")}%`);
    doc.text(`Average Disk: ${average("disk")}%`);

    doc.moveDown();
    doc.fontSize(16).text("Alert Summary");
    doc.moveDown(0.5);

    doc.fontSize(11);
    doc.text(`Total Alerts: ${alerts.length}`);
    doc.text(`Active Alerts: ${activeAlerts}`);
    doc.text(
      `Resolved Alerts: ${
        alerts.filter(alert => alert.status === "Resolved").length
      }`
    );

    doc.moveDown();
    doc.fontSize(16).text("Recent Monitoring Readings");
    doc.moveDown(0.5);

    doc.fontSize(9);

    metrics.forEach((metric, index) => {
      if (doc.y > 700) {
        doc.addPage();
      }

      doc.text(
        `${index + 1}. ${
          metric.server?.name || "Unknown Server"
        } | CPU: ${metric.cpu}% | Memory: ${metric.memory}% | Disk: ${metric.disk}%`
      );

      doc.moveDown(0.3);
    });

    doc.end();
  } catch (error) {
    console.error("PDF report error:", error);

    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: "Unable to generate PDF report"
      });
    }
  }
};
