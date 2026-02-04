import React, { useState } from 'react';
import {
    LayoutDashboard,
    Calendar,
    BookOpen,
    Settings,
    LogOut,
    Menu,
    X,
    User,
    Bell
} from 'lucide-react';

const DashboardLayout = ({ children, title, showTitle = true, logoSize = "h-12" }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

    const menuItems = [];

    return (
        <div className="min-h-screen bg-gray-50 flex font-sans text-gray-900">
            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Content Scroll Area */}
                <div className="flex-1 overflow-auto p-4 md:p-8">
                    <div className="max-w-7xl mx-auto">
                        {/* Optional Title */}
                        {showTitle && (
                            <div className="mb-8">
                                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{title}</h1>
                            </div>
                        )}

                        {children}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default DashboardLayout;
