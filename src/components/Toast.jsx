import React from 'react';

const Toast = ({ message }) => {
  if (!message) return null;

  return (
    <div style={{
      position: 'fixed',
      left: '50%',
      transform: 'translateX(-50%)',
      bottom: 24,
      background: 'rgba(0,0,0,0.8)',
      color: '#fff',
      padding: '8px 14px',
      borderRadius: 6,
      zIndex: 2000,
      boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
    }}>
      {message}
    </div>
  );
};

export default Toast;
