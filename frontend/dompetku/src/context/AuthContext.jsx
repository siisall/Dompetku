/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../lib/axios.js';
import { API_PATHS } from '../utils/apiPaths.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token')));
    const [authTransition, setAuthTransition] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;
        api.get(API_PATHS.AUTH.ME)
            .then((res) => setUser(res.data))
            .catch(() => localStorage.removeItem('token'))
            .finally(() => setLoading(false));
    }, []);

    const login = async (email, password) => {
        const res = await api.post(API_PATHS.AUTH.LOGIN, { email, password });
        localStorage.setItem('token', res.data.token);
        setUser(res.data.user);
        setAuthTransition({
            userName: res.data.user?.name || 'Pengguna',
            currency: res.data.user?.currency || 'IDR',
            mode: 'login',
            key: Date.now(),
        });
        return res.data;
    };

    const register = async (payload) => {
        const res = await api.post(API_PATHS.AUTH.REGISTER, payload);
        localStorage.setItem('token', res.data.token);
        setUser(res.data.user);
        setAuthTransition({
            userName: res.data.user?.name || 'Pengguna',
            currency: res.data.user?.currency || 'IDR',
            mode: 'register',
            key: Date.now(),
        });
        return res.data;
    };

    const completeAuthTransition = useCallback(() => {
        setAuthTransition(null);
    }, []);

    const logout = () => {
        localStorage.removeItem('token');
        setAuthTransition(null);
        setUser(null);
    };

    const deleteAccount = async (password) => {
        const res = await api.delete(API_PATHS.AUTH.DELETE_ACCOUNT, {
            data: { password },
        });
        localStorage.removeItem('token');
        setAuthTransition(null);
        setUser(null);
        return res.data;
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                logout,
                deleteAccount,
                authTransition,
                completeAuthTransition,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
