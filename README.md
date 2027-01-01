# 🏭 SMOMS – Smart Manufacturing Operations Management System

### Intelligent Manufacturing | Machine Monitoring | Predictive Maintenance | Workflow Automation

SMOMS (Smart Manufacturing Operations Management System) is a centralized enterprise management platform designed to streamline manufacturing operations, monitor machine health, manage maintenance activities, and improve coordination between different departments.

The platform provides dedicated role-based dashboards for Operators, Maintenance Engineers, Production Managers, and Administrators, enabling efficient communication, real-time operational visibility, and structured maintenance workflows.

## 🌐 Live Deployment

**Frontend:** [SMOMS – Live Application](https://smoms-enterprise-management-system.vercel.app/)

**Backend:** [SMOMS Backend API](https://smoms-backend.onrender.com/api/health)

**GitHub Repository:** [View Source Code](https://github.com/minhajparveen-2008/smoms-enterprise-management-system)

## 🎯 Project Objectives

- Centralize manufacturing operations and maintenance activities.
- Monitor machine health and operational conditions.
- Simplify maintenance ticket creation, assignment, and tracking.
- Improve coordination between operators, engineers, and management.
- Provide role-based access to operational information.
- Maintain accountability through audit logs and notifications.
- Support predictive machine maintenance through machine-health analysis.

## 👥 Role-Based Dashboards

### 1. Operator Dashboard
- Access operational information.
- Monitor machine conditions.
- Raise maintenance tickets for machine-related issues.
- Track maintenance request status.
- Receive relevant notifications.

### 2. Maintenance Engineer Dashboard
- View and manage assigned maintenance tickets.
- Track maintenance activities.
- Update ticket progress and resolution status.
- Monitor machine-related issues.
- Manage maintenance workflows and SLA requirements.

### 3. Production Manager Dashboard
- Monitor manufacturing operations.
- Track machine health and maintenance activities.
- View operational and maintenance performance.
- Monitor pending and resolved tickets.
- Coordinate production and maintenance activities.

### 4. Admin Dashboard
- Manage system users and roles.
- Monitor overall system activity.
- Oversee maintenance tickets and workflows.
- Access audit logs and operational information.
- Manage system-wide activities and notifications.

## ⚙️ Core Features

- **Role-Based Access Control:** Dedicated access and dashboards for different manufacturing roles.
- **Machine Health Monitoring:** Monitor machine conditions and health information.
- **Maintenance Ticket Management:** Create, assign, track, and resolve maintenance requests.
- **Predictive Maintenance Integration:** Machine-health analysis and ML prediction API integration.
- **SLA Management:** Track maintenance service-level requirements.
- **Notification System:** Keep users informed about relevant operational updates.
- **Audit Logs:** Maintain records of important system activities.
- **Centralized Management:** Bring manufacturing and maintenance workflows together.

## 🛠️ Technology Stack

### Frontend
- React 18
- TypeScript
- Vite
- React Router DOM
- CSS

### Backend
- Node.js
- Express.js
- REST APIs

### Database
- MySQL

### Deployment
- Vercel – Frontend Hosting
- Render – Backend Hosting
- GitHub – Version Control

## 🏗️ Project Structure

```text
smoms-enterprise-management-system/
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── dashboards/
│   ├── services/
│   ├── assets/
│   └── ...
│
├── server/
│   ├── routes/
│   ├── controllers/
│   ├── models/
│   └── ...
│
├── public/
├── package.json
├── index.html
├── vite.config.ts
└── README.md
```

*The structure above illustrates the main project organization; individual folders may vary in the repository.*

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- MySQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/minhajparveen-2008/smoms-enterprise-management-system.git
```

### 2. Navigate to the Project

```bash
cd smoms-enterprise-management-system
```

### 3. Install Frontend Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Configure the backend database credentials and frontend API endpoint using the environment variables expected by the project.

Example frontend configuration:

```env
VITE_API_URL=https://smoms-backend.onrender.com
```

Do not commit database credentials or secret keys to GitHub.

### 5. Start the Frontend

```bash
npm run dev
```

### 6. Start the Backend

Open another terminal:

```bash
cd server
npm install
npm start
```

Use the backend's configured start script if it differs from `npm start`.

## 🔮 Future Enhancements

- Advanced predictive maintenance using machine learning.
- Live IoT-based machine monitoring.
- Advanced production analytics and reporting.
- Automated maintenance scheduling.
- Enhanced enterprise resource planning integration.
- Real-time operational alerts and insights.

## 💡 Project Impact

SMOMS aims to bridge the gap between manufacturing operations and maintenance management through a unified digital platform.

By combining role-based dashboards, machine-health monitoring, maintenance workflows, and predictive analysis, the system provides a foundation for smarter and more efficient manufacturing operations.

## 👩‍💻 Developed By

**Minhaj Parveen H.**

B.E. Computer Science and Engineering

GitHub: [@minhajparveen-2008](https://github.com/minhajparveen-2008)

---

⭐ If you find this project interesting, consider giving the repository a star!

**SMOMS – Making Manufacturing Operations Smarter, Connected, and More Efficient.**
