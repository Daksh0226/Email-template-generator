import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  Home, 
  FolderOpen, 
  Mail, 
  Plus,
  LayoutDashboard 
} from 'lucide-react';
import RelianceLogo from '../../assets/reliance-logo.svg';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen = true, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { id: 'projects', label: 'Projects', icon: FolderOpen, path: '/projects' },
  ];

  const handleItemClick = (path: string) => {
    navigate(path);
    if (onClose) onClose();
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out
        lg:translate-x-0 lg:relative lg:inset-0 lg:flex-shrink-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-center px-6 py-8 border-b border-secondary-200">
            <img 
              src={RelianceLogo} 
              alt="Reliance Industries Limited" 
              className="w-20 h-20 object-contain"
            />
          </div>



          {/* Menu items */}
          <nav className="flex-1 px-6 py-4">
            <ul className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path || 
                  (item.path !== '/dashboard' && location.pathname.startsWith(item.path));

                return (
                  <li key={item.id}>
                    <button
                      onClick={() => handleItemClick(item.path)}
                      className={`
                        w-full flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors
                        ${isActive 
                          ? 'bg-primary-100 text-primary-700' 
                          : 'text-secondary-600 hover:bg-secondary-100 hover:text-secondary-900'
                        }
                      `}
                    >
                      <Icon size={16} className="mr-3" />
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-secondary-200">
            <div className="text-xs text-secondary-500 text-center">
              <p>© 2024 Reliance Industries Limited</p>
              <p className="mt-1">All rights reserved</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;