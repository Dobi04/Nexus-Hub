# Project Template

Full-stack TypeScript template with:
- **Client**: React 19 + Vite + TailwindCSS v4 + React Router v7
- **Server**: Node.js + Express 5 + TypeScript
- **Database**: MySQL 8 with Master + 2 Slave replication via Docker
- **Auth**: JWT-based authentication with role-based access control

## Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | React, Vite, TailwindCSS, Axios         |
| Backend    | Node.js, Express, TypeScript            |
| Auth       | JWT (jsonwebtoken), bcryptjs            |
| Database   | MySQL 8, mysql2, Master-Slave replication |
| DevOps     | Docker, docker-compose                  |

## Project Structure

```
project/
├── client/                  # React frontend (Vite)
│   └── src/
│       ├── api_services/    # Axios API service classes (Interface + Implementation)
│       ├── components/      # Reusable UI components
│       ├── contexts/        # React contexts (AuthContext)
│       ├── helpers/         # Utility functions (localStorage wrapper)
│       ├── hooks/           # Custom React hooks
│       ├── models/          # Client-side DTOs / types
│       ├── pages/           # Page components (admin/, user/, auth/, not_found/)
│       └── types/           # TypeScript type definitions
│
├── server/                  # Express backend
│   └── src/
│       ├── Database/
│       │   ├── connection/  # DbManager — Master/Slave pool with health checks
│       │   └── repositories/ # Concrete repository implementations
│       ├── Domain/          # Domain layer (no framework dependencies)
│       │   ├── DTOs/        # Data Transfer Objects
│       │   ├── constants/   # App-wide constants
│       │   ├── enums/       # TypeScript enums
│       │   ├── models/      # Domain entity classes
│       │   ├── repositories/ # Repository interfaces (IXxxRepository)
│       │   ├── services/    # Service interfaces (IXxxService)
│       │   └── types/       # Shared types (JwtPayload, ValidationResult)
│       ├── Middlewares/     # Express middlewares (auth, authorization)
│       ├── Services/        # Service implementations
│       └── WebAPI/
│           ├── controllers/ # Express route controllers
│           └── validators/  # Input validation functions
│
└── docker/                  # MySQL replication setup
    ├── master/              # Master node config + init.sql
    ├── slave1/              # Slave 1 config
    ├── slave2/              # Slave 2 config
    └── setup-replication.sh # Replication bootstrap script
```

## Getting Started

### 1. Start the database

```bash
docker-compose up -d
```

### 2. Set up replication

```bash
docker cp docker/setup-replication.sh project_master:/setup.sh
docker exec project_master sh /setup.sh
```

### 3. Start the server

```bash
cd server
cp .env.example .env   # fill in your values
npm install
npm run dev
```

### 4. Start the client

```bash
cd client
npm install
npm run dev
```

## Security Notes

**JWT secret.** Set `JWT_SECRET` in `server/.env` to at least 32 characters, for example with
`openssl rand -base64 48`. The server does not start without it.

**First administrator.** Every new account is a regular user. Register, then promote that account on the master:

```sql
UPDATE users SET ROLE = 'ADMIN' WHERE USERNAME = 'your-username';
```

Administrators can promote other users in the application.

**Existing databases.** Run `docker/migrations/001-add-user-active-flag.sql` once on the master before starting this version.
Without it, every signed-in request returns 503.

**Who can do what**

| Action | Allowed |
|---|---|
| View a team, its projects and tasks | Team members and administrators |
| Create, change and delete tasks; assign users, comment, change tags and watchers | Team members |
| Change or delete a team or project, create a project, manage members | Team owner |
| Leave a team | The member |

### Tests

```bash
cd server
npm test
```

## Customisation Checklist

- [x] Rename `project_db` → your database name (docker-compose.yml, setup-replication.sh, .env.example)
- [x] Replace `Entity` / `entities` with your domain model name throughout
- [x] Update `UserRole` enum if you need different roles
- [x] Update nav items in `Layout.tsx` to match your routes
- [x] Add your domain-specific routes in `App.tsx`
- [x] Update table schema in `setup-replication.sh`
- [x] Replace `AppName` in `Layout.tsx` with your app name
