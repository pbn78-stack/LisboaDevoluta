# Building Reporting Application

## Overview

This is a full-stack web application for mapping and reporting vacant buildings in Lisbon. The system allows users to submit building reports with photos and location data, while providing an admin interface for reviewing and managing submissions. The application features a React frontend with TypeScript, an Express.js backend, and uses PostgreSQL with Drizzle ORM for data persistence.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **UI Framework**: Tailwind CSS with shadcn/ui component library
- **State Management**: TanStack Query (React Query) for server state
- **Routing**: React Router DOM for client-side navigation
- **Internationalization**: Custom context-based solution supporting Portuguese and English

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ESM modules
- **Session Management**: Express sessions with custom admin authentication
- **API Design**: RESTful endpoints with JSON responses
- **File Handling**: Base64 image encoding for photo uploads (50MB limit)

### Database Architecture
- **Database**: PostgreSQL (configured for Neon serverless)
- **ORM**: Drizzle ORM with schema-first approach
- **Migration**: Drizzle Kit for schema migrations
- **Connection**: Serverless-compatible postgres.js client

## Key Components

### Database Schema
- **users**: Basic user authentication (currently unused in main flow)
- **buildings**: Core entity storing address, coordinates, photos, comments, and approval status
- **reports**: User reports against approved buildings
- **adminUsers**: Separate admin authentication system

### Authentication System
- Session-based admin authentication using express-session
- Separate admin user system with bcrypt password hashing
- Admin initialization endpoint for first-time setup
- Session persistence with custom cookie configuration

### Image Processing
- Client-side image compression and base64 encoding
- Canvas-based resizing for large images
- Memory-conscious processing for low-end devices
- Multi-photo upload support with preview

### Map Integration
- Google Maps integration for location selection and display
- Interactive marker placement and building visualization
- User geolocation support with fallback to Lisbon coordinates
- Custom map styling and controls

## Data Flow

### Building Submission Flow
1. User selects location on map or enters address
2. User uploads photos with client-side compression
3. User adds optional comments
4. Form validation and API submission
5. Building stored with "pending" status
6. Admin review required for approval

### Admin Review Flow
1. Admin authenticates via login form
2. Pending buildings displayed in review interface
3. Admin can approve, reject, or add metadata (residents, CO2 savings)
4. Status updates reflected in public map display

### Report Processing Flow
1. Users can report inappropriate approved buildings
2. Reports linked to specific buildings with reason
3. Admin interface for managing reports
4. Resolution tracking and status updates

## External Dependencies

### Core Libraries
- **React Ecosystem**: React, React DOM, React Router
- **UI Components**: Radix UI primitives, shadcn/ui components
- **Styling**: Tailwind CSS, class-variance-authority, clsx
- **Forms**: React Hook Form, Hookform resolvers
- **HTTP Client**: Native fetch with TanStack Query

### Development Tools
- **Build**: Vite, ESBuild for production builds
- **TypeScript**: Full type coverage with strict configuration
- **Linting**: TSC for type checking
- **Development**: TSX for TypeScript execution, Replit integration

### Database & Infrastructure
- **Database**: Neon PostgreSQL serverless
- **ORM**: Drizzle with postgres.js adapter
- **Session Store**: In-memory (production should use persistent store)
- **Deployment**: Replit with autoscale deployment target

## Deployment Strategy

### Development Environment
- Replit-hosted with hot reload
- Vite dev server with Express API proxy
- PostgreSQL module for database provisioning
- Environment variables for database connection

### Production Build
- Vite builds static assets to `dist/public`
- ESBuild bundles server code to `dist/index.js`
- Single Node.js process serves both API and static files
- Session secret should be externalized for production

### Environment Configuration
- `NODE_ENV` for development/production modes
- `DATABASE_URL` for PostgreSQL connection
- `SESSION_SECRET` for session security (defaults to dev key)
- Google Maps API key integration (client-side)

## Changelog
- January 30, 2025. Fixed critical first photo capture crashes and improved user experience
  - **Fixed first capture crashes**: Implemented emergency ultra-lightweight processing for first photo to prevent memory crashes
  - **Removed intrusive alerts**: Eliminated browser alert popups, now using proper SuccessModal component
  - **Enhanced memory management**: Added aggressive garbage collection and 3-second timeout for first capture
  - **Improved photo quality**: Increased compression quality from 40% to 75% and max size from 300px to 800px for better viewing
  - **Fixed rotation bug**: Modern browsers auto-handle EXIF orientation for camera photos via object URLs
  - **Preserved user flow**: Seamless navigation without page reloads or disruptive error messages
- January 24, 2025. Completed comprehensive batch image compression system with orientation preservation
  - Successfully compressed 338 buildings with 411 photos (91.4% size reduction: 705MB → 60MB)
  - Implemented orientation-safe compression preserving EXIF data to prevent sideways/upside-down images
  - Created 6 specialized scripts: compress, test, rollback, validate, and orientation-specific tools
  - Enhanced admin interface with draggable pin address editing and real-time location updates
  - Achieved 10-15x performance improvement for photo-heavy buildings with perfect image orientation
- June 30, 2025. Added privacy-compliant Google Analytics with consent banner system
  - Cookie consent banner with Portuguese/English support
  - User opt-out functionality with persistent preferences
  - Privacy-first analytics initialization (only tracks with explicit consent)
  - Event tracking for key user interactions on main pages
- June 24, 2025. Initial setup

## User Preferences

Preferred communication style: Simple, everyday language.