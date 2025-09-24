import { BarChart3, List, Users, User, PieChart, UserCheck } from 'lucide-react';
import { motion } from 'motion/react';
import type { Page } from '../App';

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

export function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  const menuItems = [
    {
      id: 'dashboard' as Page,
      label: 'Dashboard',
      icon: PieChart,
      description: 'Analytics & insights'
    },
    {
      id: 'listing' as Page,
      label: 'Lead Listing',
      icon: List,
      description: 'View all leads'
    },
    {
      id: 'lead-profile' as Page,
      label: 'Lead Details',
      icon: UserCheck,
      description: 'Profile & activity'
    },
    {
      id: 'management' as Page,
      label: 'Lead Management',
      icon: BarChart3,
      description: 'Kanban workflow'
    }
  ];

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
      {/* Logo/Brand */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
            <span className="text-white font-medium text-sm">H</span>
          </div>
          <span className="text-gray-900 font-medium">HSR Motors</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <div className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            
            return (
              <motion.button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
                <div className="flex-1">
                  <div className={`font-medium ${isActive ? 'text-blue-700' : 'text-gray-900'}`}>
                    {item.label}
                  </div>
                  <div className="text-xs text-gray-500">{item.description}</div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center space-x-3 text-sm text-gray-500">
          <Users className="w-4 h-4" />
          <span>Team Dashboard</span>
        </div>
      </div>
    </div>
  );
}