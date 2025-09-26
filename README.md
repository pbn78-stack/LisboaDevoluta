
# Lisboa Devoluta

A web application for tracking abandoned buildings in Lisbon.

## Environment Setup

1. Copy `.env.example` to `.env`
2. Fill in your database credentials and other environment variables
3. Install dependencies: `npm install`
4. Run database migrations: `npm run db:push`
5. Start the application: `npm run dev`

## Production Deployment

This application is designed to run on Replit with autoscale deployment.

### Environment Variables Required:
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Secure random string for session encryption
- `NODE_ENV`: Set to 'production'

### Scripts:
- `npm run dev`: Development server
- `npm run build`: Build for production
- `npm run start`: Start production server
- `npm run db:push`: Apply database schema

## Features

- Interactive map of abandoned buildings
- User submission system with photo upload
- Admin approval workflow
- Data analytics dashboard
- Multi-language support (Portuguese/English)
