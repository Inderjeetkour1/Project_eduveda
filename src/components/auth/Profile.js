import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';

const Profile = () => {
  const { user, login } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const updatedUser = { ...user, ...form };
      login(updatedUser, localStorage.getItem('token'));
      setMessage('Profile updated successfully!');
      setEditing(false);
    } catch (error) {
      setMessage('Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>My Profile</h2>
      {message && <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>{message}</div>}
      
      {!editing ? (
        <div>
          <div className="form-group"><label>Name:</label><p>{user?.name}</p></div>
          <div className="form-group"><label>Email:</label><p>{user?.email}</p></div>
          <div className="form-group"><label>Role:</label><p style={{ textTransform: 'capitalize' }}>{user?.role}</p></div>
          <button onClick={() => setEditing(true)} className="btn">Edit Profile</button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label>Name</label>
            <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button type="submit" className="btn" disabled={loading}>
              {loading ? 'Updating...' : 'Update'}
            </button>
            <button type="button" onClick={() => setEditing(false)} className="btn btn-danger">Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
};

export default Profile;
