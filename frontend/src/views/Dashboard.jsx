import React, { useState } from 'react';
import { Search, Home, Plus, RefreshCw, User, Rss, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import SidebarComponent from './SidebarComponent';

export default function App() {
  const [filterQuery, setFilterQuery] = useState('');

  const feeds = [
    { 
      icon: '🌐', 
      name: 'Webpage to RSS Feed', 
      url: 'https://us.gaytherwatchs.tech/en/library/god-uni',
      color: 'feed-icon-blue' 
    },
    { 
      icon: '📌', 
      name: 'Pinterest RSS Feed', 
      url: 'https://za.aw/Ideas/CwEIcai/UIpJi/inuFunf/',
      color: 'feed-icon-red' 
    },
    { 
      icon: '📰', 
      name: 'NPR RSS Feed', 
      url: 'https://ok.sy/other/raching/kbsAta06/a/vesd.xml',
      color: 'feed-icon-blue'
    },
  ];

  const filteredFeeds = feeds.filter(feed =>
    feed.name.toLowerCase().includes(filterQuery.toLowerCase())
  );

  return (
    <div className='page'>
        <div className="container">
            <SidebarComponent />
            <div className="main-content">
                <header className="header">
                <h1 className="header-title">My Feeds({feeds.length})</h1>
                <div className="header-actions">
                    <button className="main-new-feed-btn">
                    <Plus className="w-4 h-4" />
                    New Feed
                    </button>
                    <button className="icon-button">
                    <RefreshCw className="w-5 h-5" />
                    </button>
                    <div className="user-avatar"></div>
                </div>
                </header>

                <div className="content-area">
                <div className="filter-container">
                    <p className="content-intro">Here are all your feeds click to find available widget</p>
                    
                    <div className="filter-container">
                    <Search className="filter-icon" />
                    <input
                        type="text"
                        placeholder="Filter by"
                        value={filterQuery}
                        onChange={(e) => setFilterQuery(e.target.value)}
                        className="filter-input"
                    />
                    </div>
                </div>

                <div className="feed-grid">
                    {filteredFeeds.map((feed, index) => (
                    <div
                        key={index}
                        className="feed-card"
                    >
                        <div className="feed-content">
                        <div className={`feed-icon-container ${feed.color}`}>
                            {feed.icon}
                        </div>
                        <div className="feed-info">
                            <h3 className="feed-name">{feed.name}</h3>
                            <p className="feed-url">{feed.url}</p>
                        </div>
                        </div>
                    </div>
                    ))}
                </div>
                </div>
            </div>
        </div>
    </div>
  );
}