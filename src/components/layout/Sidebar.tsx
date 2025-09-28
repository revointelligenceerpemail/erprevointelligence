import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useSidebar } from '../../contexts/SidebarContext';
import { menuItems, MenuItem as MenuItemType } from '../../config/menuConfig';

const SidebarLogo: React.FC = () => (
  <div className="flex items-center gap-4 p-4">
    <motion.div 
      className="w-12 h-12 bg-gradient-to-br from-gray-900 via-gray-800 to-black rounded-full flex items-center justify-center shadow-lg flex-shrink-0"
      whileHover={{ scale: 1.05, rotate: 5 }}
    >
      <span className="text-white font-bold text-2xl">R</span>
    </motion.div>
    <div>
      <h1 className="text-gray-800 font-bold text-xl">Revo ERP</h1>
      <p className="text-gray-600 text-xs font-medium">Sistema de Gestão Integrado</p>
    </div>
  </div>
);

interface SidebarMenuItemProps {
  item: MenuItemType;
  activePath: string;
  isExpanded: boolean;
  onToggle: (id: string) => void;
}

const SidebarMenuItem: React.FC<SidebarMenuItemProps> = ({ item, activePath, isExpanded, onToggle }) => {
  const { closeMobileMenu } = useSidebar();
  const hasChildren = item.children && item.children.length > 0;
  const isActive = activePath === item.path;
  const isParentActive = hasChildren && item.children.some(child => child.path === activePath);

  const handleClick = () => {
    if (hasChildren) {
      onToggle(item.id);
    } else if (item.path) {
      closeMobileMenu();
    }
  };
  
  if (item.isDivider) {
    return <div className="px-3 py-2"><div className="border-t border-white/20"></div></div>;
  }

  return (
    <div className="px-3">
       <Link
        to={item.path || '#'}
        role="button"
        tabIndex={0}
        aria-expanded={hasChildren ? isExpanded : undefined}
        aria-current={isActive ? 'page' : undefined}
        className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-colors duration-200 select-none
          ${(isActive || (isParentActive && !isExpanded))
            ? 'bg-blue-200/[.85] text-blue-700 font-semibold' 
            : 'text-gray-700 hover:bg-white/20'
          }
        `}
        onClick={handleClick}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleClick()}
      >
        <item.icon size={20} className="flex-shrink-0" />
        <span className="flex-1 text-sm">{item.label}</span>
        {hasChildren && (
          <motion.div animate={{ rotate: isExpanded ? 0 : -90 }} transition={{ duration: 0.2 }}>
            <ChevronDown size={18} />
          </motion.div>
        )}
      </Link>

      <AnimatePresence>
        {hasChildren && isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="pl-7 pt-2 flex flex-col gap-1 overflow-hidden"
          >
            {item.children.map(child => (
              <Link
                to={child.path || '#'}
                key={child.id}
                onClick={closeMobileMenu}
                className={`flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition-colors duration-200
                  ${activePath === child.path
                    ? 'bg-blue-200/[.85] text-blue-700 font-medium'
                    : 'text-gray-600 hover:bg-white/20 hover:text-gray-800'
                  }
                `}
              >
                <child.icon size={18} className="flex-shrink-0" />
                <span>{child.label}</span>
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const SidebarContent: React.FC = () => {
  const location = useLocation();
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);

  useEffect(() => {
    const parent = menuItems.find(item => item.children?.some(child => child.path === location.pathname));
    if (parent) {
      setExpandedGroup(parent.id);
    }
  }, [location.pathname]);

  const toggleGroup = (groupId: string) => {
    setExpandedGroup(prevGroup => (prevGroup === groupId ? null : groupId));
  };
  
  return (
    <div className="h-full flex flex-col bg-glass-200 backdrop-blur-xl border border-white/30 rounded-3xl shadow-glass-lg">
      <SidebarLogo />
      <nav role="navigation" className="flex-1 py-2 space-y-1 overflow-y-auto scrollbar-hide">
        {menuItems.map(item => (
          <SidebarMenuItem
            key={item.id}
            item={item}
            activePath={location.pathname}
            isExpanded={expandedGroup === item.id}
            onToggle={toggleGroup}
          />
        ))}
      </nav>
      <div className="p-4 mt-auto space-y-2">
        <p className="text-gray-500 text-xs text-center">
          © 2025 Revo ERP.
        </p>
      </div>
    </div>
  );
};

export const Sidebar: React.FC = () => {
  const { isMobileMenuOpen, toggleMobileMenu } = useSidebar();

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block fixed top-4 left-4 h-[calc(100vh-2rem)] w-80 z-40">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 lg:hidden"
              onClick={toggleMobileMenu}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed top-4 left-4 h-[calc(100vh-2rem)] w-80 z-50 lg:hidden"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
