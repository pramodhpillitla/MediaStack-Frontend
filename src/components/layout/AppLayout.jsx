import { useState } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

export default function AppLayout() {
    const [isDesktopExpanded, setIsDesktopExpanded] = useState(true);
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const handleToggleSidebar = () => {
        if (window.innerWidth >= 1024) {
            setIsDesktopExpanded((prev) => !prev);
        } else {
            setIsMobileOpen((prev) => !prev);
        }
    };

    return (
        <div className="min-h-screen bg-[#0f0f0f] text-zinc-100">
            <Navbar onToggleSidebar={handleToggleSidebar} />
            <div className="flex">
                <Sidebar
                    isDesktopExpanded={isDesktopExpanded}
                    isMobileOpen={isMobileOpen}
                    onCloseMobile={() => setIsMobileOpen(false)}
                />
                <main className="min-w-0 flex-1 px-4 py-6 sm:px-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
