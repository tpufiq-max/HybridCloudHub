import {
    Navigate,
    Outlet,
    useLocation
} from 'react-router-dom';

import { useAuth } from '../context/AuthContext.jsx';

import { LoadingSpinner } from '../components/Ui.jsx';

export default function AdminRoute() {

    const {
        user,
        loading,
        profile,
        profileLoading,
        profileError,
        isAdmin
    } = useAuth();

    const location = useLocation();

    // Wait for authentication

    if (loading) {

        return (
            <LoadingSpinner
                label="Checking authentication..."
            />
        );

    }

    // Reject unauthenticated access

    if (!user) {

        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location.pathname }}
            />
        );

    }

    // Wait for database role verification

    if (profileLoading) {

        return (
            <LoadingSpinner
                label="Verifying administrator permissions..."
            />
        );

    }

    // Deny access if role verification fails

    if (
        profileError ||
        !profile ||
        profile.id !== user.id ||
        !isAdmin
    ) {

        return (
            <Navigate
                to="/dashboard"
                replace
            />
        );

    }

    // Allow verified administrators only

    return <Outlet />;

}