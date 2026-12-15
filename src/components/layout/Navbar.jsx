import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
    Film,
    LogOut,
    Menu,
    PlaySquare,
    Plus,
    Search,
    Settings,
    User,
    X,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

function SearchBar({ initialQuery }) {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState(initialQuery);

    const handleSearchSubmit = (event) => {
        event.preventDefault();
        const trimmed = searchTerm.trim();
        if (trimmed) {
            navigate(`/?q=${encodeURIComponent(trimmed)}`);
        } else {
            navigate("/");
        }
    };

    const handleClearSearch = () => {
        setSearchTerm("");
        if (initialQuery) {
            navigate("/");
        }
    };

    return (
        <form
            onSubmit={handleSearchSubmit}
            className="flex max-w-xl flex-1 items-center"
        >
            <div className="relative flex w-full items-center">
                <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search videos..."
                    className="h-10 w-full rounded-l-full border border-zinc-700 bg-[#121212] pl-4 pr-9 text-sm text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
                />
                {searchTerm && (
                    <button
                        type="button"
                        onClick={handleClearSearch}
                        aria-label="Clear search"
                        className="absolute right-2 rounded-full p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                    >
                        <X className="h-4 w-4" />
                    </button>
                )}
            </div>
            <button
                type="submit"
                aria-label="Search"
                className="flex h-10 items-center justify-center rounded-r-full border border-l-0 border-zinc-700 bg-zinc-800 px-4 text-zinc-200 transition hover:bg-zinc-700"
            >
                <Search className="h-4 w-4" />
            </button>
        </form>
    );
}

export default function Navbar({ onToggleSidebar }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const urlQuery = searchParams.get("q") || "";

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        if (!isMenuOpen) return;

        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsMenuOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setIsMenuOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isMenuOpen]);

    const handleLogout = async () => {
        setIsMenuOpen(false);
        await logout();
        navigate("/");
    };

    return (
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b border-zinc-800/80 bg-[#0f0f0f]/95 px-4 backdrop-blur">
            {/* Left: Sidebar Toggle & Brand */}
            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={onToggleSidebar}
                    aria-label="Toggle navigation"
                    className="rounded-full p-2 text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
                >
                    <Menu className="h-5 w-5" />
                </button>

                <Link
                    to="/"
                    className="flex items-center gap-2 text-lg font-bold tracking-tight text-white"
                >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600 text-white">
                        <PlaySquare className="h-4 w-4" />
                    </span>
                    <span className="hidden sm:inline">MediaStack</span>
                </Link>
            </div>

            {/* Center: Search Bar */}
            <SearchBar key={urlQuery} initialQuery={urlQuery} />

            {/* Right: Upload & User Menu */}
            <div className="flex items-center gap-2 sm:gap-3">
                {user ? (
                    <>
                        <Link
                            to="/upload"
                            className="flex items-center gap-1.5 rounded-full bg-zinc-800 px-3.5 py-2 text-sm font-medium text-zinc-100 transition hover:bg-zinc-700"
                        >
                            <Plus className="h-4 w-4" />
                            <span className="hidden sm:inline">Upload</span>
                        </Link>

                        <div className="relative" ref={menuRef}>
                            <button
                                type="button"
                                onClick={() => setIsMenuOpen((prev) => !prev)}
                                aria-label="Account menu"
                                className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-zinc-700 bg-zinc-800 transition hover:border-zinc-500"
                            >
                                {user.avatar ? (
                                    <img
                                        src={user.avatar}
                                        alt={user.username}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <User className="h-4 w-4 text-zinc-300" />
                                )}
                            </button>

                            {isMenuOpen && (
                                <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-zinc-800 bg-[#181818] py-1.5 shadow-xl">
                                    <div className="border-b border-zinc-800 px-4 py-2.5">
                                        <p className="truncate text-sm font-semibold text-white">
                                            {user.fullName}
                                        </p>
                                        <p className="truncate text-xs text-zinc-400">
                                            @{user.username}
                                        </p>
                                    </div>

                                    <Link
                                        to={`/c/${user.username}`}
                                        onClick={() => setIsMenuOpen(false)}
                                        className="flex items-center gap-3 px-4 py-2 text-sm text-zinc-200 hover:bg-zinc-800"
                                    >
                                        <User className="h-4 w-4 text-zinc-400" />
                                        Your channel
                                    </Link>
                                    <Link
                                        to="/studio"
                                        onClick={() => setIsMenuOpen(false)}
                                        className="flex items-center gap-3 px-4 py-2 text-sm text-zinc-200 hover:bg-zinc-800"
                                    >
                                        <Film className="h-4 w-4 text-zinc-400" />
                                        Creator Studio
                                    </Link>
                                    <Link
                                        to="/settings"
                                        onClick={() => setIsMenuOpen(false)}
                                        className="flex items-center gap-3 px-4 py-2 text-sm text-zinc-200 hover:bg-zinc-800"
                                    >
                                        <Settings className="h-4 w-4 text-zinc-400" />
                                        Settings
                                    </Link>

                                    <div className="my-1 border-t border-zinc-800" />

                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-red-400 hover:bg-zinc-800"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        Sign out
                                    </button>
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <Link
                        to="/login"
                        className="flex items-center gap-2 rounded-full border border-zinc-700 px-3.5 py-1.5 text-sm font-medium text-blue-400 transition hover:border-blue-500/40 hover:bg-blue-500/10"
                    >
                        <User className="h-4 w-4" />
                        <span>Sign in</span>
                    </Link>
                )}
            </div>
        </header>
    );
}
