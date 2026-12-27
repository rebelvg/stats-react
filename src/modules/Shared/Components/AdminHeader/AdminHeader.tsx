import React from 'react';
import { NavLink } from 'react-router-dom';

export default function AdminHeader() {
  return (
    <nav className="stats-nav" aria-label="Administration">
      <NavLink exact to="/admin/users">
        Users
      </NavLink>
      <NavLink exact to="/admin/channels">
        Channels
      </NavLink>
    </nav>
  );
}
