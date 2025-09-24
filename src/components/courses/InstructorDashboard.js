import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { courseService } from '../../services/api';

const InstructorDashboard = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [lessons, setLessons] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [showLessonForm, setShowLessonForm] = useState(null);
  const [editingCourse, setEditingCourse] = useState(null);
  const [courseForm, setCourseForm] = useState({ title: '', description: '', contentURL: '' });
  const [lessonForm, setLessonForm] = useState({ title: '', content: '' });

  useEffect(() => {
    if (user?.role === 'instructor') fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const response = await courseService.getCoursesByInstructor(user.id);
      setCourses(response.data);
      
      for (const course of response.data) {
        const lessonsRes = await courseService.getCourseLessons(course.id);
        setLessons(prev => ({ ...prev, [course.id]: lessonsRes.data }));
      }
    } catch (error) {
      setMessage('Error loading data');
    } finally {
      setLoading(false);
    }
  };

  const handleCourseSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCourse) {
        await courseService.updateCourse(editingCourse.id, courseForm);
        setMessage('Course updated!');
      } else {
        await courseService.createCourse({ ...courseForm, instructorId: user.id });
        setMessage('Course created!');
      }
      setCourseForm({ title: '', description: '', contentURL: '' });
      setShowCourseForm(false);
      setEditingCourse(null);
      fetchData();
    } catch (error) {
      setMessage('Save failed');
    }
  };

  const handleLessonSubmit = async (e, courseId) => {
    e.preventDefault();
    try {
      await courseService.createLesson(courseId, lessonForm);
      setMessage('Lesson added!');
      setLessonForm({ title: '', content: '' });
      setShowLessonForm(null);
      fetchData();
    } catch (error) {
      setMessage('Failed to add lesson');
    }
  };

  const handleDelete = async (type, id) => {
    if (!window.confirm(`Delete this ${type}?`)) return;
    try {
      if (type === 'course') await courseService.deleteCourse(id);
      else await courseService.deleteLesson(id);
      setMessage(`${type} deleted!`);
      fetchData();
    } catch (error) {
      setMessage('Delete failed');
    }
  };

  const startEdit = (course) => {
    setCourseForm({ title: course.title, description: course.description, contentURL: course.contentURL || '' });
    setEditingCourse(course);
    setShowCourseForm(true);
  };

  if (user?.role !== 'instructor') return <div>Access denied</div>;
  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <h2>Instructor Dashboard</h2>
      {message && <div className={`message ${message.includes('!') ? 'success' : 'error'}`}>{message}</div>}

      <button onClick={() => setShowCourseForm(!showCourseForm)} className="btn btn-success" style={{marginBottom: '2rem'}}>
        {showCourseForm ? 'Cancel' : 'Create Course'}
      </button>

      {showCourseForm && (
        <div className="card">
          <h3>{editingCourse ? 'Edit' : 'Create'} Course</h3>
          <form onSubmit={handleCourseSubmit} className="form">
            <div className="form-group">
              <label>Title</label>
              <input type="text" value={courseForm.title} onChange={e => setCourseForm({...courseForm, title: e.target.value})} required />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={courseForm.description} onChange={e => setCourseForm({...courseForm, description: e.target.value})} required rows="4" />
            </div>
            <div className="form-group">
              <label>Content URL</label>
              <input type="url" value={courseForm.contentURL} onChange={e => setCourseForm({...courseForm, contentURL: e.target.value})} />
            </div>
            <button type="submit" className="btn">{editingCourse ? 'Update' : 'Create'}</button>
          </form>
        </div>
      )}

      <div className="grid">
        {courses.map(course => (
          <div key={course.id} className="card">
            <h3>{course.title}</h3>
            <p>{course.description}</p>
            
            <div style={{marginBottom: '1rem'}}>
              <button onClick={() => startEdit(course)} className="btn" style={{marginRight: '0.5rem'}}>Edit</button>
              <button onClick={() => handleDelete('course', course.id)} className="btn btn-danger">Delete</button>
            </div>

            <h4>Lessons</h4>
            {lessons[course.id]?.map(lesson => (
              <div key={lesson.id} style={{marginBottom: '0.5rem', padding: '0.5rem', backgroundColor: '#f8f9fa', borderRadius: '4px'}}>
                <strong>{lesson.title}</strong>
                <button onClick={() => handleDelete('lesson', lesson.id)} className="btn btn-danger" style={{marginLeft: '1rem', padding: '0.25rem 0.5rem', fontSize: '0.8rem'}}>Delete</button>
                <p style={{margin: '0.5rem 0 0 0', fontSize: '0.9rem'}}>{lesson.content}</p>
              </div>
            ))}

            <button onClick={() => setShowLessonForm(showLessonForm === course.id ? null : course.id)} className="btn btn-success" style={{marginTop: '0.5rem'}}>
              {showLessonForm === course.id ? 'Cancel' : 'Add Lesson'}
            </button>

            {showLessonForm === course.id && (
              <form onSubmit={(e) => handleLessonSubmit(e, course.id)} style={{marginTop: '1rem'}}>
                <div className="form-group">
                  <label>Title</label>
                  <input type="text" value={lessonForm.title} onChange={e => setLessonForm({...lessonForm, title: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label>Content</label>
                  <textarea value={lessonForm.content} onChange={e => setLessonForm({...lessonForm, content: e.target.value})} required rows="3" />
                </div>
                <button type="submit" className="btn">Add</button>
              </form>
            )}
          </div>
        ))}
      </div>

      {courses.length === 0 && <p>No courses yet. Create your first course!</p>}
    </div>
  );
};

export default InstructorDashboard;
