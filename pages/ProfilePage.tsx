
import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Role } from '../types';
import { updateUserProfile } from '../services/api';
import { useNavigate } from 'react-router-dom';
import Spinner from '../components/Spinner';

const ProfilePage: React.FC = () => {
    const { user, updateUser, loading: authLoading } = useAuth();
    const navigate = useNavigate();

    // Form state for profile details
    const [name, setName] = useState('');
    const [department, setDepartment] = useState('');
    const [enrollmentNo, setEnrollmentNo] = useState('');
    
    // Form state for password change
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        if (user) {
            setName(user.name);
            setDepartment(user.department || '');
            setEnrollmentNo(user.enrollmentNo || '');
        }
    }, [user]);

    if (authLoading) {
        return <Spinner />;
    }

    if (!user) {
        navigate('/login');
        return null;
    }
    
    const handleProfileUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        const updatedDetails = {
            name,
            ...(user.role === Role.PARTICIPANT && { department, enrollmentNo })
        };
        
        const updatedUser = await updateUserProfile(user.id, updatedDetails);
        setLoading(false);

        if (updatedUser) {
            updateUser(updatedUser);
            setSuccess('Profile updated successfully!');
        } else {
            setError('Failed to update profile.');
        }
    };
    
    const handlePasswordChange = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        if (newPassword !== confirmPassword) {
            setError('New passwords do not match.');
            setLoading(false);
            return;
        }

        const updatedUser = await updateUserProfile(user.id, { currentPassword, newPassword });
        setLoading(false);
        
        if (updatedUser) {
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setSuccess('Password changed successfully!');
        } else {
            setError('Failed to change password. Please check your current password.');
        }
    };

    const inputClasses = "mt-1 w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary/50";

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <h1 className="text-3xl font-bold">My Profile</h1>
            
            {/* Profile Details Form */}
            <div className="bg-surface p-8 rounded-lg shadow-lg">
                <h2 className="text-2xl font-bold mb-6">Profile Information</h2>
                <form onSubmit={handleProfileUpdate} className="space-y-4">
                     <div>
                        <label htmlFor="email" className="block text-sm font-medium text-text-primary">Email Address</label>
                        <input type="email" id="email" value={user.email} disabled className={`${inputClasses} bg-gray-200 cursor-not-allowed`} />
                    </div>
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-text-primary">Full Name</label>
                        <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} className={inputClasses} required />
                    </div>
                    {user.role === Role.PARTICIPANT && (
                        <>
                         <div>
                            <label htmlFor="department" className="block text-sm font-medium text-text-primary">Department</label>
                            <input type="text" id="department" value={department} onChange={(e) => setDepartment(e.target.value)} className={inputClasses} />
                         </div>
                          <div>
                            <label htmlFor="enrollmentNo" className="block text-sm font-medium text-text-primary">Enrollment No.</label>
                            <input type="text" id="enrollmentNo" value={enrollmentNo} onChange={(e) => setEnrollmentNo(e.target.value)} className={inputClasses} />
                         </div>
                        </>
                    )}
                    <div className="text-right">
                         <button type="submit" disabled={loading} className="inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-dark disabled:bg-gray-400">
                           {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
            
            {/* Change Password Form */}
            <div className="bg-surface p-8 rounded-lg shadow-lg">
                <h2 className="text-2xl font-bold mb-6">Change Password</h2>
                <form onSubmit={handlePasswordChange} className="space-y-4">
                     <div>
                        <label htmlFor="currentPassword" className="block text-sm font-medium text-text-primary">Current Password</label>
                        <input type="password" id="currentPassword" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className={inputClasses} required />
                    </div>
                     <div>
                        <label htmlFor="newPassword" className="block text-sm font-medium text-text-primary">New Password</label>
                        <input type="password" id="newPassword" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={inputClasses} required />
                    </div>
                     <div>
                        <label htmlFor="confirmPassword" className="block text-sm font-medium text-text-primary">Confirm New Password</label>
                        <input type="password" id="confirmPassword" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={inputClasses} required />
                    </div>
                     <div className="text-right">
                         <button type="submit" disabled={loading} className="inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-dark disabled:bg-gray-400">
                           {loading ? 'Updating...' : 'Update Password'}
                        </button>
                    </div>
                </form>
            </div>
            
            {error && <p className="text-center text-red-500">{error}</p>}
            {success && <p className="text-center text-green-500">{success}</p>}
        </div>
    );
};

export default ProfilePage;
