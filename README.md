# Eduveda E-Learning Platform

A comprehensive e-learning platform built with React frontend and mock server backend.

## Features

### User Management

- User registration and login
- Profile management
- Role-based access (Student/Instructor)

### Course Management

- Browse available courses
- Instructor dashboard for creating and managing courses
- Course lessons and content management

### Enrollment Management

- Student course enrollment
- Progress tracking
- Enrollment status management

### Assessment and Evaluation

- Create quizzes and assignments
- Submit assessments
- Grade submissions

### Notifications and Alerts

- User notifications
- Course announcements
- Real-time notification badges

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone the repository or extract the project files

2. Install dependencies:

```bash
npm install
```

3. Start the development servers:

```bash
npm run dev
```

This will start both the React development server (port 3000) and the mock JSON server (port 3001).

### Alternative: Start servers separately

Start the mock server:

```bash
npm run server
```

Start the React app:

```bash
npm start
```

## Usage

### Demo Accounts

- **Student Account**: john@example.com / password123
- **Instructor Account**: jane@example.com / password123

### Student Features

- Browse and enroll in courses
- Track learning progress
- Take assessments
- Receive notifications

### Instructor Features

- Create and manage courses
- Add lessons to courses
- Create assessments
- Grade student submissions
- View course enrollments

## Project Structure

```
src/
├── components/
│   ├── auth/              # Authentication components
│   ├── courses/           # Course management components
│   ├── enrollment/        # Enrollment management
│   ├── assessments/       # Assessment components
│   └── notifications/     # Notification components
├── contexts/              # React contexts
├── services/              # API service layer
└── App.js                 # Main application component

mock-server/
├── db.json               # Mock database
└── routes.json           # API route mappings
```

## API Endpoints

The mock server provides the following endpoints:

### Authentication

- POST `/api/v1/register` - User registration
- POST `/api/v1/auth/login` - User login
- POST `/api/v1/auth/logout` - User logout

### User Management

- GET `/api/v1/users/:id` - Get user profile
- PUT `/api/v1/users/:id` - Update user profile

### Course Management

- GET `/api/v1/courses` - Get all courses
- GET `/api/v1/courses?instructorId=:id` - Get courses by instructor
- GET `/api/v1/courses/:id` - Get specific course
- POST `/api/v1/courses` - Create new course
- PUT `/api/v1/courses/:id` - Update course
- DELETE `/api/v1/courses/:id` - Delete course

### Lesson Management

- GET `/api/v1/courses/:id/lessons` - Get course lessons
- POST `/api/v1/courses/:id/lessons` - Add lesson to course
- PUT `/api/v1/lessons/:id` - Update lesson
- DELETE `/api/v1/lessons/:id` - Delete lesson

### Enrollment Management

- POST `/api/v1/enrollments` - Enroll in course
- GET `/api/v1/enrollments?studentId=:id` - Get student enrollments
- DELETE `/api/v1/enrollments/:id` - Unenroll from course
- PUT `/api/v1/enrollments/:id/progress` - Update progress

### Assessment Management

- GET `/api/v1/assessments?courseId=:id` - Get course assessments
- POST `/api/v1/assessments` - Create assessment
- POST `/api/v1/submissions` - Submit assessment
- GET `/api/v1/submissions?assessmentId=:id` - Get assessment submissions
- PATCH `/api/v1/submissions/:id/grade` - Grade submission

### Notifications

- GET `/api/v1/notifications` - Get user notifications
- PATCH `/api/v1/notifications/:id` - Mark notification as read
- POST `/api/v1/notifications/mark-all-read` - Mark all as read
- GET `/api/v1/announcements?courseId=:id` - Get course announcements

## Technologies Used

- **Frontend**: React, React Router, Axios
- **Mock Backend**: JSON Server
- **Styling**: CSS3 with responsive design
- **State Management**: React Context API

## Development

The application is set up for easy development with:

- Hot reloading for React components
- Automatic mock server restart on data changes
- Responsive design for mobile and desktop
- Clean component architecture

## Note

This is a frontend-only implementation with a mock server. In a production environment, you would replace the mock server with a real backend API with proper authentication, data validation, and database integration.
