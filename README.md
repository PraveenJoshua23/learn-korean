# Korean Learning App — Nx Monorepo

An Nx monorepo containing the Korean Learning application frontend and backend.

## Structure

```
KoreanLearningApp/
├── apps/
│   ├── korean-frontend/   # Angular 20 application
│   └── korean-backend/    # FastAPI (Python) backend
├── dist/                  # Build output
├── nx.json                # Nx workspace configuration
├── package.json           # Root dependencies
└── tsconfig.base.json     # Shared TypeScript config
```

## Prerequisites

- **Node.js** >= 18
- **Python** >= 3.10
- **npm** >= 9

## Getting Started

```bash
# Install Node dependencies
npm install

# Install Python dependencies
pip install -r apps/korean-backend/requirements.txt
```

## Nx Commands

### Frontend (Angular)

```bash
# Serve the frontend (dev server on http://localhost:4200)
npx nx serve korean-frontend

# Build for production
npx nx build korean-frontend

# Run tests
npx nx test korean-frontend
```

### Backend (FastAPI)

```bash
# Serve the backend (uvicorn on http://localhost:8000)
npx nx serve korean-backend

# Install Python dependencies
npx nx install korean-backend
```

### Workspace-wide

```bash
# Build all projects
npx nx run-many --target=build

# View the project dependency graph
npx nx graph

# Run affected builds (only what changed)
npx nx affected --target=build
```
