import React, { useEffect } from "react";
import { Link } from "react-router";
import { useAuth } from "~/AuthContext";

const Nav = () => {
    return (
        <div className="border-b border-slate-800">
            <div className="flex items-center justify-between py-6 container">
                <Link to="/" className="text-3xl font-bold">
                    Cinema Tickets
                </Link>
                <NavLinks />
            </div>
        </div>
    );
};

export default Nav;

const NavLinks = () => {
    const { user, isLoading, logout } = useAuth();
    
    if (isLoading) {
        return <div>Loading...</div>;
    }

    if (user) {
        return (
            <div className="flex gap-4">
                <button
                    onClick={logout}
                    className="py-2 px-4 bg-slate-800 rounded hover:bg-slate-900 cursor-pointer"
                >
                    Logout
                </button>
            </div>
        );
    }

    return (
        <div className="flex gap-4">
            <Link to="/login" className="py-2 px-4 hover:bg-slate-900 rounded">
                Login
            </Link>
            <Link
                to="/join"
                className="py-2 px-4 bg-slate-800 rounded hover:bg-slate-900"
            >
                Join us
            </Link>
        </div>
    );
};
