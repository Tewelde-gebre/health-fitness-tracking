import React from 'react';
import {
    LayoutDashboard,
    User,
    Dumbbell,
    Settings,
    History,
    LogOut
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/cn';

const SidebarItem = ({ icon: Icon, label, active, onClick }) => (
    <button
        onClick={onClick}
        className={cn(
            "flex items-center gap-4 w-full p-3 rounded-xl transition-all duration-200 group",
            active
                ? "bg-[#b0f2e1] text-black shadow-lg"
                : "text-gray-400 hover:bg-[#1a1c24] hover:text-white"
        )}
    >
        <Icon className={cn("w-5 h-5", active ? "text-black" : "group-hover:scale-110 transition-transform")} />
        <span className="font-medium text-sm">{label}</span>
    </button>
);

const Sidebar = ({ onClose }) => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        { icon: User, label: 'Profile', path: '/profile' },
        { icon: Dumbbell, label: 'Exercise', path: '/exercise' },
        { icon: Settings, label: 'Settings', path: '/settings' },
        { icon: History, label: 'History', path: '/history' },
    ];

    const handleNavigation = (path) => {
        navigate(path);
        if (window.innerWidth < 1024) {
            onClose?.();
        }
    };

    return (
        <aside className="w-64 bg-[#0d0f14] h-screen flex flex-col p-6 sticky top-0 border-r border-gray-800/50">
            <div className="flex items-center justify-between mb-12">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-tr from-[#b0f2e1] to-blue-400 rounded-lg flex items-center justify-center">
                        <div className="w-4 h-4 bg-white/20 rounded-full blur-[2px]" />
                    </div>
                    <h1 className="text-white font-bold text-xl tracking-tight">Fitness App</h1>
                </div>

                {/* Mobile Close Button */}
                <button
                    onClick={onClose}
                    className="lg:hidden p-2 text-gray-500 hover:text-white transition-colors"
                >
                    <X className="w-6 h-6" />
                </button>
            </div>

            <nav className="flex-1 flex flex-col gap-3">
                {menuItems.map((item) => (
                    <SidebarItem
                        key={item.label}
                        icon={item.icon}
                        label={item.label}
                        active={location.pathname === item.path}
                        onClick={() => handleNavigation(item.path)}
                    />
                ))}
            </nav>

            <div className="mt-auto">
                <SidebarItem
                    icon={LogOut}
                    label="Signout"
                    onClick={() => {
                        logout();
                        onClose?.();
                    }}
                />
            </div>
        </aside>
    );
};

export default Sidebar;
