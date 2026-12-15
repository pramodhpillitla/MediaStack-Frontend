import { useState } from "react";
import { Camera, ImagePlus, Loader2 } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import {
    changePassword,
    updateAccountDetails,
    updateUserAvatar,
    updateUserCoverImage,
} from "../api/auth.api";
import { getErrorMessage } from "../utils/formatters";

export default function Settings() {
    const { user, setUser } = useAuth();

    // Account details
    const [fullName, setFullName] = useState(user?.fullName || "");
    const [email, setEmail] = useState(user?.email || "");
    const [isSavingProfile, setIsSavingProfile] = useState(false);

    // Media updates
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
    const [isUploadingCover, setIsUploadingCover] = useState(false);

    // Password change
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isChangingPassword, setIsChangingPassword] = useState(false);

    const [feedback, setFeedback] = useState({ type: "", text: "" });

    const handleProfileSubmit = async (event) => {
        event.preventDefault();
        setFeedback({ type: "", text: "" });

        if (!fullName.trim() || !email.trim()) {
            setFeedback({ type: "error", text: "Full name and email are required." });
            return;
        }

        setIsSavingProfile(true);
        try {
            const updatedUser = await updateAccountDetails({
                fullName: fullName.trim(),
                email: email.trim(),
            });
            setUser(updatedUser);
            setFeedback({ type: "success", text: "Account details updated." });
        } catch (err) {
            setFeedback({
                type: "error",
                text: getErrorMessage(err, "Failed to update account details."),
            });
        } finally {
            setIsSavingProfile(false);
        }
    };

    const handleAvatarChange = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setFeedback({ type: "", text: "" });
        setIsUploadingAvatar(true);
        try {
            const updatedUser = await updateUserAvatar(file);
            setUser(updatedUser);
            setFeedback({ type: "success", text: "Avatar updated successfully." });
        } catch (err) {
            setFeedback({
                type: "error",
                text: getErrorMessage(err, "Failed to update avatar."),
            });
        } finally {
            setIsUploadingAvatar(false);
            event.target.value = "";
        }
    };

    const handleCoverChange = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setFeedback({ type: "", text: "" });
        setIsUploadingCover(true);
        try {
            const updatedUser = await updateUserCoverImage(file);
            setUser(updatedUser);
            setFeedback({ type: "success", text: "Cover image updated successfully." });
        } catch (err) {
            setFeedback({
                type: "error",
                text: getErrorMessage(err, "Failed to update cover image."),
            });
        } finally {
            setIsUploadingCover(false);
            event.target.value = "";
        }
    };

    const handlePasswordSubmit = async (event) => {
        event.preventDefault();
        setFeedback({ type: "", text: "" });

        if (!oldPassword || !newPassword) {
            setFeedback({ type: "error", text: "Please enter both old and new passwords." });
            return;
        }

        if (newPassword !== confirmPassword) {
            setFeedback({ type: "error", text: "New passwords do not match." });
            return;
        }

        setIsChangingPassword(true);
        try {
            await changePassword({ oldPassword, newPassword });
            setOldPassword("");
            setNewPassword("");
            setConfirmPassword("");
            setFeedback({ type: "success", text: "Password changed successfully." });
        } catch (err) {
            setFeedback({
                type: "error",
                text: getErrorMessage(err, "Failed to change password."),
            });
        } finally {
            setIsChangingPassword(false);
        }
    };

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-white">Channel settings</h1>
                <p className="mt-1 text-sm text-zinc-400">
                    Update your branding, profile details, and password
                </p>
            </div>

            {feedback.text && (
                <div
                    className={`rounded-xl border px-4 py-3 text-sm ${
                        feedback.type === "success"
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                            : "border-red-500/30 bg-red-500/10 text-red-300"
                    }`}
                >
                    {feedback.text}
                </div>
            )}

            {/* Avatar & Cover Banner */}
            <section className="rounded-2xl border border-zinc-800 bg-[#161616] p-6">
                <h2 className="mb-4 text-base font-semibold text-white">Channel images</h2>

                <div className="relative mb-12">
                    <div className="relative h-36 w-full overflow-hidden rounded-xl border border-zinc-800 bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-900 sm:h-44">
                        {user?.coverImage && (
                            <img
                                src={user.coverImage}
                                alt="Cover banner"
                                className="h-full w-full object-cover"
                            />
                        )}
                        <label
                            htmlFor="settings-cover"
                            className="absolute right-3 top-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-black/70 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur transition hover:bg-black"
                        >
                            {isUploadingCover ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                                <ImagePlus className="h-3.5 w-3.5" />
                            )}
                            Change cover
                            <input
                                id="settings-cover"
                                type="file"
                                accept="image/*"
                                disabled={isUploadingCover}
                                onChange={handleCoverChange}
                                className="hidden"
                            />
                        </label>
                    </div>

                    <label
                        htmlFor="settings-avatar"
                        title="Change avatar"
                        className="group absolute -bottom-9 left-5 flex h-20 w-20 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-[#161616] bg-zinc-800 ring-2 ring-zinc-700"
                    >
                        {user?.avatar && (
                            <img
                                src={user.avatar}
                                alt={user.username}
                                className="h-full w-full object-cover"
                            />
                        )}
                        <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-white opacity-0 transition group-hover:opacity-100">
                            {isUploadingAvatar ? (
                                <Loader2 className="h-5 w-5 animate-spin" />
                            ) : (
                                <Camera className="h-5 w-5" />
                            )}
                        </span>
                        <input
                            id="settings-avatar"
                            type="file"
                            accept="image/*"
                            disabled={isUploadingAvatar}
                            onChange={handleAvatarChange}
                            className="hidden"
                        />
                    </label>
                </div>
            </section>

            {/* Profile Info */}
            <section className="rounded-2xl border border-zinc-800 bg-[#161616] p-6">
                <h2 className="mb-4 text-base font-semibold text-white">Account details</h2>
                <form onSubmit={handleProfileSubmit} className="space-y-4">
                    <div>
                        <label
                            htmlFor="settings-fullName"
                            className="mb-1.5 block text-sm font-medium text-zinc-300"
                        >
                            Full name
                        </label>
                        <input
                            id="settings-fullName"
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="h-11 w-full rounded-xl border border-zinc-700 bg-[#0f0f0f] px-3.5 text-sm text-zinc-100 focus:border-blue-500 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="settings-email"
                            className="mb-1.5 block text-sm font-medium text-zinc-300"
                        >
                            Email
                        </label>
                        <input
                            id="settings-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="h-11 w-full rounded-xl border border-zinc-700 bg-[#0f0f0f] px-3.5 text-sm text-zinc-100 focus:border-blue-500 focus:outline-none"
                        />
                    </div>

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={isSavingProfile}
                            className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60"
                        >
                            {isSavingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
                            Save profile
                        </button>
                    </div>
                </form>
            </section>

            {/* Change Password */}
            <section className="rounded-2xl border border-zinc-800 bg-[#161616] p-6">
                <h2 className="mb-4 text-base font-semibold text-white">Change password</h2>
                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                    <div>
                        <label
                            htmlFor="settings-oldPassword"
                            className="mb-1.5 block text-sm font-medium text-zinc-300"
                        >
                            Current password
                        </label>
                        <input
                            id="settings-oldPassword"
                            type="password"
                            value={oldPassword}
                            onChange={(e) => setOldPassword(e.target.value)}
                            className="h-11 w-full rounded-xl border border-zinc-700 bg-[#0f0f0f] px-3.5 text-sm text-zinc-100 focus:border-blue-500 focus:outline-none"
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label
                                htmlFor="settings-newPassword"
                                className="mb-1.5 block text-sm font-medium text-zinc-300"
                            >
                                New password
                            </label>
                            <input
                                id="settings-newPassword"
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="h-11 w-full rounded-xl border border-zinc-700 bg-[#0f0f0f] px-3.5 text-sm text-zinc-100 focus:border-blue-500 focus:outline-none"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="settings-confirmPassword"
                                className="mb-1.5 block text-sm font-medium text-zinc-300"
                            >
                                Confirm new password
                            </label>
                            <input
                                id="settings-confirmPassword"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="h-11 w-full rounded-xl border border-zinc-700 bg-[#0f0f0f] px-3.5 text-sm text-zinc-100 focus:border-blue-500 focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={isChangingPassword}
                            className="inline-flex items-center gap-2 rounded-full bg-zinc-800 px-5 py-2 text-sm font-semibold text-white transition hover:bg-zinc-700 disabled:opacity-60"
                        >
                            {isChangingPassword && <Loader2 className="h-4 w-4 animate-spin" />}
                            Update password
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}
