import React from 'react';
import { Home, Users, FileText } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { label: 'Lapor', path: '/', icon: <Home size={24} /> },
    { label: 'Admin', path: '/admin', icon: <Users size={24} /> },
    { label: 'Laporan', path: '/reports', icon: <FileText size={24} /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      {/* Header */}
      <header className="bg-brand-900 text-white shadow-md sticky top-0 z-50">
        <div className="max-w-md mx-auto px-4 h-16 flex items-center justify-center relative">
          <div className="flex items-center space-x-3">
            {/* LOGO SECTION - Placeholder image */}
            <div className="bg-white p-1 rounded-full h-10 w-10 flex items-center justify-center overflow-hidden">
               {/* Sila tukar URL src di bawah kepada URL logo sebenar tuan */}
               <img 
                 src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Coat_of_arms_of_Malaysia.svg/1200px-Coat_of_arms_of_Malaysia.svg.png" 
                 alt="Logo" 
                 className="h-full w-full object-contain"
               />
            </div>
            <div className="flex flex-col leading-tight">
                <span className="font-bold text-sm tracking-wide text-brand-100">SISTEM</span>
                <span className="font-extrabold text-base tracking-wider">PANTAU BANJIR STAFF JNNT</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-md mx-auto w-full p-4 pb-24">
        {children}
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50">
        <div className="max-w-md mx-auto flex justify-around items-center h-16">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${
                  isActive 
                    ? 'text-brand-600' 
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <div className={`p-1 rounded-full ${isActive ? 'bg-brand-50' : ''}`}>
                  {item.icon}
                </div>
                <span className={`text-[10px] font-medium ${isActive ? 'font-bold' : ''}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

    </div>
  );
};