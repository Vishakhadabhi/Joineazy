# Joineazy – Student, Group & Assignment Management System

Joineazy is a full-stack web application that helps students collaborate in groups, access professor assignments, and confirm assignment submissions. Professors and administrators can manage assignments and monitor group progress.

## Features

### Student
- Register and log in securely using JWT authentication.
- Create groups and invite registered students by email.
- View group members.
- View assignments and due dates.
- Access assignment submission links through OneDrive.
- Confirm assignment submissions.
- Track group assignment progress.

### Admin / Professor
- Create and manage assignments.
- Assign work to all students or selected groups.
- Monitor group-wise submission confirmations.
- View assignment progress and analytics.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Tailwind CSS, Vite |
| Backend | Node.js, Express.js |
| Database | PostgreSQL (Neon) |
| Authentication | JWT, bcryptjs |
| Icons | Lucide React |
| Containerization | Docker, Docker Compose |

## Project Structure

```text
Joineazy/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── .env.example
│   └── server.js
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       └── services/
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js
- npm
- PostgreSQL database (Neon recommended)
- Docker Desktop (for containerized backend)

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Joineazy
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` and configure:

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secure_secret
```

Run the backend:

```bash
npm run dev
```

### 3. Configure the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register student |
| POST | /api/auth/login | Login |
| GET | /api/groups | Get user's groups |
| POST | /api/groups | Create group |
| POST | /api/groups/:groupId/members | Add group member |
| GET | /api/assignments | View assignments |
| POST | /api/assignments | Create assignment (Admin) |
| POST | /api/assignments/:assignmentId/confirm | Confirm submission |
| DELETE | /api/assignments/:assignmentId | Delete assignment (Admin) |
| GET | /api/health | Check backend and database connection |

All protected endpoints require a JWT Bearer
