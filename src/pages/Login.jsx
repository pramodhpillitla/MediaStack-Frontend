import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2, PlaySquare } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../utils/formatters";

export default function Login() {
    const { user, isAuthLoading, login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const redirectTo = location.state?.from?.pathname || "/";
    const successNotice = location.state?.notice || "";

    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!isAuthLoading && user) {
        return <Navigate to={redirectTo} replace />;
    }

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        const trimmedIdentifier = identifier.trim();
        if (!trimmedIdentifier || !password) {
            setError("Please enter your username or email and password.");
            return;
        }

        const payload = trimmedIdentifier.includes("@")
            ? { email: trimmedIdentifier.toLowerCase(), password }
            : { username: trimmedIdentifier.toLowerCase(), password };

        setIsSubmitting(true);
        try {
            await login(payload);
            navigate(redirectTo, { replace: true });
        } catch (err) {
            setError(getErrorMessage(err, "Failed to sign in. Please try again."));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#0f0f0f] px-4 py-12">
            <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#161616] p-6 sm:p-8 shadow-2xl">
                <div className="mb-6 flex flex-col items-center text-center">
                    <Link to="/" className="mb-3 flex items-center gap-2 text-xl font-bold text-white">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-600">
                            <PlaySquare className="h-5 w-5" />
                        </span>
                        MediaStack
                    </Link>
                    <h1 className="text-xl font-semibold text-white">Sign in to your account</h1>
                    <p className="mt-1 text-sm text-zinc-400">
                        Welcome back — continue watching and creating
                    </p>
                </div>

                {successNotice && (
                    <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                        {successNotice}
                    </div>
                )}

                {error && (
                    <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label
                            htmlFor="identifier"
                            className="mb-1.5 block text-sm font-medium text-zinc-300"
                        >
                            Username or Email
                        </label>
                        <input
                            id="identifier"
                            type="text"
                            autoComplete="username"
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            placeholder="e.g. johndoe or john@example.com"
                            className="h-11 w-full rounded-xl border border-zinc-700 bg-[#0f0f0f] px-3.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="password"
                            className="mb-1.5 block text-sm font-medium text-zinc-300"
                        >
                            Password
                        </label>
                        <div className="relative">
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                className="h-11 w-full rounded-xl border border-zinc-700 bg-[#0f0f0f] pl-3.5 pr-10 text-sm text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-zinc-400 hover:text-zinc-200"
                            >
                                {showPassword ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-red-600 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Signing in...
                            </>
                        ) : (
                            "Sign in"
                        )}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-zinc-400">
                    New to MediaStack?{" "}
                    <Link to="/register" className="font-medium text-blue-400 hover:text-blue-300">
                        Create an account
                    </Link>
                </p>
            </div>
        </div>
    );
}
