import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AuthSuccess = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { setUser } = useAuth();

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const token = params.get('token');

        if (token) {
            localStorage.setItem('token', token);
            // Fetch user data after setting token
            const fetchUser = async () => {
                try {
                    // We can't easily use the 'api' instance here if it's not configured with the token yet
                    // But AuthContext useEffect will pick up the token on the next load.
                    // For immediate redirection:
                    window.location.href = '/';
                } catch (err) {
                    console.error('Auth success error:', err);
                    navigate('/login');
                }
            };
            fetchUser();
        } else {
            navigate('/login');
        }
    }, [location, navigate, setUser]);

    return (
        <div className="min-h-screen bg-[#0d0f14] flex flex-col items-center justify-center text-white">
            <div className="w-12 h-12 border-4 border-[#b0f2e1] border-t-transparent rounded-full animate-spin mb-4" />
            <h2 className="text-xl font-semibold">Authenticating...</h2>
            <p className="text-gray-400 mt-2">Please wait while we complete your sign-in.</p>
        </div>
    );
};

export default AuthSuccess;
