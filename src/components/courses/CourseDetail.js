import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { courseService, notificationService } from '../../services/api';

const CourseDetail = () => {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [courseRes, lessonsRes, announcementsRes] = await Promise.all([
        courseService.getCourse(id),
        courseService.getCourseLessons(id),
        notificationService.getAnnouncements(id)
      ]);
      setCourse(courseRes.data);
      setLessons(lessonsRes.data);
      setAnnouncements(announcementsRes.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!course) return <div>Course not found</div>;

  return (
    <div>
      <div className="card">
        <h2>{course.title}</h2>
        <p>{course.description}</p>
        {course.contentURL && <p><strong>URL:</strong> <a href={course.contentURL} target="_blank" rel="noopener noreferrer">{course.contentURL}</a></p>}
      </div>

      {announcements.length > 0 && (
        <div className="card">
          <h3>Announcements</h3>
          {announcements.map(a => (
            <div key={a.id} style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
              <h4>{a.title}</h4>
              <p>{a.message}</p>
              <small>{new Date(a.createdAt).toLocaleDateString()}</small>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <h3>Lessons</h3>
        {lessons.length > 0 ? lessons.map(lesson => (
          <div key={lesson.id} style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
            <h4>{lesson.title}</h4>
            <p>{lesson.content}</p>
          </div>
        )) : <p>No lessons available yet.</p>}
      </div>
    </div>
  );
};

export default CourseDetail;
