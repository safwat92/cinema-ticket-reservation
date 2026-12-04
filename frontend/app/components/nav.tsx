import React from "react";
import { Link } from "react-router";

const Nav = () => {
  return (
    <div className="border-b border-slate-800">
      <div className="flex items-center justify-between py-6 container">
      <Link to="/" className="text-3xl font-bold">Cinema Tickets</Link>
      <div className="flex gap-4">
        <Link to="/login" className="py-2 px-4 hover:bg-slate-900 rounded">Login</Link>
        <Link to="/join" className="py-2 px-4 bg-slate-800 rounded hover:bg-slate-900">Join us</Link>
      </div>
    </div>
    </div>
  );
};

export default Nav;
