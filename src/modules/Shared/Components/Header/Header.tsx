import React from 'react';
import { Link, NavLink, withRouter } from 'react-router-dom';

import { config } from '../../../../config';
import { Icon } from '../Metrics';
import ThemeSelect from './ThemeSelect';

const handleLogout = (event: React.MouseEvent<HTMLAnchorElement>) => {
  event.preventDefault();
  window.localStorage.removeItem('token');
  // Drop the Redux store, including any admin-only rows.
  window.location.replace('/');
};

const sections = {
  timeline: 'Channel timeline',
  streams: 'Streams',
  subscribers: 'Subscribers',
  ips: 'IPs',
  graphs: 'Graphs',
  user: 'User',
  admin: 'Admin',
};

class Header extends React.Component<any, { open: boolean }> {
  state = { open: false };

  render() {
    const section = this.props.location.pathname.split('/')[1];
    const { open } = this.state;
    const isLoggedIn = !!window.localStorage.getItem('token');

    return (
      <nav
        className="stats-nav"
        aria-label="Main"
        onKeyDown={(event) => {
          if (event.key === 'Escape') this.setState({ open: false });
        }}
      >
        <Link className="stats-brand" to="/">
          <Icon name="streams" />
          Stream Stats
        </Link>
        <button
          className="btn menu-toggle"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="main-links"
          onClick={() => this.setState({ open: !open })}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path
              d={open ? 'M5 5L19 19M19 5L5 19' : 'M3 5H21M3 12H21M3 19H21'}
            />
          </svg>
        </button>
        <strong className="menu-title">
          {sections[section] || 'Live channels'}
        </strong>
        <div
          id="main-links"
          className={open ? 'menu-links is-open' : 'menu-links'}
          onClick={() => this.setState({ open: false })}
        >
          <NavLink exact to="/">
            Live
          </NavLink>
          <NavLink to="/timeline">Timeline</NavLink>
          <NavLink to="/streams">Streams</NavLink>
          <NavLink to="/subscribers">Subscribers</NavLink>
          <NavLink to="/ips">IPs</NavLink>
          <NavLink to="/graphs">Graphs</NavLink>
          {isLoggedIn && <NavLink to="/user">User</NavLink>}
          {isLoggedIn ? (
            <a href="/" onClick={handleLogout}>
              Logout
            </a>
          ) : (
            <a
              href={`${
                config.STATS_HOST
              }/users/auth/google?redirectUri=${encodeURIComponent(
                `${location.origin}/login?token=`,
              )}`}
            >
              Login
            </a>
          )}
        </div>
        <ThemeSelect />
      </nav>
    );
  }
}

export default withRouter(Header);
