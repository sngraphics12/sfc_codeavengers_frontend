
import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from '../components/participant/Sidebar';
import { useAuth } from '../hooks/useAuth';
import { Role } from '../types';
import Spinner from '../components/Spinner';
import Header from '../components/Header';
import Footer from '../components/Footer';

const ParticipantLayout: React.FC = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <Spinner />
            </div>
        );
    }

    if (!user || user.role !== Role.PARTICIPANT) {
        return <Navigate to="/login" replace />;
    }
  
    return (
        <div className="flex flex-col min-h-screen bg-background">
            <Header />
            <div className="flex flex-1">
                <Sidebar />
                <main className="flex-1 overflow-y-auto p-6 md:p-8">
                    <Outlet />
                </main>
            </div>
            <Footer />
        </div>
    );
};
export default ParticipantLayout;
