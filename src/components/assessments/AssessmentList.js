import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { assessmentService, courseService } from '../../services/api';

const AssessmentList = () => {
  const { user } = useAuth();
  const [assessments, setAssessments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [submissions, setSubmissions] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [assessmentForm, setAssessmentForm] = useState({ courseId: '', title: '', type: 'Quiz', maxScore: 100 });
  const [submissionForm, setSubmissionForm] = useState({});

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const coursesRes = user?.role === 'instructor' 
        ? await courseService.getCoursesByInstructor(user.id)
        : await courseService.getAllCourses();
      setCourses(coursesRes.data);

      const allAssessments = [];
      for (const course of coursesRes.data) {
        const assessmentRes = await assessmentService.getAssessmentsByCourse(course.id);
        allAssessments.push(...assessmentRes.data);
      }
      setAssessments(allAssessments);
    } catch (error) {
      setMessage('Error loading data');
    } finally {
      setLoading(false);
    }
  };

  const fetchSubmissions = async (assessmentId) => {
    try {
      const response = await assessmentService.getSubmissionsByAssessment(assessmentId);
      setSubmissions(prev => ({ ...prev, [assessmentId]: response.data }));
    } catch (error) {
      console.error('Error fetching submissions:', error);
    }
  };

  const handleCreateAssessment = async (e) => {
    e.preventDefault();
    try {
      await assessmentService.createAssessment(assessmentForm);
      setMessage('Assessment created!');
      setShowCreateForm(false);
      setAssessmentForm({ courseId: '', title: '', type: 'Quiz', maxScore: 100 });
      fetchData();
    } catch (error) {
      setMessage('Create failed');
    }
  };

  const handleSubmitAssessment = async (assessment) => {
    try {
      await assessmentService.submitAssessment({
        assessmentId: assessment.id,
        studentId: user.id,
        answers: submissionForm[assessment.id] || {},
        submittedAt: new Date().toISOString()
      });
      setMessage('Assessment submitted!');
      setSelectedAssessment(null);
      setSubmissionForm(prev => ({ ...prev, [assessment.id]: {} }));
    } catch (error) {
      setMessage('Submit failed');
    }
  };

  const handleGradeSubmission = async (submissionId, grade) => {
    try {
      await assessmentService.gradeSubmission(submissionId, grade);
      setMessage('Graded successfully!');
      if (selectedAssessment) fetchSubmissions(selectedAssessment.id);
    } catch (error) {
      setMessage('Grading failed');
    }
  };

  const getCourseTitle = (courseId) => courses.find(c => c.id === courseId)?.title || 'Unknown';

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <h2>{user?.role === 'instructor' ? 'Manage Assessments' : 'Available Assessments'}</h2>
      {message && <div className={`message ${message.includes('!') ? 'success' : 'error'}`}>{message}</div>}

      {user?.role === 'instructor' && (
        <button onClick={() => setShowCreateForm(!showCreateForm)} className="btn btn-success" style={{marginBottom: '2rem'}}>
          {showCreateForm ? 'Cancel' : 'Create Assessment'}
        </button>
      )}

      {showCreateForm && user?.role === 'instructor' && (
        <div className="card">
          <h3>Create Assessment</h3>
          <form onSubmit={handleCreateAssessment} className="form">
            <div className="form-group">
              <label>Course</label>
              <select value={assessmentForm.courseId} onChange={e => setAssessmentForm({...assessmentForm, courseId: parseInt(e.target.value)})} required>
                <option value="">Select course</option>
                {courses.map(course => <option key={course.id} value={course.id}>{course.title}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Title</label>
              <input type="text" value={assessmentForm.title} onChange={e => setAssessmentForm({...assessmentForm, title: e.target.value})} required />
            </div>
            <div className="form-group">
              <label>Type</label>
              <select value={assessmentForm.type} onChange={e => setAssessmentForm({...assessmentForm, type: e.target.value})}>
                <option value="Quiz">Quiz</option>
                <option value="Assignment">Assignment</option>
              </select>
            </div>
            <div className="form-group">
              <label>Max Score</label>
              <input type="number" value={assessmentForm.maxScore} onChange={e => setAssessmentForm({...assessmentForm, maxScore: parseInt(e.target.value)})} required />
            </div>
            <button type="submit" className="btn">Create</button>
          </form>
        </div>
      )}

      <div className="grid">
        {assessments.map(assessment => (
          <div key={assessment.id} className="card">
            <h3>{assessment.title}</h3>
            <p><strong>Course:</strong> {getCourseTitle(assessment.courseId)}</p>
            <p><strong>Type:</strong> {assessment.type}</p>
            <p><strong>Max Score:</strong> {assessment.maxScore}</p>
            
            {user?.role === 'student' && (
              <button onClick={() => setSelectedAssessment(assessment)} className="btn">Take Assessment</button>
            )}
            {user?.role === 'instructor' && (
              <button onClick={() => { setSelectedAssessment(assessment); fetchSubmissions(assessment.id); }} className="btn">View Submissions</button>
            )}
          </div>
        ))}
      </div>

      {/* Student Assessment Taking */}
      {selectedAssessment && user?.role === 'student' && (
        <div className="card" style={{ marginTop: '2rem' }}>
          <h3>Taking: {selectedAssessment.title}</h3>
          {selectedAssessment.questions?.map((question, index) => (
            <div key={index} style={{ marginBottom: '1rem' }}>
              <p><strong>Q{index + 1}:</strong> {question.question}</p>
              {question.type === 'multiple-choice' && question.options?.map((option, optionIndex) => (
                <label key={optionIndex} style={{ display: 'block', margin: '0.5rem 0' }}>
                  <input
                    type="radio"
                    name={`question-${index}`}
                    value={option}
                    onChange={(e) => setSubmissionForm(prev => ({
                      ...prev,
                      [selectedAssessment.id]: { ...prev[selectedAssessment.id], [index + 1]: e.target.value }
                    }))}
                    style={{ marginRight: '0.5rem' }}
                  />
                  {option}
                </label>
              ))}
            </div>
          ))}
          <div style={{ marginTop: '1rem' }}>
            <button onClick={() => handleSubmitAssessment(selectedAssessment)} className="btn btn-success" style={{ marginRight: '1rem' }}>Submit</button>
            <button onClick={() => setSelectedAssessment(null)} className="btn btn-danger">Cancel</button>
          </div>
        </div>
      )}

      {/* Instructor Submission Viewing */}
      {selectedAssessment && user?.role === 'instructor' && (
        <div className="card" style={{ marginTop: '2rem' }}>
          <h3>Submissions: {selectedAssessment.title}</h3>
          {submissions[selectedAssessment.id]?.length > 0 ? submissions[selectedAssessment.id].map(submission => (
            <div key={submission.id} style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
              <p><strong>Student:</strong> {submission.studentId}</p>
              <p><strong>Submitted:</strong> {new Date(submission.submittedAt).toLocaleString()}</p>
              <p><strong>Score:</strong> {submission.score || 'Not graded'}</p>
              <input
                type="number"
                placeholder="Grade"
                max={selectedAssessment.maxScore}
                min="0"
                onChange={(e) => e.target.value && handleGradeSubmission(submission.id, parseInt(e.target.value))}
                style={{ marginRight: '1rem', padding: '0.5rem' }}
              />
              <span>/ {selectedAssessment.maxScore}</span>
            </div>
          )) : <p>No submissions yet.</p>}
          <button onClick={() => setSelectedAssessment(null)} className="btn">Close</button>
        </div>
      )}

      {assessments.length === 0 && <p>No assessments available.</p>}
    </div>
  );
};

export default AssessmentList;
