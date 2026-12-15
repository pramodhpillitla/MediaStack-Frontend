import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ExternalLink, Film, Pencil, Plus, Trash2 } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { deleteVideo, getVideosByUser } from "../api/video.api";
import { formatDuration, formatViews, getErrorMessage, timeAgo } from "../utils/formatters";
import EmptyState from "../components/common/EmptyState";
import Pagination from "../components/common/Pagination";
import ConfirmModal from "../components/common/ConfirmModal";
import EditVideoModal from "../components/video/EditVideoModal";

function StudioContent({ userId, page, onPageChange }) {
    const [videos, setVideos] = useState([]);
    const [totalPages, setTotalPages] = useState(1);
    const [totalVideos, setTotalVideos] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    const [editingVideo, setEditingVideo] = useState(null);
    const [deletingVideo, setDeletingVideo] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const fetchMyVideos = async () => {
            try {
                const res = await getVideosByUser(userId, { page, limit: 10 });
                if (!isMounted) return;
                setVideos(res.videos || []);
                setTotalPages(res.totalPages || 1);
                setTotalVideos(res.totalVideos || 0);
            } catch (err) {
                if (isMounted) {
                    setError(getErrorMessage(err, "Failed to load your videos."));
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        fetchMyVideos();

        return () => {
            isMounted = false;
        };
    }, [userId, page]);

    const handleVideoUpdated = (updatedVideo) => {
        setVideos((prev) =>
            prev.map((item) =>
                item._id === updatedVideo._id
                    ? { ...item, ...updatedVideo }
                    : item
            )
        );
    };

    const handleConfirmDelete = async () => {
        if (!deletingVideo || isDeleting) return;
        setIsDeleting(true);
        setError("");
        try {
            await deleteVideo(deletingVideo._id);
            setVideos((prev) => prev.filter((item) => item._id !== deletingVideo._id));
            setTotalVideos((prev) => Math.max(0, prev - 1));
            setDeletingVideo(null);
        } catch (err) {
            setError(getErrorMessage(err, "Failed to delete video."));
        } finally {
            setIsDeleting(false);
        }
    };

    const pageViews = videos.reduce((acc, item) => acc + (item.views || 0), 0);

    return (
        <div className="mx-auto max-w-6xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Creator Studio</h1>
                    <p className="mt-1 text-sm text-zinc-400">
                        Manage your uploaded videos, thumbnails, and metadata
                    </p>
                </div>

                <Link
                    to="/upload"
                    className="inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-500"
                >
                    <Plus className="h-4 w-4" />
                    Upload video
                </Link>
            </div>

            {/* Stats Summary */}
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-zinc-800 bg-[#161616] p-5">
                    <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                        Total Videos
                    </p>
                    <p className="mt-2 text-3xl font-bold text-white">
                        {isLoading ? "—" : totalVideos}
                    </p>
                </div>
                <div className="rounded-2xl border border-zinc-800 bg-[#161616] p-5">
                    <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                        Views (This Page)
                    </p>
                    <p className="mt-2 text-3xl font-bold text-white">
                        {isLoading ? "—" : formatViews(pageViews)}
                    </p>
                </div>
            </div>

            {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    {error}
                </div>
            )}

            {isLoading ? (
                <div className="space-y-3">
                    {Array.from({ length: 4 }).map((_, idx) => (
                        <div
                            key={idx}
                            className="h-24 animate-pulse rounded-2xl border border-zinc-800 bg-[#161616]"
                        />
                    ))}
                </div>
            ) : videos.length === 0 ? (
                <EmptyState
                    icon={Film}
                    title="No videos yet"
                    description="Upload your first video to manage it here."
                    actionLabel="Upload video"
                    actionTo="/upload"
                />
            ) : (
                <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#161616]">
                    <div className="divide-y divide-zinc-800/80">
                        {videos.map((video) => (
                            <div
                                key={video._id}
                                className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
                            >
                                <div className="flex min-w-0 items-center gap-4">
                                    <Link
                                        to={`/watch/${video._id}`}
                                        className="relative aspect-video w-36 shrink-0 overflow-hidden rounded-lg bg-zinc-900"
                                    >
                                        <img
                                            src={video.thumbnail}
                                            alt={video.title}
                                            className="h-full w-full object-cover"
                                        />
                                        {video.duration !== undefined && video.duration !== null && (
                                            <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 py-0.5 text-[10px] font-medium text-white">
                                                {formatDuration(video.duration)}
                                            </span>
                                        )}
                                    </Link>

                                    <div className="min-w-0">
                                        <Link
                                            to={`/watch/${video._id}`}
                                            className="line-clamp-1 font-semibold text-zinc-100 hover:text-white"
                                        >
                                            {video.title}
                                        </Link>
                                        <p className="mt-1 line-clamp-1 text-xs text-zinc-400">
                                            {video.description}
                                        </p>
                                        <p className="mt-1.5 text-xs text-zinc-500">
                                            {formatViews(video.views)} views • {video.likes || 0} likes •{" "}
                                            {timeAgo(video.createdAt)}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-2">
                                    <Link
                                        to={`/watch/${video._id}`}
                                        title="Watch video"
                                        className="rounded-lg border border-zinc-700 p-2 text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
                                    >
                                        <ExternalLink className="h-4 w-4" />
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => setEditingVideo(video)}
                                        title="Edit video"
                                        className="rounded-lg border border-zinc-700 p-2 text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
                                    >
                                        <Pencil className="h-4 w-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setDeletingVideo(video)}
                                        title="Delete video"
                                        className="rounded-lg border border-zinc-700 p-2 text-zinc-300 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {!isLoading && (
                <Pagination
                    currentPage={page}
                    totalPages={totalPages}
                    onPageChange={onPageChange}
                />
            )}

            {editingVideo && (
                <EditVideoModal
                    video={editingVideo}
                    onClose={() => setEditingVideo(null)}
                    onUpdated={handleVideoUpdated}
                />
            )}

            <ConfirmModal
                isOpen={Boolean(deletingVideo)}
                title="Delete video"
                message={`Are you sure you want to permanently delete "${deletingVideo?.title}"? This removes the video and thumbnail from Cloudinary.`}
                confirmLabel="Delete"
                isConfirming={isDeleting}
                onConfirm={handleConfirmDelete}
                onCancel={() => setDeletingVideo(null)}
            />
        </div>
    );
}

export default function Studio() {
    const { user } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);

    const handlePageChange = (nextPage) => {
        const nextParams = new URLSearchParams(searchParams);
        if (nextPage <= 1) {
            nextParams.delete("page");
        } else {
            nextParams.set("page", String(nextPage));
        }
        setSearchParams(nextParams);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <StudioContent
            key={`${user._id}-${page}`}
            userId={user._id}
            page={page}
            onPageChange={handlePageChange}
        />
    );
}
