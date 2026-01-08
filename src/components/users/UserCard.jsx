import React, { useState } from 'react';
import { usersApi } from '../../lib/api-client'; // Updated path

const UserCard = ({ user, roles, onAssignRole, onRefresh }) => {
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isEnabling, setIsEnabling] = useState(false);

  const handleRoleChange = async (roleId) => {
    await onAssignRole(user.id, roleId);
    setShowRoleDropdown(false);
  };

  const handleToggleLegacy = async () => {
    try {
      await usersApi.update(user.id, { 
        legacy_user_flag: !user.legacy_user_flag 
      });
      onRefresh();
    } catch (error) {
      console.error('Failed to toggle legacy flag:', error);
    }
  };

  const handleEnableUser = async () => {
    try {
      setIsEnabling(true);
      const result = await usersApi.enableUser(user.id);
      alert(`User enabled! ${result.temporaryPassword ? `Temporary password: ${result.temporaryPassword}` : ''}`);
      onRefresh();
    } catch (error) {
      console.error('Failed to enable user:', error);
    } finally {
      setIsEnabling(false);
    }
  };

  const handleDisableUser = async () => {
    if (window.confirm('Are you sure you want to disable this user?')) {
      try {
        await usersApi.disableUser(user.id);
        onRefresh();
      } catch (error) {
        console.error('Failed to disable user:', error);
      }
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">
            {user.full_name}
            {user.legacy_user_flag && (
              <span className="ml-2 px-2 py-1 text-xs font-medium bg-orange-100 text-orange-800 rounded-full">
                Legacy
              </span>
            )}
          </h3>
          <div className="flex items-center space-x-2 mt-1">
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
              user.role_name === 'admin' ? 'bg-purple-100 text-purple-800' :
              user.role_name === 'ticket_handler' ? 'bg-blue-100 text-blue-800' :
              user.role_name === 'user' ? 'bg-green-100 text-green-800' :
              user.role_name === 'old_user' ? 'bg-orange-100 text-orange-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {user.role_name}
            </span>
            {!user.can_login && (
              <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                Disabled
              </span>
            )}
          </div>
        </div>
        
        <div className="relative">
          <button
            onClick={() => setShowRoleDropdown(!showRoleDropdown)}
            className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md"
          >
            Change Role
          </button>
          
          {showRoleDropdown && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border">
              {roles.map(role => (
                <button
                  key={role.id}
                  onClick={() => handleRoleChange(role.id)}
                  className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                >
                  {role.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2 text-sm text-gray-600">
        <div className="flex items-center">
          <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
            <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
          </svg>
          {user.email}
        </div>
        
        {user.mobile && (
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
            </svg>
            {user.mobile}
          </div>
        )}
        
        <div className="flex items-center">
          <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
          </svg>
          Joined {new Date(user.created_at).toLocaleDateString()}
        </div>
        
        {user.last_login_at && (
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
            </svg>
            Last login: {new Date(user.last_login_at).toLocaleDateString()}
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100">
        <div className="flex space-x-2">
          <button
            onClick={handleToggleLegacy}
            className={`px-3 py-1 text-sm rounded-md ${
              user.legacy_user_flag 
                ? 'bg-orange-100 text-orange-800 hover:bg-orange-200' 
                : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
            }`}
          >
            {user.legacy_user_flag ? 'Remove Legacy' : 'Mark as Legacy'}
          </button>
          
          {user.can_login ? (
            <button
              onClick={handleDisableUser}
              className="px-3 py-1 text-sm bg-red-100 text-red-800 hover:bg-red-200 rounded-md"
            >
              Disable Login
            </button>
          ) : (
            <button
              onClick={handleEnableUser}
              disabled={isEnabling}
              className="px-3 py-1 text-sm bg-green-100 text-green-800 hover:bg-green-200 rounded-md disabled:opacity-50"
            >
              {isEnabling ? 'Enabling...' : 'Enable Login'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserCard;