
import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ICONS } from '../../constants';

const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  
  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center px-4 py-3 my-1 rounded-lg transition-colors duration-200 ${
      isActive 
        ? 'bg-primary text-white' 
        : 'text-gray-200 hover:bg-primary-dark hover:text-white'
    }`;
  
  return (
    <aside className="w-64 flex-shrink-0 bg-gray-800 text-white flex flex-col">
       <div className="h-16 flex items-center justify-center px-4 border-b border-gray-700">
          <Link to="/admin/dashboard" className="text-2xl font-bold text-white">
            EventSphere Admin
          </Link>
        </div>
        <nav className="flex-1 px-4 py-4">
          <NavLink to="/admin/dashboard" className={navLinkClass}>
            {React.cloneElement(ICONS.dashboard, { className: 'h-6 w-6 mr-3' })} Dashboard
          </NavLink>
          <NavLink to="/admin/users" className={navLinkClass}>
             {React.cloneElement(ICONS.admin_users, { className: 'h-6 w-6 mr-3' })} Users
          </NavLink>
          <NavLink to="/admin/events" className={navLinkClass}>
             {React.cloneElement(ICONS.admin_events, { className: 'h-6 w-6 mr-3' })} Events
          </NavLink>
          <NavLink to="/admin/announcements" className={navLinkClass}>
             {React.cloneElement(ICONS.admin_announcement, { className: 'h-6 w-6 mr-3' })} Announcements
          </NavLink>
          <NavLink to="/admin/reports" className={navLinkClass}>
             {React.cloneElement(ICONS.admin_reports, { className: 'h-6 w-6 mr-3' })} Reports
          </NavLink>
        </nav>
        <div className="px-4 py-4 border-t border-gray-700">
            {user && (
                 <div className="flex items-center justify-between">
                    <Link to="/admin/profile" className="flex items-center p-2 rounded-md hover:bg-gray-700 transition-colors" title="Edit Profile">
                        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center font-bold flex-shrink-0">
                            {user.name.charAt(0)}
                        </div>
                        <div className="ml-3">
                            <p className="font-semibold text-sm">{user.name}</p>
                            <p className="text-xs text-gray-400 capitalize">{user.role} Role</p>
                        </div>
                    </Link>
                    <button onClick={logout} className="p-2 text-gray-400 hover:text-white rounded-md hover:bg-gray-700 transition-colors" aria-label="Logout" title="Logout">
                        {React.cloneElement(ICONS.logout, { className: 'h-6 w-6' })}
                    </button>
                 </div>
            )}
        </div>
    </aside>
  );
};

export default Sidebar;