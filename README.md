# InfraWatch – Cloud Infrastructure Monitoring and Management System

## 1. Project Overview

InfraWatch is a MERN-stack web application developed to simplify cloud infrastructure monitoring and server management through a centralized dashboard.

The application allows authenticated users to manage servers, monitor CPU, memory and disk utilization, track infrastructure alerts, view activity logs, analyze resource usage and generate downloadable PDF reports.

It provides a centralized interface for understanding infrastructure health and identifying resource-related issues.

**Note:** The current version uses simulated monitoring data for demonstration and testing. It does not yet collect live telemetry from actual cloud servers.

## 2. Key Features

- **User Authentication:** User registration and login with JWT authentication and password hashing using bcrypt.
- **Server Management:** Create, view, update and delete server records.
- **Resource Monitoring:** Record CPU, memory, disk utilization and uptime.
- **Automatic Alerts:** Generate alerts when resource utilization reaches configured thresholds.
- **Alert Management:** Acknowledge and resolve alerts with user and timestamp tracking.
- **Dashboard:** Display server counts, server status, active alerts and resource utilization.
- **Offline Detection:** Identify servers with missing or outdated monitoring readings.
- **Activity Logs:** Maintain records of important user and server activities.
- **Analytics:** Visualize resource utilization through interactive charts.
- **PDF Reports:** Generate downloadable infrastructure monitoring reports.

## 3. Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Recharts
- Lucide React
- Axios
- Vite

### Backend
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JSON Web Token (JWT)
- Bcrypt
- PDFKit

### Development Tools
- Visual Studio Code
- Code0 AI IDE / Extension
- Git
- GitHub
- MongoDB Atlas
- Chrome Developer Tools

## 4. System Architecture

InfraWatch follows a client-server architecture.

```text
                  USER
                    |
                    v
             React Frontend
               (Port 5173)
                    |
              HTTP Requests
               Axios + JWT
                    |
                    v
             Express Backend
               (Port 5000)
                    |
          ---------------------
          |         |         |
          v         v         v
     Controllers Middleware Routes
          |
          v
       Mongoose ODM
          |
          v
      MongoDB Atlas
          |
          v
  Users, Servers, Metrics,
  Alerts and Activity Logs
```

### Application Workflow

1. Users register or log in to the application.
2. The backend authenticates users and issues JWT tokens.
3. The frontend attaches the token to protected API requests.
4. Users manage server records and submit monitoring readings.
5. The backend validates readings and processes alert conditions.
6. Dashboard analytics display server and resource information.
7. Users can review activity logs and generate PDF reports.

## 5. Project Structure

```text
InfraWatch/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.jsx
│   ├── index.html
│   └── package.json
│
├── screenshots/
│   ├── dashboard-top.png
│   ├── dashboard-bottom.png
│   ├── login.png
│   ├── register.png
│   ├── monitoring-top.png
│   ├── monitoring-bottom.png
│   ├── alerts.png
│   ├── activity-logs-top.png
│   ├── activity-logs-bottom.png
│   ├── analytics-top.png
│   ├── analytics-bottom.png
│   ├── code0-activity-1-prompt.png
│   ├── code0-activity-1-architecture.png
│   ├── code0-activity-1-review.png
│   └── code0-activity-1-usage.png
│
├── .gitignore
└── README.md
```

## 6. Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Git
- Visual Studio Code

### Step 1: Clone the Repository

```bash
git clone https://github.com/vanisree390/InfraWatch.git
cd InfraWatch
```

### Step 2: Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory and configure the environment variables required by the application.

Example configuration:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Add any other environment variables required by your backend configuration.

Start the backend:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### Step 3: Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

### Step 4: Access the Application

Open the frontend URL in your browser and register an account to start using InfraWatch.

## 7. Application Screenshots

### User Authentication

**Login Page**

![Login Page](screenshots/login.png)

**Registration Page**

![Registration Page](screenshots/register.png)

### Dashboard

**Dashboard Overview**

![Dashboard Overview](screenshots/dashboard-top.png)

**Dashboard Resource Utilization**

![Dashboard Resource Utilization](screenshots/dashboard-bottom.png)

### Server Monitoring

**Monitoring Form**

![Monitoring Form](screenshots/monitoring-top.png)

**Monitoring History**

![Monitoring History](screenshots/monitoring-bottom.png)

### Alerts Management

![Alerts Management](screenshots/alerts.png)

### Activity Logs

**Activity Logs Overview**

![Activity Logs Overview](screenshots/activity-logs-top.png)

**Activity Logs Details**

![Activity Logs Details](screenshots/activity-logs-bottom.png)

### Analytics and Reports

**Analytics Overview**

![Analytics Overview](screenshots/analytics-top.png)

**Analytics Details**

![Analytics Details](screenshots/analytics-bottom.png)

## 8. Testing and Validation

The application was manually tested through its user interface and API endpoints.

Testing activities included:

- User registration and login flow.
- JWT authentication for protected APIs.
- Rejection of requests without valid authentication.
- Server creation, updating and deletion.
- Monitoring metric submission and history.
- Validation of empty and out-of-range resource values.
- Automatic alert generation.
- Alert acknowledgement and resolution.
- Dashboard resource utilization updates.
- Server offline detection using monitoring timestamps.
- Activity log generation.
- PDF report generation.

## 9. Monitoring Information

The current implementation uses simulated monitoring readings to demonstrate infrastructure monitoring functionality.

Users can submit CPU, memory, disk and uptime values through the monitoring interface.

The backend validates the readings, stores them in MongoDB Atlas, updates server status and evaluates alert conditions.

Live monitoring agents and real cloud infrastructure integrations are planned as future enhancements.

## 10. AI-Assisted Development – Code0

Code0 AI IDE / Extension was used as a development assistance tool during the InfraWatch project. It supported architecture review, backend analysis, validation improvements and development problem-solving.

### Development Activity 1: Architecture and Code Review

- Used Code0 to review the InfraWatch application architecture and source code.
- Examined backend controllers, middleware, API routes and frontend implementation.
- Reviewed potential issues involving authentication, validation, server deletion, monitoring and alert handling.
- Independently inspected relevant source files and verified application behaviour.

**Evidence:**

![Code0 Review Prompt](screenshots/code0-activity-1-prompt.png)

![Code0 Architecture Analysis](screenshots/code0-activity-1-architecture.png)

![Code0 Code Review Findings](screenshots/code0-activity-1-review.png)

![Code0 Session Usage](screenshots/code0-activity-1-usage.png)

### Development Activity 2: Backend Reliability and Validation Review

- Used Code0 to review potential backend validation and reliability concerns.
- Examined suggestions involving server input validation, duplicate hostnames, inconsistent error responses and concurrent alert handling.
- Reviewed suggested test cases for invalid server inputs, metric thresholds, concurrent submissions and alert status transitions.
- Used the review findings to understand potential weaknesses and areas requiring further testing.

**Evidence:**

![Code0 Backend Review](screenshots/code21.png.png)

![Code0 Backend Testing Suggestions](screenshots/code22.png.png)

### Development Activity 3: Metric Input Validation Improvement

- Used Code0 to investigate a minimal metric-input validation improvement in `backend/controllers/metricController.js`.
- Reviewed the proposed implementation plan before making changes.
- Restricted accepted metric input types to numbers and numeric strings.
- Independently checked the implementation and JavaScript syntax.
- Committed the change as `5860a66` and merged the pull request into the main branch.

**Implementation:** [Validate metric input types](https://github.com/vanisree390/InfraWatch/commit/5860a66)

### AI Assistance and Independent Verification

Code0 was used as a development assistant for code review, identifying potential issues and planning improvements.

Suggestions were reviewed against the actual project code. Implementation changes were checked, and syntax validation was performed before merging the metric-input validation improvement.

AI assistance supported the development process, while implementation decisions and verification were part of the project development work.

## 11. Database

MongoDB Atlas is used as the cloud database.

The application stores:

- User accounts
- Server information
- Monitoring metrics
- Infrastructure alerts
- Activity logs

Mongoose is used for database schemas, models and database operations.

## 12. Future Enhancements

- Live server monitoring using monitoring agents.
- Email and notification integration for critical alerts.
- Integration with AWS, Azure and Google Cloud.
- Advanced analytics and historical resource trends.
- Role-based administrative capabilities.
- Automated monitoring and scheduled health checks.

## 13. GitHub Repository

**Project Repository:**

https://github.com/vanisree390/InfraWatch

## 14. Author

Developed as a Cloud Infrastructure Monitoring and Management System using the MERN stack.