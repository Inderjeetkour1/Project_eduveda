import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3001/api/v1',
  headers: { 'Content-Type': 'application/json' }
});

// Auto-add token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Generic CRUD helpers
const get = (url) => api.get(url);
const post = (url, data) => api.post(url, data);
const put = (url, data) => api.put(url, data);
const patch = (url, data) => api.patch(url, data);
const del = (url) => api.delete(url);

export const authService = {
  register: (data) => post('/users', data),
  login: (data) => post('/auth/login', data),
  logout: () => post('/auth/logout')
};

export const userService = {
  getUser: (id) => get(`/users/${id}`),
  updateUser: (id, data) => put(`/users/${id}`, data)
};

export const courseService = {
  getAllCourses: () => get('/courses'),
  getCoursesByInstructor: (id) => get(`/courses?instructorId=${id}`),
  getCourse: (id) => get(`/courses/${id}`),
  createCourse: (data) => post('/courses', data),
  updateCourse: (id, data) => put(`/courses/${id}`, data),
  deleteCourse: (id) => del(`/courses/${id}`),
  getCourseLessons: (id) => get(`/lessons?courseId=${id}`),
  createLesson: (courseId, data) => post('/lessons', {...data, courseId}),
  updateLesson: (id, data) => put(`/lessons/${id}`, data),
  deleteLesson: (id) => del(`/lessons/${id}`)
};

export const enrollmentService = {
  enroll: (data) => post('/enrollments', data),
  getEnrollmentsByStudent: (id) => get(`/enrollments?studentId=${id}`),
  unenroll: (id) => del(`/enrollments/${id}`),
  updateProgress: (id, progress) => patch(`/enrollments/${id}`, {progress})
};

export const assessmentService = {
  getAssessmentsByCourse: (id) => get(`/assessments?courseId=${id}`),
  createAssessment: (data) => post('/assessments', data),
  submitAssessment: (data) => post('/submissions', data),
  getSubmissionsByAssessment: (id) => get(`/submissions?assessmentId=${id}`),
  gradeSubmission: (id, score) => patch(`/submissions/${id}`, {score})
};

export const notificationService = {
  getNotifications: () => get('/notifications'),
  markAsRead: (id) => patch(`/notifications/${id}`, {isRead: true}),
  markAllAsRead: () => post('/notifications/mark-all-read'),
  getAnnouncements: (id) => get(`/announcements?courseId=${id}`)
};

export default api;
