# Billing Management System

## Overview

A modern full-stack billing management system built with React and Express.js. The application provides comprehensive invoice management capabilities including customer management, product catalog, invoice generation with PDF export, and real-time dashboard analytics. The system features a clean, professional interface using shadcn/ui components and supports complete CRUD operations for all business entities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **UI Framework**: shadcn/ui components built on Radix UI primitives for accessibility and consistency
- **Styling**: Tailwind CSS with custom design tokens and CSS variables for theming
- **Routing**: Wouter for lightweight client-side routing with protected route authentication
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for RESTful API endpoints
- **Language**: TypeScript with ES modules for modern JavaScript features
- **Storage**: In-memory storage implementation with interface-based design for easy database migration
- **Session Management**: Express sessions with connect-pg-simple for PostgreSQL session store
- **API Design**: RESTful endpoints with consistent error handling and logging middleware

### Authentication & Authorization
- **Strategy**: Simple username/password authentication with localStorage persistence
- **Session Storage**: Express sessions with PostgreSQL backing store
- **Route Protection**: Client-side route guards with automatic redirect to login
- **User Management**: Role-based access control ready for future expansion

### Database Design
- **ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **Schema**: Structured tables for users, customers, products, and invoices with proper relationships
- **Migrations**: Drizzle-kit for database schema migrations and version control
- **Data Validation**: Zod schemas shared between client and server for consistent validation

### Key Features
- **Dashboard Analytics**: Real-time statistics showing sales, customer counts, and business metrics
- **Customer Management**: Complete CRUD operations with contact information and GST number support
- **Product Catalog**: SKU-based inventory management with pricing, tax, and stock tracking
- **Invoice System**: Multi-item invoice creation with automatic calculations, discount support, and status tracking
- **PDF Export**: Client-side PDF generation using jsPDF for professional invoice documents
- **Responsive Design**: Mobile-first design with sidebar navigation and adaptive layouts

### Development Tools
- **Code Quality**: TypeScript strict mode with comprehensive type checking
- **Development Server**: Vite dev server with HMR and Express middleware integration
- **Path Aliases**: Configured path mapping for clean imports (@/components, @shared/*)
- **Error Handling**: Runtime error overlays and structured error responses

## External Dependencies

### Core Frontend Libraries
- **React Ecosystem**: React 18, React DOM, React Hook Form for modern React development
- **UI Components**: Radix UI primitives (@radix-ui/*) for accessible, unstyled components
- **Styling**: Tailwind CSS, class-variance-authority, clsx for utility-first styling
- **State Management**: TanStack Query for server state, React Query DevTools for debugging
- **Routing**: Wouter for lightweight client-side routing
- **Icons**: Lucide React for consistent iconography

### Backend Dependencies
- **Server Framework**: Express.js for HTTP server and middleware
- **Database**: Drizzle ORM, @neondatabase/serverless for PostgreSQL connectivity
- **Session Management**: connect-pg-simple for PostgreSQL session storage
- **Validation**: Zod for runtime type validation and schema definitions
- **Development**: tsx for TypeScript execution, esbuild for production builds

### Build & Development Tools
- **Build System**: Vite with React plugin for fast development and production builds
- **TypeScript**: Full TypeScript support with strict configuration
- **Code Formatting**: Prettier configuration for consistent code style
- **Database Tools**: Drizzle-kit for migrations and schema management

### Utility Libraries
- **Date Handling**: date-fns for date manipulation and formatting
- **PDF Generation**: jsPDF for client-side PDF creation
- **Carousel**: embla-carousel-react for image/content carousels
- **Command Palette**: cmdk for command menu functionality
- **Unique IDs**: nanoid for generating unique identifiers