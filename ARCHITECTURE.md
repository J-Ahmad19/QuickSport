# QuickSport Architecture Overview

This document provides a high-level overview of the QuickSport application architecture. The project is structured as a monorepo with separate client and server applications, built with TypeScript for type safety and reliability.

## System Architecture

```mermaid
graph TB
    subgraph Client["Client Layer (React + TypeScript)"]
        UI["UI Components"]
        Router["React Router"]
        State["State Management"]
        HTTP["Axios HTTP Client"]
    end

    subgraph Server["Server Layer (Node.js + Express)"]
        API["REST API Endpoints"]
        Auth["Authentication & JWT"]
        Business["Business Logic"]
        DB["Database Layer"]
    end

    subgraph External["External Services"]
        PostgreSQL["PostgreSQL Database"]
    end

    UI -->|Routes| Router
    Router -->|State| State
    State -->|HTTP Requests| HTTP
    HTTP -->|API Calls| API

    API -->|Validates & Routes| Auth
    Auth -->|Processes| Business
    Business -->|Query/Persist| DB
    DB -->|SQL| PostgreSQL

    style Client fill:#3b82f6,stroke:#1e40af,color:#fff
    style Server fill:#10b981,stroke:#047857,color:#fff
    style External fill:#f59e0b,stroke:#d97706,color:#fff
```

## Component Architecture

```mermaid
graph LR
    subgraph ClientComponents["Client (qc-client)"]
        React["React 19.2"]
        Vite["Vite 8.2<br/>Build Tool"]
        TailwindCSS["TailwindCSS 4.3<br/>Styling"]
        RouterDom["React Router 7.18<br/>Navigation"]
        Recharts["Recharts 3.10<br/>Charts"]
        Framer["Framer Motion 13.1<br/>Animations"]
        Gsap["GSAP 3.15<br/>Advanced Animations"]
    end

    subgraph ServerComponents["Server (qc-server)"]
        Express["Express 5.2<br/>Web Framework"]
        TypeScript["TypeScript 5.5<br/>Type Safety"]
        JWT["JWT<br/>Authentication"]
        Bcrypt["Bcrypt<br/>Password Hashing"]
        CORS["CORS<br/>Cross-Origin Support"]
        PG["PostgreSQL Driver<br/>Database Access"]
    end

    React --> Vite
    TailwindCSS --> React
    RouterDom --> React
    Recharts --> React
    Framer --> React
    Gsap --> React

    Express --> TypeScript
    JWT --> Express
    Bcrypt --> Express
    CORS --> Express
    PG --> Express

    style ClientComponents fill:#dbeafe,stroke:#0284c7,color:#000
    style ServerComponents fill:#dcfce7,stroke:#16a34a,color:#000
```

## Data Flow

```mermaid
sequenceDiagram
    participant User as User/Browser
    participant React as React App
    participant Axios as Axios Client
    participant Express as Express Server
    participant Auth as Auth Middleware
    participant DB as PostgreSQL

    User->>React: User Action
    React->>Axios: HTTP Request (with JWT)
    Axios->>Express: POST/GET/PUT/DELETE
    Express->>Auth: Validate JWT Token
    Auth-->>Express: Token Valid
    Express->>Express: Process Business Logic
    Express->>DB: Query/Persist Data
    DB-->>Express: Return Results
    Express-->>Axios: JSON Response
    Axios-->>React: Update State
    React-->>User: Render UI

    alt Invalid Token
        Auth-->>Express: Token Invalid
        Express-->>Axios: 401 Unauthorized
        Axios-->>React: Handle Auth Error
        React-->>User: Redirect to Login
    end
```

## Project Structure

```
QuickSport/
├── client/                 # React + TypeScript Frontend
│   ├── src/
│   │   ├── components/    # React Components
│   │   ├── pages/         # Page Components
│   │   ├── hooks/         # Custom Hooks
│   │   ├── services/      # API Services (Axios)
│   │   └── App.tsx        # Main App Component
│   ├── package.json       # Client Dependencies
│   ├── vite.config.ts     # Vite Configuration
│   └── tsconfig.json      # TypeScript Configuration
│
├── server/                # Node.js + Express Backend
│   ├── src/
│   │   ├── routes/        # API Routes
│   │   ├── middleware/    # Express Middleware (Auth, CORS)
│   │   ├── controllers/   # Business Logic
│   │   ├── models/        # Data Models
│   │   └── index.ts       # Server Entry Point
│   ├── package.json       # Server Dependencies
│   └── tsconfig.json      # TypeScript Configuration
│
└── package.json           # Root Monorepo Configuration
```

## Technology Stack

### Frontend (Client)
- **Framework**: React 19.2 with TypeScript
- **Build Tool**: Vite 8.2 (Hot Module Replacement enabled)
- **Styling**: TailwindCSS 4.3 with Vite Plugin
- **Routing**: React Router 7.18
- **HTTP Client**: Axios 1.19
- **Visualizations**: Recharts 3.10
- **Animations**: Framer Motion 13.1, GSAP 3.15
- **Icons**: Lucide React 1.31
- **Linting**: Oxlint 1.75

### Backend (Server)
- **Runtime**: Node.js with TypeScript 5.5
- **Framework**: Express.js 5.2
- **Authentication**: JWT (jsonwebtoken 9.0.3)
- **Security**: Bcrypt 6.0 for password hashing
- **Database Driver**: PostgreSQL 8.23
- **CORS Support**: cors 2.8.6
- **Environment**: dotenv 17.4.2
- **Development**: Nodemon 3.1.14, tsx 4.7

### Database
- **Type**: PostgreSQL Relational Database
- **Access**: Native PostgreSQL Node.js driver

## Key Features

### Authentication & Security
- JWT-based token authentication
- Bcrypt password hashing for secure credential storage
- CORS middleware for cross-origin requests
- Protected API endpoints with authentication middleware

### Frontend Features
- Responsive UI with TailwindCSS
- Smooth animations and transitions
- Real-time data visualization with Recharts
- Client-side routing with React Router
- Type-safe API calls with Axios

### Backend Features
- RESTful API design
- Middleware-based request processing
- PostgreSQL database integration
- Environment variable configuration
- Hot-reload development with Nodemon

## Development Workflow

```mermaid
graph LR
    A["npm run install:all<br/>Install Dependencies"] -->|Setup| B["npm run dev<br/>Start Dev Servers"]
    B -->|Concurrently| C["Client: Vite Dev Server<br/>Hot Module Replacement"]
    B -->|Concurrently| D["Server: Express + Nodemon<br/>Auto-reload on Changes"]
    C -->|Hot Reload| E["Browser Updates"]
    D -->|Auto Restart| F["Server Ready for Requests"]

    style A fill:#4f46e5,stroke:#4f46e5,color:#fff
    style B fill:#4f46e5,stroke:#4f46e5,color:#fff
    style C fill:#3b82f6,stroke:#3b82f6,color:#fff
    style D fill:#10b981,stroke:#10b981,color:#fff
    style E fill:#8b5cf6,stroke:#8b5cf6,color:#fff
    style F fill:#8b5cf6,stroke:#8b5cf6,color:#fff
```

## Scripts

### Root Monorepo
- `npm run install:all` - Install dependencies for both client and server
- `npm run dev` - Start both client and server in development mode concurrently

### Client
- `npm run dev` - Start Vite development server
- `npm run build` - Build for production with type checking
- `npm run lint` - Run Oxlint for code quality
- `npm run preview` - Preview production build

### Server
- `npm run dev` - Start development server with auto-reload
- `npm run build` - Compile TypeScript to JavaScript

## Development Best Practices

1. **Type Safety**: Utilize TypeScript strict mode in both client and server
2. **Linting**: Run Oxlint regularly to catch code quality issues
3. **API Documentation**: Use JSDoc comments for API endpoints
4. **Error Handling**: Implement consistent error handling in both client and server
5. **Environment Variables**: Store sensitive data in `.env` files (not in version control)
6. **Testing**: Consider adding unit tests for business logic
7. **Code Organization**: Keep components, services, and logic separated by concerns

## Future Enhancements

- Unit and integration tests
- API documentation (Swagger/OpenAPI)
- Database migrations framework
- GraphQL integration (optional)
- WebSocket support for real-time features
- Deployment CI/CD pipelines
