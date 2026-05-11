import React from 'react';
import { Link, useParams } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import './Layout.css';

const Layout = ({ children }) => {
  const { teamName } = useParams();

  return (
    <div className="layout">
      <a href="#site-main" className="skip-link">
        Skip to main content
      </a>
      <header className="header">
        <div className="container">
          <div className="header-content">
            <Link to="/" className="logo">
              <span aria-hidden="true">📅</span>
              <span>Days Since</span>
            </Link>
            <div className="header-actions">
              {teamName && (
                <nav className="nav" aria-label="Team">
                  <Link to={`/${teamName}`} className="nav-link">
                    Dashboard
                  </Link>
                  <Link to={`/${teamName}/add-event`} className="nav-link">
                    Add event
                  </Link>
                </nav>
              )}
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <main id="site-main" className="main" tabIndex={-1}>
        <div className="container">{children}</div>
      </main>

      <footer className="footer">
        <div className="container">
          <p className="text-center text-muted footer-tagline">
            Track your team&apos;s important events
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
