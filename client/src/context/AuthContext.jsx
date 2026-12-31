import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { adminApi, setCsrfToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [admin, setAdmin] = useState(null);
    const [checking, setChecking] = useState(true);

    const checkSession = useCallback(async () => {
        try {
            const res = await adminApi.get('/auth/me');
            setCsrfToken(res.data?.csrfToken || '');
            setAdmin(res.data?.data || null);
        } catch {
            setCsrfToken('');
            setAdmin(null);
        } finally {
            setChecking(false);
        }
    }, []);

    useEffect(() => {
        checkSession();
        const onExpired = () => {
            setCsrfToken('');
            setAdmin(null);
        };
        window.addEventListener('kwx:session-expired', onExpired);
        return () => window.removeEventListener('kwx:session-expired', onExpired);
    }, [checkSession]);

    const login = async (email, password) => {
        const res = await adminApi.post('/auth/login', { email, password });
        setCsrfToken(res.data?.csrfToken || '');
        setAdmin(res.data?.data || null);
        return res.data?.data;
    };

    const logout = async () => {
        try {
            await adminApi.post('/auth/logout');
        } finally {
            setCsrfToken('');
            setAdmin(null);
        }
    };

    return (
        <AuthContext.Provider value={{ admin, checking, login, logout, checkSession }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
    return ctx;
}
