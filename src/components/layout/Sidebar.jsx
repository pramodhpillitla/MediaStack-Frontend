import { Link, NavLink } from "react-router-dom";
import { Film, Home, Settings, Upload, User, Users } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

function SidebarLink({ to, icon, label, isExpanded, onNavigate }) {
    const Icon = icon;
    return (
        <NavLink
            to={to}
            end={to === "/"}
            onClick={onNavigate}
            title={!isExpanded ? label : undefined}
            className={({ isActive }) =>
                `flex items-center rounded-xl transition ${
                    isExpanded ? "gap-4 px-3.5 py-2.5" : "flex-col justify-center gap-1 px-2 py-3"
                } ${
                    isActive
                        ? "bg-zinc-800 font-medium text-white"
                        : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-100"
                }`
            }
        >
            <Icon className="h-5 w-5 shrink-0" />
            <span className={isExpanded ? "truncate text-sm" : "truncate text-[10px]"}>
                {label}
            </span>
        </NavLink>
    );
}

export default function Sidebar({
    isDesktopExpanded,
    isMobileOpen,
    onCloseMobile,
}) {
    const { user } = useAuth();

    const navItems = [
        { to: "/", icon: Home, label: "Home" },
        { to: "/subscriptions", icon: Users, label: "Subscriptions" },
    ];

    const creatorItems = user
        ? [
              { to: `/c/${user.username}`, icon: User, label: "Your channel" },
              { to: "/studio", icon: Film, label: "Studio" },
              { to: "/upload", icon: Upload, label: "Upload" },
              { to: "/settings", icon: Settings, label: "Settings" },
          ]
        : [];

    const renderContent = (isExpanded, onNavigate) => (
        <nav className="flex h-full flex-col gap-1 p-2.5">
            <div className="space-y-1">
                {navItems.map((item) => (
                    <SidebarLink
                        key={item.to}
                        to={item.to}
                        icon={item.icon}
                        label={item.label}
                        isExpanded={isExpanded}
                        onNavigate={onNavigate}
                    />
                ))}
            </div>

            {creatorItems.length > 0 && (
                <>
                    <div className="my-2 border-t border-zinc-800/80" />
                    {isExpanded && (
                        <p className="px-3.5 pb-1 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                            You
                        </p>
                    )}
                    <div className="space-y-1">
                        {creatorItems.map((item) => (
                            <SidebarLink
                                key={item.to}
                                to={item.to}
                                icon={item.icon}
                                label={item.label}
                                isExpanded={isExpanded}
                                onNavigate={onNavigate}
                            />
                        ))}
                    </div>
                </>
            )}

            {!user && isExpanded && (
                <>
                    <div className="my-2 border-t border-zinc-800/80" />
                    <div className="rounded-xl border border-zinc-800 bg-[#161616] p-3.5 text-xs text-zinc-400">
                        <p className="mb-2.5 leading-relaxed">
                            Sign in to like videos, comment, upload, and subscribe to channels.
                        </p>
                        <Link
                            to="/login"
                            onClick={onNavigate}
                            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 px-3 py-1.5 text-xs font-medium text-blue-400 hover:bg-blue-500/10"
                        >
                            <User className="h-3.5 w-3.5" />
                            Sign in
                        </Link>
                    </div>
                </>
            )}
        </nav>
    );

    return (
        <>
            {/* Desktop Sidebar */}
            <aside
                className={`sticky top-16 hidden h-[calc(100vh-4rem)] shrink-0 border-r border-zinc-800/80 bg-[#0f0f0f] transition-all duration-200 lg:block ${
                    isDesktopExpanded ? "w-60" : "w-[74px]"
                }`}
            >
                {renderContent(isDesktopExpanded, undefined)}
            </aside>

            {/* Mobile Drawer Overlay */}
            {isMobileOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div
                        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
                        onClick={onCloseMobile}
                    />
                    <aside className="relative z-10 h-full w-64 border-r border-zinc-800 bg-[#0f0f0f] pt-2">
                        {renderContent(true, onCloseMobile)}
                    </aside>
                </div>
            )}
        </>
    );
}
