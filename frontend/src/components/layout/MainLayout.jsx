import React, { useState } from 'react';
import Sidebar from '../common/Sidebar';
import ProfilePanel from '../profile/ProfilePanel';
import { Menu, X } from 'lucide-react';
import { cn } from '../../utils/cn';

const MainLayout = ({ children }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
    const closeSidebar = () => setIsSidebarOpen(false);

    return (
        <div className="flex min-h-screen bg-[#0d0f14] relative overflow-x-hidden">
            {/* Mobile Hamburger Button */}
            <button
                onClick={toggleSidebar}
                className="lg:hidden fixed top-6 left-6 z-50 p-3 bg-[#1a1c24] border border-gray-800 rounded-xl text-white hover:bg-[#252833] transition-all shadow-lg"
            >
                {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            {/* Backdrop for mobile */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
                    onClick={closeSidebar}
                />
            )}

            {/* Sidebar */}
            <div className={cn(
                "fixed inset-y-0 left-0 z-40 transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 bg-[#0d0f14]",
                isSidebarOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <Sidebar onClose={closeSidebar} />
            </div>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col min-w-0">
                <div className="flex-1 lg:p-10 p-6 pt-24 lg:pt-10">
                    {children}
                </div>
            </main>

            {/* Right Panel - Hidden on smaller screens for now, or could be toggleable too */}
            <div className="hidden xl:block">
                <ProfilePanel />
            </div>
        </div>
    );
};

export default MainLayout;
