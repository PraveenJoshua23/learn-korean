# Project Overview

This is a Korean learning application built with Angular. It provides a platform for users to learn Korean vocabulary and grammar. The application has a user-facing side and an admin panel for managing content.

## Development Commands

### Frontend (Angular)

- **Start development server**: `ng serve` or `npm start` (serves on http://localhost:4200)
- **Build for production**: `ng build`
- **Run tests**: `ng test` (uses Karma + Jasmine)
- **Watch mode build**: `ng build --watch --configuration development`
- **Generate components**: `ng generate component component-name`

### Backend (FastAPI)

- **Start backend server**: `cd ../korean-learning-backend && python main.py` (serves on http://localhost:8000)
- **Start with uvicorn**: `cd ../korean-learning-backend && uvicorn main:app --host 0.0.0.0 --port 8000 --reload`
- **Import sample data**: `cd ../korean-learning-backend && python import_data.py --all`
- **Create admin user**: `cd ../korean-learning-backend && python make_admin.py <email>`
- **Migrate chat schema**: `cd ../korean-learning-backend && python migrate_chat_schema.py`
- **Migrate categories**: `cd ../korean-learning-backend && python migrate_categories.py` (creates categories table from vocabulary data)
- **API Documentation**: http://localhost:8000/docs (Swagger UI)

## Architecture Overview

This is a full-stack Korean language learning platform with an Angular 20 frontend and FastAPI backend.

### Full-Stack Architecture

**Frontend (Angular 20):**

- Modern Angular application with standalone components
- Signal-based state management
- TailwindCSS styling with Korean theme
- JWT authentication with HTTP interceptors

**Backend (FastAPI):**

- RESTful API with SQLAlchemy ORM
- JWT authentication and authorization
- AI chat integration (Gemini API)
- SQLite database (production-ready for PostgreSQL)
- Payment verification system

### Frontend Architecture

- **Standalone components** with lazy loading for all routes
- **Signal-based state management** using Angular signals (see AuthService)
- **Functional route guards** (`authGuard`, `guestGuard`, `adminGuard`)
- **HTTP interceptor** for authentication (`authInterceptor`)
- **Environment-based configuration** with API URL pointing to `http://localhost:8000/api`

### Backend Architecture

- **FastAPI** with automatic OpenAPI documentation
- **SQLAlchemy** ORM with optimized database models
- **JWT authentication** with bcrypt password hashing
- **CORS middleware** for cross-origin requests
- **Optimized chat schema** with conversations and messages tables

### Authentication & Authorization

- Three user roles: guest, authenticated user, admin
- JWT token-based authentication stored in localStorage
- Signal-based reactive user state in `AuthService`
- Route protection via functional guards

### Application Structure

- **Landing page** (`/`) - public access
- **Auth routes** (`/login`, `/register`) - guest-only access
- **User routes** (`/dashboard`, `/vocabulary`, `/grammar`, `/chat`, `/payment`) - authenticated access
- **Admin routes** (`/admin/*`) - admin-only access with content management features

### Key Services

**Frontend Services:**

- `AuthService`: Manages authentication state using signals
- `ApiService`: Base HTTP service for API communication
- `AdminService`: Handles admin-specific operations

**Backend Models:**

- `User`: Authentication, profile, and subscription management
- `Vocabulary`: Korean-English word pairs with categories (difficulty stored as numbers 1,2,3)
- `Grammar`: Grammar points with explanations and examples
- `Category`: Metadata for vocabulary/grammar categories (name, description, color, type)
- `Conversation`: Chat conversation sessions
- `Message`: Individual chat messages (user/assistant)
- `Progress`: User learning progress tracking
- `PaymentVerification`: Premium subscription payments

### Styling

- **TailwindCSS** with custom Korean theme colors and Noto Sans KR font
- Custom color palette includes Korean flag colors (`korean.red`, `korean.blue`)
- Responsive design patterns

### Test Credentials

For development testing:

- **Regular User**: `test@example.com` / `testpass123`
- **Admin User**: `admin@test.com` / `admin123` (created during development)

Note: Use `make_admin.py` to grant admin privileges to existing users.

### API Endpoints

**Authentication:**

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

**Learning Content:**

- `GET /api/vocabulary` - List vocabulary (paginated)
- `GET /api/vocabulary/{id}` - Get specific vocabulary item
- `GET /api/grammar` - List grammar points
- `GET /api/grammar/{id}` - Get specific grammar point

**Chat System:**

- `POST /api/chat` - Send message to AI tutor
- `GET /api/chat/history` - Get conversation history

**Progress Tracking:**

- `POST /api/progress` - Update learning progress
- `POST /api/study-session` - Log study time and streaks

**Payment System:**

- `POST /api/payment/submit` - Submit payment for verification
- `POST /api/admin/verify-payment/{id}` - Admin payment approval

**Admin Category Management:**

- `GET /api/admin/categories` - List all categories (requires admin auth)
- `POST /api/admin/categories` - Create new category
- `PUT /api/admin/categories/{id}` - Update category
- `DELETE /api/admin/categories/{id}?force=true` - Delete category (with optional force)
- `GET /api/admin/categories/{id}/usage` - Get category usage statistics
- `POST /api/admin/categories/{id}/reassign?target_category_id={target}` - Reassign content to another category
- `GET /api/admin/categories/orphaned` - Find orphaned content
- `POST /api/admin/categories/cleanup-orphaned` - Auto-create categories for orphaned content

**Admin Content Management:**

- `POST /api/admin/vocabulary` - Create vocabulary item
- `PUT /api/admin/vocabulary/{id}` - Update vocabulary item
- `DELETE /api/admin/vocabulary/{id}` - Delete vocabulary item
- `POST /api/admin/grammar` - Create grammar item
- `PUT /api/admin/grammar/{id}` - Update grammar item
- `DELETE /api/admin/grammar/{id}` - Delete grammar item

## Project Structure Notes

**Frontend Structure:**

- Components are organized by feature in `src/app/components/`
- Models define TypeScript interfaces for API data
- All routes use lazy loading with dynamic imports
- Interceptors handle cross-cutting concerns like authentication headers

**Backend Structure:**

- `main.py`: FastAPI application with all endpoints and models
- `migrate_chat_schema.py`: Chat schema migration script (already completed)
- `migrate_categories.py`: Category migration script (extracts categories from vocabulary/grammar data)
- `import_data.py`: Database import script for sample data
- `make_admin.py`: Script to create admin users
- `pdf_to_csv.py`: Extract vocabulary from PDF files
- `korean_learning.db`: SQLite database file

**Database Schema:**

- Optimized chat system with `conversations` and `messages` tables
- User progress tracking with streak calculation
- Payment verification workflow
- Comprehensive vocabulary and grammar content management
- **Categories table**: Metadata for organizing content (name, description, color, type, order)
- **Vocabulary/Grammar**: Reference categories by string name (case-insensitive matching)

## Development Instructions

### Frontend (Angular 20)

- Don't use ngModel, instead use model signals
- Don't use ngForm, instead use form signals
- Don't use ngSubmit, instead use form signals
- Don't use ngIf, instead use @if and @else
- Don't use ngFor, instead use @for
- Don't use ngClass, instead use class binding
- Don't use ngStyle, instead use style binding
- Don't use ngSwitch, instead use switch binding @switch
- Use @defer for lazy loading
- Use @loading for loading state
- Use @placeholder for placeholder state
- Use @error for error state
- Don't use @Input and @Output, instead use input() and output() signals

### Backend (FastAPI)

- All API endpoints require JWT authentication except `/api/auth/*`
- Use SQLAlchemy ORM for database operations
- Follow RESTful API conventions
- Include proper error handling and HTTP status codes
- Use Pydantic models for request/response validation
- The chat schema has been migrated to the new optimized structure

### Environment Variables (Backend)

Required environment variables:

- `JWT_SECRET`: Secure random string for JWT signing
- `GEMINI_API`: Google Gemini API key for AI chat
- `DATABASE_URL`: Database connection string (optional, defaults to SQLite)

### General

- Kill the servers running by you after you are done with all tasks
- Both frontend and backend should run simultaneously for full functionality
- Frontend: http://localhost:4200
- Backend: http://localhost:8000
- API Documentation: http://localhost:8000/docs

## Important Implementation Notes

### Difficulty Level Handling

- **Database Storage**: Vocabulary items store difficulty as numbers (1=beginner, 2=intermediate, 3=advanced)
- **Frontend Display**: Components automatically map numeric values to string labels for display
- **Category Filtering**: Vocabulary categories page properly handles user learning level preferences
- **Admin Management**: Vocabulary management component includes proper TypeScript type mapping

### Category Management System

- **Enhanced Deletion**: Smart deletion workflow prevents data loss
  - Detects categories with associated content
  - Offers reassignment to another category before deletion
  - Provides force deletion option for advanced users
- **Orphaned Content Detection**: Built-in tools to find and fix content with missing category records
- **Bulk Operations**: Auto-migration and cleanup utilities for maintaining data integrity

### Authentication & Authorization

- **Admin Routes**: All `/admin/*` routes require admin privileges
- **JWT Interceptor**: Automatically adds authentication headers to API requests
- **Role-based Access**: User learning level affects available content and features

### Data Migration & Setup

- **First-time Setup**: Run `migrate_categories.py` to populate categories table from existing vocabulary data
- **Content Import**: Use `import_data.py --all` to populate with sample Korean learning content
- **Admin Creation**: Use `make_admin.py <email>` to grant admin privileges to users

### Known Issues & Solutions

- **Category Filtering**: If vocabulary categories don't show proper difficulty levels, ensure user learning preference is set correctly
- **Admin Access**: If category management shows no data, verify admin authentication and that categories table is populated
- **Orphaned Content**: Use cleanup endpoints if content appears without proper category metadata
