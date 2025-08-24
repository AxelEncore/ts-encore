# Overview

This is a task management application similar to Trello and YouGile, built as a full-stack web application. The project implements a comprehensive project management system with kanban boards, user authentication, role-based access control, and team collaboration features. The application uses a modern tech stack with React/TypeScript frontend, Express.js backend, PostgreSQL database via Neon, and implements a glassmorphism dark theme design with purple and blue color schemes.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for build tooling
- **Styling**: Tailwind CSS with custom glassmorphism dark theme using purple/blue color palette
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent design system
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation schemas

## Backend Architecture
- **Runtime**: Node.js with Express.js web framework
- **Language**: TypeScript with ESM modules
- **Authentication**: Session-based authentication using express-session with bcrypt password hashing
- **Database ORM**: Drizzle ORM for type-safe database operations
- **API Design**: RESTful API endpoints with role-based access control middleware

## Database Design
- **Database**: PostgreSQL hosted on Neon serverless platform
- **Schema Management**: Drizzle Kit for migrations and schema evolution
- **Key Tables**:
  - Users with role-based permissions (admin, manager, user)
  - Projects with ownership and member management
  - Kanban boards within projects
  - Tasks with status tracking, priorities, and assignments
  - Comments system for task collaboration
  - Project membership with role assignments

## Authentication & Authorization
- **Session Management**: Secure HTTP-only cookies with configurable expiration
- **Role Hierarchy**: Three-tier system (admin → manager → user) with granular permissions
- **Admin User**: Pre-configured admin account (axelencore@mail.ru) with system-wide access
- **Access Control**: Route-level and component-level permission checks

## Application Structure
- **Monorepo Layout**: Shared schema and types between client/server in `/shared` directory
- **Component Organization**: Feature-based organization with reusable UI components
- **Page Structure**: 
  - Dashboard with project overview and statistics
  - Kanban boards for task management
  - Calendar view for deadline tracking
  - Team management for user administration
  - Admin panel for system administration
  - User settings and preferences

## Development Workflow
- **Build System**: Vite for frontend, esbuild for backend bundling
- **Development**: Hot module replacement with Vite dev server
- **Database**: Push-based schema deployment with Drizzle
- **Environment**: Replit-optimized with error overlays and debugging tools

# External Dependencies

## Core Runtime Dependencies
- **@neondatabase/serverless**: Neon PostgreSQL serverless driver for database connectivity
- **drizzle-orm**: Type-safe ORM for PostgreSQL operations and query building
- **express**: Web application framework for REST API server
- **bcrypt**: Password hashing library for secure authentication
- **express-session**: Session middleware for user authentication state
- **connect-pg-simple**: PostgreSQL session store for persistent sessions

## Frontend UI & Interaction
- **@radix-ui/***: Comprehensive set of headless UI primitives for accessible components
- **@tanstack/react-query**: Server state management with caching and synchronization
- **tailwindcss**: Utility-first CSS framework for rapid UI development
- **class-variance-authority**: Utility for creating variant-based component APIs
- **wouter**: Lightweight routing library for single-page application navigation

## Development & Build Tools
- **vite**: Next-generation frontend build tool with HMR support
- **typescript**: Static type checking for enhanced development experience
- **drizzle-kit**: CLI tools for database schema management and migrations
- **@replit/vite-plugin-runtime-error-modal**: Development error handling for Replit environment

## Validation & Forms
- **zod**: TypeScript-first schema validation library
- **@hookform/resolvers**: Integration layer between React Hook Form and validation libraries
- **drizzle-zod**: Automatic Zod schema generation from Drizzle schema definitions

## Utilities
- **date-fns**: Modern JavaScript date utility library for date manipulation
- **clsx**: Utility for constructing className strings conditionally
- **nanoid**: URL-safe unique string ID generator for database records