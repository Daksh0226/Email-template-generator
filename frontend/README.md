# Email Template Generation Frontend

A modern, responsive React + TypeScript frontend for the Email Template Generation system.

## Features

### 🔐 Authentication
- **Login/Register** with JWT-based authentication
- **Protected routes** with automatic redirect
- **Persistent login** state with local storage

### 📊 Dashboard
- **Project summaries** with statistics
- **Quick actions** for creating projects and templates
- **User profile** information and plan details
- **Recent projects** overview

### 📁 Project Management
- **Create projects** to organize templates
- **List all projects** with search functionality
- **Project details** with template overview
- **Delete projects** with confirmation

### 📧 Email Template Builder
- **Drag & drop** component builder
- **Visual editor** with real-time preview
- **Component library** (headers, text, buttons, images, dividers)
- **Style editor** with color picker and typography options
- **Responsive preview** (desktop, tablet, mobile)
- **HTML export** functionality

### 🎨 Modern UI/UX
- **TailwindCSS** for styling
- **Lucide React** icons
- **Responsive design** for all screen sizes
- **Loading states** and error handling
- **Toast notifications** for user feedback

## Tech Stack

- **React 18** with TypeScript
- **React Router** for navigation
- **Zustand** for state management
- **TailwindCSS** for styling
- **Axios** for API calls
- **React Beautiful DnD** for drag & drop
- **React Hot Toast** for notifications

## Getting Started

### Prerequisites
- Node.js (v16 or later)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.example .env
```

3. Update environment variables in `.env`:
```
REACT_APP_API_URL=http://localhost:3000/api
```

4. Start the development server:
```bash
npm start
```

The app will be available at `http://localhost:3000`

## Available Scripts

- `npm start` - Starts the development server
- `npm build` - Builds the app for production
- `npm test` - Runs the test suite
- `npm run eject` - Ejects from Create React App

## Project Structure

```
src/
├── components/
│   ├── auth/
│   │   └── ProtectedRoute.tsx
│   ├── common/
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx
│   │   └── LoadingSpinner.tsx
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   └── Layout.tsx
│   ├── template-builder/
│   │   ├── TemplateBuilder.tsx
│   │   ├── ComponentEditor.tsx
│   │   └── TemplatePreview.tsx
│   └── templates/
│       └── TemplateCard.tsx
├── pages/
│   ├── auth/
│   │   ├── Login.tsx
│   │   └── Register.tsx
│   ├── projects/
│   │   ├── ProjectsList.tsx
│   │   ├── CreateProject.tsx
│   │   └── ProjectDetail.tsx
│   ├── templates/
│   │   ├── TemplatesList.tsx
│   │   └── CreateTemplate.tsx
│   └── Dashboard.tsx
├── services/
│   └── api.ts
├── store/
│   └── useAppStore.ts
├── types/
│   └── index.ts
├── App.tsx
└── index.tsx
```

## Key Features

### Authentication Flow
- JWT token stored in localStorage
- Automatic token refresh on API calls
- Protected routes with redirect to login
- User state persistence

### Project Management
- Create, read, and delete projects
- Project-based template organization
- Search and filter functionality

### Template Builder
- Visual drag & drop interface
- Component-based email building
- Real-time preview
- Style customization
- Mobile-responsive design

### State Management
- Zustand for global state
- Persistent user authentication
- Optimistic updates
- Error handling

## API Integration

The frontend communicates with the Node.js backend through:
- `/api/auth/*` - Authentication endpoints
- `/api/projects/*` - Project management
- `/api/projects/:id/templates/*` - Template management

## Responsive Design

The application is fully responsive and works on:
- Desktop (1024px+)
- Tablet (768px - 1023px)
- Mobile (320px - 767px)

## Error Handling

- Global error boundaries
- API error interceptors
- User-friendly error messages
- Loading states for all async operations

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.