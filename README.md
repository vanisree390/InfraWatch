# InfraWatch – Cloud Infrastructure Monitoring and Management

## Project Overview

InfraWatch is a MERN-stack web application designed to monitor and manage cloud infrastructure through a centralized dashboard.

It helps users manage servers, monitor resource utilization, track alerts, maintain activity logs and generate PDF reports.

## Technologies Used

**Frontend**
- React.js
- JavaScript
- HTML and CSS
- Recharts
- Lucide React
- Axios

**Backend**
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JWT Authentication
- Bcrypt
- PDFKit

## Features

1. User Registration and Login
2. JWT-based Authentication
3. Server Management (Create, Read, Update and Delete)
4. CPU, Memory and Disk Monitoring
5. Automatic Alert Generation
6. Alert Status Management
7. Interactive Dashboard
8. Activity Logs
9. Analytics and Resource Utilization Charts
10. PDF Report Generation

## Project Structure

```text
InfraWatch/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── server.js
│   └── app.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.jsx
│   └── package.json
│
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd InfraWatch
```

### 2. Backend Setup

```bash
cd backend
npm install
npm run dev
```

Configure the backend `.env` file with your MongoDB connection string, JWT secret, port and frontend URL.

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

### 4. Open Application

Frontend: http://localhost:5173

Backend: http://localhost:5000

## Monitoring Information

The current application uses simulated monitoring metrics for demonstration purposes. It does not yet collect live telemetry from actual cloud servers.

## Report Generation

Users can download PDF reports containing server summaries, resource utilization, alert information and recent monitoring readings.

## Database

MongoDB Atlas is used to store user accounts, server information, monitoring metrics, alerts and activity logs.

## Future Enhancements

- Live server monitoring through monitoring agents.
- Email notifications for critical alerts.
- Advanced infrastructure analytics.
- Cloud platform integration.

## Author

Developed as a MERN Stack Cloud Infrastructure Monitoring and Management project.