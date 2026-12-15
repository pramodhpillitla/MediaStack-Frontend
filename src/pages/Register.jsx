import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Camera, Eye, EyeOff, ImagePlus, Loader2, PlaySquare } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../utils/formatters";

export default function Register() {
    const { user, isAuthLoading, register } = useAuth();
    const navigate = useNavigate();

    const [fullName, setFullName] = useState("");
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [avatarFile, setAvatarFile] = useState(null);
    const [coverFile, setCoverFile] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState("");
    const [coverPreview, setCoverPreview] = useState("");

    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        return () => {
            if (avatarPreview) URL.revokeObjectURL(avatarPreview);
        };
    }, [avatarPreview]);

    useEffect(() => {
        return () => {
            if (coverPreview) URL.revokeObjectURL(coverPreview);
        };
    }, [coverPreview]);

    if (!isAuthLoading && user) {
        return <Navigate to="/" replace />;
    }

    const handleAvatarChange = (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        if (avatarPreview) URL.revokeObjectURL(avatarPreview);
        setAvatarFile(file);
        setAvatarPreview(URL.createObjectURL(file));
    };

    const handleCoverChange = (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        if (coverPreview) URL.revokeObjectURL(coverPreview);
        setCoverFile(file);
        setCoverPreview(URL.createObjectURL(file));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (!fullName.trim() || !username.trim() || !email.trim() || !password) {
            setError("All text fields are required.");
            return;
        }

        if (!avatarFile) {
            setError("Please choose a profile avatar image.");
            return;
        }

        const formData = new FormData();
        formData.append("fullName", fullName.trim());
        formData.append("username", username.trim().toLowerCase());
        formData.append("email", email.trim().toLowerCase());
        formData.append("password", password);
        formData.append("avatar", avatarFile);
        if (coverFile) {
            formData.append("coverImage", coverFile);
        }

        setIsSubmitting(true);
        try {
            await register(formData);
            navigate("/login", {
                replace: true,
                state: { notice: "Account created successfully! Sign in to continue." },
            });
        } catch (err) {
            setError(getErrorMessage(err, "Registration failed. Please try again."));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#0f0f0f] px-4 py-10">
            <div className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-[#161616] p-6 sm:p-8 shadow-2xl">
                <div className="mb-6 flex flex-col items-center text-center">
                    <Link to="/" className="mb-3 flex items-center gap-2 text-xl font-bold text-white">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-600">
                            <PlaySquare className="h-5 w-5" />
                        </span>
                        MediaStack
                    </Link>
                    <h1 className="text-xl font-semibold text-white">Create your channel</h1>
                    <p className="mt-1 text-sm text-zinc-400">
                        Set up your profile, avatar, and optional cover banner
                    </p>
                </div>

                {error && (
                    <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Cover & Avatar Picker */}
                    <div className="relative mb-10">
                        <label
                            htmlFor="coverImage"
                            className="group relative flex h-28 w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-zinc-700 bg-[#0f0f0f] transition hover:border-zinc-500"
                        >
                            {coverPreview ? (
                                <img
                                    src={coverPreview}
                                    alt="Cover preview"
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="flex items-center gap-2 text-xs text-zinc-400 group-hover:text-zinc-200">
                                    <ImagePlus className="h-4 w-4" />
                                    <span>Add cover banner (optional)</span>
                                </div>
                            )}
                            <input
                                id="coverImage"
                                type="file"
                                accept="image/*"
                                onChange={handleCoverChange}
                                className="hidden"
                            />
                        </label>

                        <label
                            htmlFor="avatar"
                            title="Upload avatar (required)"
                            className="absolute -bottom-8 left-5 flex h-16 w-16 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-[#161616] bg-zinc-800 ring-2 ring-zinc-700 transition hover:ring-blue-500"
                        >
                            {avatarPreview ? (
                                <img
                                    src={avatarPreview}
                                    alt="Avatar preview"
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="flex flex-col items-center text-[10px] text-zinc-300">
                                    <Camera className="h-4 w-4" />
                                    <span>Avatar*</span>
                                </div>
                            )}
                            <input
                                id="avatar"
                                type="file"
                                accept="image/*"
                                onChange={handleAvatarChange}
                                className="hidden"
                            />
                        </label>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label
                                htmlFor="fullName"
                                className="mb-1.5 block text-sm font-medium text-zinc-300"
                            >
                                Full Name
                            </label>
                            <input
                                id="fullName"
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                placeholder="John Doe"
                                className="h-11 w-full rounded-xl border border-zinc-700 bg-[#0f0f0f] px-3.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="username"
                                className="mb-1.5 block text-sm font-medium text-zinc-300"
                            >
                                Username
                            </label>
                            <input
                                id="username"
                                type="text"
                                autoComplete="username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="johndoe"
                                className="h-11 w-full rounded-xl border border-zinc-700 bg-[#0f0f0f] px-3.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="email"
                            className="mb-1.5 block text-sm font-medium text-zinc-300"
                        >
                            Email
                        </label>
                        <input
                            id="email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="john@example.com"
                            className="h-11 w-full rounded-xl border border-zinc-700 bg-[#0f0f0f] px-3.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="reg-password"
                            className="mb-1.5 block text-sm font-medium text-zinc-300"
                        >
                            Password
                        </label>
                        <div className="relative">
                            <input
                                id="reg-password"
                                type={showPassword ? "text" : "password"}
                                autoComplete="new-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Create a strong password"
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
                                Creating account...
                            </>
                        ) : (
                            "Create account"
                        )}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-zinc-400">
                    Already have an account?{" "}
                    <Link to="/login" className="font-medium text-blue-400 hover:text-blue-300">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}
