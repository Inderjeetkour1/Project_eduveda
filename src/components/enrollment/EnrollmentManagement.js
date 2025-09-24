import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { enrollmentService, courseService } from '../../services/api';

const EnrollmentManagement = () => {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user?.role === 'student') fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const response = await enrollmentService.getEnrollmentsByStudent(user.id);
      setEnrollments(response.data);
      
      const courseData = {};
      for (const enrollment of response.data) {
        const courseRes = await courseService.getCourse(enrollment.courseId);
        courseData[enrollment.courseId] = courseRes.data;
      }
      setCourses(courseData);
    } catch (error) {
      setMessage('Error loading enrollments');
    } finally {
      setLoading(false);
    }
  };

  const handleUnenroll = async (enrollmentId) => {
    if (!window.confirm('Unenroll from this course?')) return;
    try {
      await enrollmentService.unenroll(enrollmentId);
      setMessage('Unenrolled successfully!');
      fetchData();
    } catch (error) {
      setMessage('Unenroll failed');
    }
  };

  const handleUpdateProgress = async (enrollmentId, progress) => {
    try {
      await enrollmentService.updateProgress(enrollmentId, progress);
      setMessage('Progress updated!');
      fetchData();
    } catch (error) {
      setMessage('Update failed');
    }
  };

  if (user?.role !== 'student') return <div>Access denied</div>;
  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <h2>My Enrollments</h2>
      {message && <div className={`message ${message.includes('successfully') || message.includes('updated') ? 'success' : 'error'}`}>{message}</div>}

      {enrollments.length > 0 ? (
        <div className="grid">
          {enrollments.map(enrollment => {
            const course = courses[enrollment.courseId];
            return (
              <div key={enrollment.id} className="card">
                <h3>{course?.title || 'Loading...'}</h3>
                <p>{course?.description}</p>
                
                <div style={{ margin: '1rem 0' }}>
                  <label>Progress: {enrollment.progress}%</label>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${enrollment.progress}%` }}></div>
                  </div>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={enrollment.progress}
                    onChange={(e) => handleUpdateProgress(enrollment.id, parseInt(e.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>

                <button onClick={() => handleUnenroll(enrollment.id)} className="btn btn-danger">
                  Unenroll
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card">
          <p>Not enrolled in any courses yet. <a href="/courses">Browse courses</a> to get started.</p>
        </div>
      )}
    </div>
  );
};

export default EnrollmentManagement;
