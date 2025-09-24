import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { notificationService } from '../../services/api';

const Notifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await notificationService.getNotifications();
      const userNotifications = response.data.filter(n => n.userId === user.id);
      setNotifications(userNotifications);
    } catch (error) {
      setMessage('Error loading notifications');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setMessage('Marked as read');
      fetchNotifications();
    } catch (error) {
      setMessage('Error marking as read');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setMessage('All marked as read');
      fetchNotifications();
    } catch (error) {
      setMessage('Error marking all as read');
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>
          Notifications 
          {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
        </h2>
        {unreadCount > 0 && (
          <button onClick={handleMarkAllAsRead} className="btn">Mark All Read</button>
        )}
      </div>

      {message && <div className={`message ${message.includes('marked') ? 'success' : 'error'}`}>{message}</div>}

      {notifications.length > 0 ? (
        <div>
          {notifications.map(notification => (
            <div key={notification.id} className="card" style={{ 
              backgroundColor: notification.isRead ? '#f8f9fa' : '#fff3cd',
              border: notification.isRead ? '1px solid #e9ecef' : '1px solid #ffeaa7'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: notification.isRead ? 'normal' : 'bold' }}>
                    {notification.message}
                  </p>
                  <small style={{ color: '#666' }}>
                    {new Date(notification.createdAt).toLocaleString()}
                  </small>
                </div>
                {!notification.isRead && (
                  <button onClick={() => handleMarkAsRead(notification.id)} className="btn" style={{ marginLeft: '1rem', padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}>
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card"><p>No notifications yet.</p></div>
      )}
    </div>
  );
};

export default Notifications;
