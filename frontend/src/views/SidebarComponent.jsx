import React, { PureComponent } from 'react'
import { useState } from 'react';
import { Search, Home, Plus, RefreshCw, User, Rss, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';

export class SidebarComponent extends PureComponent {
  render() {
    return (
      <div>
        <div className="sidebar">
            <div className="logo-group">
                <div className="login-logo-icon"></div>
                <span>Corp~Dev</span>
            </div>

            <div className="nav-links">
                <button className="nav-button">
                    <Home className="w-4 h-4" />
                    <Link to="/dashboard">Dashboard</Link>
                </button>
            </div>

            <div className="sidebar-separator">
                <div className="sidebar-separator-line">
                    <div></div>
                </div>
                <div className="sidebar-separator-text">
                    <span>Widgets</span>
                </div>
            </div>
       </div>

      </div>
    )
  }
}

export default SidebarComponent