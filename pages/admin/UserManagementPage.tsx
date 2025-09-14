
import React, { useState, useEffect } from 'react';
import { User, Role } from '../../types';
import { getUsers, updateUserRole, deleteUser, createOrganizer } from '../../services/api';
import Spinner from '../../components/Spinner';

const UserManagementPage: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    
    // State for create organizer modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newName, setNewName] = useState('');
    const [newEmail, setNewEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [modalLoading, setModalLoading] = useState(false);
    const [modalError, setModalError] = useState('');

    const fetchData = async () => {
        setLoading(true);
        const data = await getUsers();
        setUsers(data);
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, []);
    
    const resetModal = () => {
        setIsModalOpen(false);
        setNewName('');
        setNewEmail('');
        setNewPassword('');
        setModalError('');
        setModalLoading(false);
    }

    const handleCreateOrganizer = async (e: React.FormEvent) => {
        e.preventDefault();
        setModalLoading(true);
        setModalError('');
        const newUser = await createOrganizer(newName, newEmail, newPassword);
        setModalLoading(false);
        if (newUser) {
            alert('Organizer created successfully!');
            resetModal();
            fetchData();
        } else {
            setModalError('Failed to create organizer. Email might already be in use.');
        }
    };

    const handleRoleChange = async (userId: number, role: Role) => {
        await updateUserRole(userId, role);
        fetchData(); // Refresh list
    };

    const handleDeleteUser = async (userId: number) => {
        if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            await deleteUser(userId);
            fetchData();
        }
    };
    
    const filteredUsers = users.filter(user => 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">User Management</h1>
            <div className="bg-surface p-6 rounded-lg shadow-lg">
                <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
                     <input 
                        type="text" 
                        placeholder="Search by name or email..." 
                        className="w-full md:w-1/3 p-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="w-full md:w-auto bg-primary text-white font-bold py-2 px-4 rounded-md hover:bg-primary-dark transition-colors"
                    >
                        + Create Organizer
                    </button>
                </div>
                
                {loading ? <Spinner /> : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b bg-gray-50">
                                    <th className="p-3 font-semibold">Name</th>
                                    <th className="p-3 font-semibold">Email</th>
                                    <th className="p-3 font-semibold">Role</th>
                                    <th className="p-3 font-semibold">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredUsers.map(user => (
                                    <tr key={user.id} className="border-b hover:bg-gray-50">
                                        <td className="p-3 font-medium">{user.name}</td>
                                        <td className="p-3">{user.email}</td>
                                        <td className="p-3">
                                            <select 
                                                value={user.role} 
                                                onChange={(e) => handleRoleChange(user.id, e.target.value as Role)}
                                                className="bg-white border border-gray-300 text-text-primary text-sm rounded-lg focus:ring-primary focus:border-primary block w-full p-2 transition disabled:bg-gray-200 disabled:cursor-not-allowed"
                                                disabled={user.role === Role.ADMIN}
                                            >
                                                <option value={Role.PARTICIPANT}>Participant</option>
                                                <option value={Role.ORGANIZER}>Organizer</option>
                                                <option value={Role.ADMIN}>Admin</option>
                                            </select>
                                        </td>
                                        <td className="p-3 space-x-2">
                                            <button className="text-blue-600 hover:underline text-sm" onClick={() => alert('Password reset email sent (simulated).')}>Reset Pass</button>
                                            {user.role !== Role.ADMIN && (
                                                <button onClick={() => handleDeleteUser(user.id)} className="text-red-600 hover:underline text-sm">Delete</button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Create Organizer Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                    <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-md">
                        <h2 className="text-2xl font-bold mb-6">Create New Organizer</h2>
                        <form onSubmit={handleCreateOrganizer} className="space-y-4">
                            <input type="text" placeholder="Full Name" value={newName} onChange={e => setNewName(e.target.value)} required className="w-full p-2 border border-gray-300 rounded-md"/>
                            <input type="email" placeholder="Email Address" value={newEmail} onChange={e => setNewEmail(e.target.value)} required className="w-full p-2 border border-gray-300 rounded-md"/>
                            <input type="password" placeholder="Temporary Password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required className="w-full p-2 border border-gray-300 rounded-md"/>
                            {modalError && <p className="text-red-500 text-sm">{modalError}</p>}
                            <div className="flex justify-end gap-4 pt-4">
                                <button type="button" onClick={resetModal} className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300">Cancel</button>
                                <button type="submit" disabled={modalLoading} className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-dark disabled:bg-gray-400">
                                    {modalLoading ? 'Creating...' : 'Create User'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserManagementPage;