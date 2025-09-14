
import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate, Link } from 'react-router-dom';

const RegisterPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [enrollmentNo, setEnrollmentNo] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError('');
    setLoading(true);
    const user = await register(name, email, password, enrollmentNo, phone, department);
    setLoading(false);
    if (user) {
      navigate('/dashboard');
    } else {
      setError('Registration failed. This email might already be in use.');
    }
  };

  const inputClass = "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary/50";

  return (
    <div className="w-full max-w-md mx-auto bg-surface p-8 rounded-lg shadow-xl">
       <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-gray-900">Create your account</h2>
           <p className="mt-2 text-sm text-gray-600">
            Already a member?{' '}
            <Link to="/login" className="font-medium text-primary hover:text-primary-dark">
              Sign in
            </Link>
          </p>
        </div>
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <input name="name" type="text" required className={inputClass} placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
            <input name="email" type="email" autoComplete="email" required className={inputClass} placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input name="enrollmentNo" type="text" required className={inputClass} placeholder="Enrollment Number" value={enrollmentNo} onChange={(e) => setEnrollmentNo(e.target.value)} />
            <input name="phone" type="tel" required className={inputClass} placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <input name="department" type="text" required className={inputClass} placeholder="Department" value={department} onChange={(e) => setDepartment(e.target.value)} />
            <input name="password" type="password" required className={inputClass} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <input name="confirmPassword" type="password" required className={inputClass} placeholder="Confirm Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
          </div>
          
          {error && <p className="text-red-500 text-sm">{error}</p>}

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:bg-gray-400"
            >
              {loading ? 'Creating Account...' : 'Register'}
            </button>
          </div>
        </form>
    </div>
  );
};

export default RegisterPage;