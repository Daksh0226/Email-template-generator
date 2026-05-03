import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import Header from './Header';
import Sidebar from './Sidebar';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="w-full min-h-screen bg-secondary-50 flex flex-col m-0 p-0">
      <Header />
      
      <div className="flex w-full flex-1">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <main className="flex-1 w-full">
          {/* Mobile menu button */}
          <div className="lg:hidden">
            <button
              onClick={() => setSidebarOpen(true)}
              className="fixed top-4 left-4 z-40 p-2 bg-white rounded-md shadow-md"
            >
              <Menu size={20} />
            </button>
          </div>

          {/* Main content - starts from left edge */}
          <div className="w-full p-4 min-h-screen m-0">
            <div className="w-full flex justify-start items-start">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;