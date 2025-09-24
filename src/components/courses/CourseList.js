import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { courseService, enrollmentService } from '../../services/api';

const CourseList = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [coursesRes, enrollmentsRes] = await Promise.all([
        courseService.getAllCourses(),
        user?.role === 'student' ? enrollmentService.getEnrollmentsByStudent(user.id) : Promise.resolve({data: []})
      ]);
      setCourses(coursesRes.data);
      setEnrollments(enrollmentsRes.data);
    } catch (error) {
      setMessage('Error loading courses');
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (courseId) => {
    try {
      await enrollmentService.enroll({ studentId: user.id, courseId, progress: 0 });
      setMessage('Enrolled successfully!');
      fetchData();
    } catch (error) {
      setMessage('Enrollment failed');
    }
  };

  const isEnrolled = (courseId) => enrollments.some(e => e.courseId === courseId);

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <h2>Available Courses</h2>
      {message && <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>{message}</div>}
      
      <div className="grid">
        {courses.map(course => (
          <div key={course.id} className="card">
            <h3>{course.title}</h3>
            <p>{course.description}</p>
            <div style={{ marginTop: '1rem' }}>
              <Link to={`/courses/${course.id}`} className="btn" style={{ marginRight: '1rem' }}>View</Link>
              {user?.role === 'student' && !isEnrolled(course.id) && (
                <button onClick={() => handleEnroll(course.id)} className="btn btn-success">Enroll</button>
              )}
              {user?.role === 'student' && isEnrolled(course.id) && (
                <span style={{ color: '#27ae60', fontWeight: 'bold' }}>Enrolled</span>
              )}
            </div>
          </div>
        ))}
      </div>
      
      {courses.length === 0 && <p>No courses available.</p>}
    </div>
  );
};

export default CourseList;
