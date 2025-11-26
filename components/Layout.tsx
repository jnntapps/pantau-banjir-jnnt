import React, { useState, useEffect } from 'react';
import { Home, Users, FileText, Download, X, Share, MoreVertical, Smartphone } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    // Check if running in standalone mode (already installed)
    const isStandaloneMode = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
    setIsStandalone(isStandaloneMode);

    // Detect iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(userAgent));
  }, []);

  const navItems = [
    { label: 'Lapor', path: '/', icon: <Home size={24} /> },
    { label: 'Admin', path: '/admin', icon: <Users size={24} /> },
    { label: 'Laporan', path: '/reports', icon: <FileText size={24} /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      {/* Header */}
      <header className="bg-brand-900 text-white shadow-md sticky top-0 z-50">
        <div className="max-w-md mx-auto px-4 h-16 flex items-center justify-between relative">
          
          {/* Logo Title */}
          <div className="flex items-center space-x-3">
            <div className="bg-white p-1 rounded-full h-10 w-10 flex items-center justify-center overflow-hidden">
               <img 
                 src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Coat_of_arms_of_Malaysia.svg/1200px-Coat_of_arms_of_Malaysia.svg.png" 
                 alt="Logo" 
                 className="h-full w-full object-contain"
               />
            </div>
            <div className="flex flex-col leading-tight">
                <span className="font-bold text-xs tracking-wide text-brand-100 uppercase">Sistem</span>
                <span className="font-extrabold text-sm tracking-wider uppercase">Pantau JNNT</span>
            </div>
          </div>

          {/* Install Button (Only show if not installed yet) */}
          {!isStandalone && (
            <button 
              onClick={() => setShowInstallModal(true)}
              className="bg-brand-700 hover:bg-brand-600 text-white p-2 rounded-lg flex items-center gap-1 text-xs font-bold transition-colors shadow-lg border border-brand-500"
            >
              <Download size={14} />
              <span className="hidden sm:inline">Install</span>
            </button>
          )}

        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-md mx-auto w-full p-4 pb-24">
        {children}
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-40 safe-area-pb">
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

      {/* Install Instruction Modal */}
      {showInstallModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl relative">
            <button 
              onClick={() => setShowInstallModal(false)}
              className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 bg-slate-100 rounded-full p-1"
            >
              <X size={20} />
            </button>
            
            <div className="p-6 text-center space-y-4">
              <div className="w-16 h-16 bg-brand-50 rounded-2xl mx-auto flex items-center justify-center text-brand-600 mb-2">
                 <Smartphone size={32} />
              </div>
              
              <h3 className="text-xl font-bold text-slate-800">Install Aplikasi</h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                Pasang aplikasi ini di telefon anda untuk akses pantas tanpa membuka browser setiap kali.
              </p>

              <div className="bg-slate-50 p-4 rounded-xl text-left space-y-3 border border-slate-100">
                 {isIOS ? (
                   // iOS Instructions
                   <>
                     <div className="flex items-start gap-3 text-sm text-slate-700">
                        <span className="bg-slate-200 text-slate-600 w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold shrink-0">1</span>
                        <span>Tekan butang <span className="font-bold inline-flex items-center gap-1"><Share size={14}/> Share</span> di bar bawah browser.</span>
                     </div>
                     <div className="flex items-start gap-3 text-sm text-slate-700">
                        <span className="bg-slate-200 text-slate-600 w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold shrink-0">2</span>
                        <span>Skrol ke bawah dan pilih <span className="font-bold">"Add to Home Screen"</span>.</span>
                     </div>
                   </>
                 ) : (
                   // Android/Chrome Instructions
                   <>
                     <div className="flex items-start gap-3 text-sm text-slate-700">
                        <span className="bg-slate-200 text-slate-600 w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold shrink-0">1</span>
                        <span>Tekan butang menu <span className="font-bold inline-flex items-center gap-1"><MoreVertical size={14}/> (3 titik)</span> di bucu atas.</span>
                     </div>
                     <div className="flex items-start gap-3 text-sm text-slate-700">
                        <span className="bg-slate-200 text-slate-600 w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold shrink-0">2</span>
                        <span>Pilih <span className="font-bold">"Install App"</span> atau <span className="font-bold">"Add to Home Screen"</span>.</span>
                     </div>
                   </>
                 )}
              </div>

              <button 
                onClick={() => setShowInstallModal(false)}
                className="w-full py-3 bg-brand-600 text-white font-bold rounded-xl hover:bg-brand-700"
              >
                Faham
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};