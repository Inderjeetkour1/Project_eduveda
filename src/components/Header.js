import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { notificationService } from '../services/api';

const Header = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (isAuthenticated) {
      fetchUnreadCount();
    }
  }, [isAuthenticated]);

  const fetchUnreadCount = async () => {
    try {
      const response = await notificationService.getNotifications();
      const unread = response.data.filter(notification => !notification.isRead);
      setUnreadCount(unread.length);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const handleLogout = () => {
    logout();
  };

  if (!isAuthenticated) {
    return (
      <header className="header">
        <nav className="nav">
          <h1>Eduveda Platform</h1>
          <ul className="nav-links">
            <li><Link to="/login">Login</Link></li>
            <li><Link to="/register">Register</Link></li>
          </ul>
        </nav>
      </header>
    );
  }

  return (
    <header className="header">
      <nav className="nav">
        <h1>Eduveda Platform</h1>
        <ul className="nav-links">
          <li><Link to="/courses">Courses</Link></li>
          {user?.role === 'instructor' && (
            <li><Link to="/instructor/dashboard">Dashboard</Link></li>
          )}
          {user?.role === 'student' && (
            <li><Link to="/enrollments">My Enrollments</Link></li>
          )}
          <li><Link to="/assessments">Assessments</Link></li>
          <li>
            <Link to="/notifications">
              Notifications
              {unreadCount > 0 && (
                <span className="notification-badge">{unreadCount}</span>
              )}
            </Link>
          </li>
          <li><Link to="/profile">Profile ({user?.name})</Link></li>
          <li><button onClick={handleLogout} className="btn">Logout</button></li>
        </ul>
      </nav>
    </header>
  );
};

export default Header;
