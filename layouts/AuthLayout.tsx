
import React from 'react';
import { Outlet, Link } from 'react-router-dom';

const AuthLayout: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      <div className="mb-8">
        <Link to="/" className="text-3xl font-bold text-primary">
          EventSphere
        </Link>
      </div>
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg">
        <Outlet />
      </div>
    </div>
  );
};

export default AuthLayout;
