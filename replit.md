# Overview

This is a Korean cultural experience web application focused on K-dramas. The platform allows users to explore Korean culture through three main categories: recipes, expressions, and travel destinations, all connected to popular Korean dramas. The application features a search system where users can input drama titles and menu items to discover related cultural content, along with community bulletin boards for user-generated content and discussions.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with conditional rendering based on authentication state
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent design
- **Styling**: Tailwind CSS with custom Korean-themed color palette and CSS variables
- **State Management**: TanStack Query for server state and React Context for language preferences
- **Internationalization**: Custom translation system supporting Korean and English languages

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **API Design**: RESTful endpoints with structured error handling and request logging middleware
- **File Structure**: Monorepo structure with shared schema definitions between client and server

## Authentication System
- **Provider**: Replit's OpenID Connect (OIDC) authentication system
- **Session Management**: Express sessions with PostgreSQL session store using connect-pg-simple
- **Strategy**: Passport.js with OpenID Connect strategy for secure authentication flow
- **User Persistence**: Automatic user creation/update on successful authentication

## Data Storage
- **Primary Database**: PostgreSQL with Neon serverless driver for scalable cloud deployment
- **Schema Design**: 
  - Users table for authentication and profile data
  - Posts and comments tables for bulletin board functionality
  - Search history table for tracking user searches
  - Sessions table for authentication state persistence
- **Migrations**: Drizzle Kit for database schema management and migrations

## Content Management
- **Categories**: Three main content areas - recipes, expressions, and travel destinations
- **User-Generated Content**: Community bulletin boards with categorized posts and threaded comments
- **Search Functionality**: Drama and menu-based search system with history tracking

## Development Features
- **Hot Reload**: Vite development server with HMR for rapid development
- **Type Safety**: Full TypeScript coverage across client, server, and shared code
- **Error Handling**: Runtime error overlay for development and structured error responses
- **Code Organization**: Path aliases for clean imports and modular component structure

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Database Driver**: @neondatabase/serverless for WebSocket-based connections

## Authentication Services
- **Replit Authentication**: Integrated OIDC provider for user authentication
- **OpenID Client**: Standard OpenID Connect implementation for secure auth flows

## UI and Design
- **Radix UI**: Headless component primitives for accessibility and behavior
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Lucide React**: Icon library for consistent iconography
- **Google Fonts**: Inter font family for typography

## Development Tools
- **Vite**: Fast build tool with plugin ecosystem for development experience
- **TanStack Query**: Server state management with caching and synchronization
- **Wouter**: Lightweight routing library for client-side navigation
- **ESBuild**: JavaScript bundler for production builds

## Form and Validation
- **React Hook Form**: Form state management with validation
- **Zod**: Runtime type validation and schema definition
- **Hookform Resolvers**: Integration between React Hook Form and Zod validation

## Deployment Platform
- **Replit**: Cloud development and hosting platform with integrated services
- **Replit Plugins**: Development-specific tools including cartographer and error modals