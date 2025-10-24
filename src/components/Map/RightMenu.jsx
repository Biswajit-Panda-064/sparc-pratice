import React from 'react';

const RightMenu = ({ actions = [] }) => {
  return (
    <div style={{ position: 'absolute', top: 8, right: 8, zIndex: 1000 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {actions.map((a) => (
          <button
            key={a.id}
            onClick={a.onClick}
            disabled={a.disabled}
            style={{
              padding: '8px 12px',
              background: a.disabled ? '#f3f4f6' : '#fff',
              border: '1px solid #ddd',
              borderRadius: 6,
              cursor: a.disabled ? 'not-allowed' : 'pointer',
              opacity: a.disabled ? 0.6 : 1,
              boxShadow: '0 1px 4px rgba(0,0,0,0.2)'
            }}
          >
            {a.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default RightMenu;
