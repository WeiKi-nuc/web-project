import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import Sidebar from './Sidebar';
import ChatWidget from './ChatWidget';
import { useAuthStore } from '../stores/authStore';

interface LayoutProps {
  children?: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuthStore();

  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen flex flex-col bg-dark-500">
      <Header 
        onMenuClick={() => setSidebarOpen(!sidebarOpen)}
        onChatClick={() => setChatOpen(!chatOpen)}
      />
      
      <div className="flex flex-1">
        {!isAdminRoute && (
          <Sidebar 
            isOpen={sidebarOpen} 
            onClose={() => setSidebarOpen(false)} 
          />
        )}
        
        <main className={`flex-1 ${!isAdminRoute ? 'lg:ml-64' : ''}`}>
          <div className="container mx-auto px-4 py-6">
            {children || <Outlet />}
          </div>
        </main>
      </div>

      {!isAdminRoute && (
        <ChatWidget 
          isOpen={chatOpen} 
          onClose={() => setChatOpen(false)} 
        />
      )}

      <Footer />
    </div>
  );
};

export default Layout;
