import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { Film, ThumbsUp, User } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { getAllVideos, getVideoById } from "../api/video.api";
import { getVideoLikes, likeVideo, unlikeVideo } from "../api/like.api";
import { getChannelProfile } from "../api/auth.api";
import { formatDuration, formatViews, getErrorMessage, timeAgo } from "../utils/formatters";
import SubscribeButton from "../components/channel/SubscribeButton";
import CommentSection from "../components/comments/CommentSection";
import EmptyState from "../components/common/EmptyState";

function WatchContent({ videoId }) {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [video, setVideo] = useState(null);
    const [likeState, setLikeState] = useState({ totalLikes: 0, isLiked: false });
    const [channelStats, setChannelStats] = useState({
        subscribersCount: 0,
        isSubscribed: false,
    });
    const [upNext, setUpNext] = useState([]);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [isLiking, setIsLiking] = useState(false);
    const [isDescExpanded, setIsDescExpanded] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const loadWatchData = async () => {
            try {
                const [videoData, likesData, recentData] = await Promise.all([
                    getVideoById(videoId),
                    getVideoLikes(videoId),
                    getAllVideos({ page: 1, limit: 8 }),
                ]);

                if (!isMounted) return;
                setVideo(videoData);
                setLikeState({
                    totalLikes: likesData.totalLikes ?? 0,
                    isLiked: Boolean(likesData.isLiked),
                });
                setUpNext(
                    (recentData.videos || []).filter((item) => item._id !== videoId)
                );

                if (videoData?.owner?.username) {
                    try {
                        const channel = await getChannelProfile(videoData.owner.username);
                        if (isMounted) {
                            setChannelStats({
                                subscribersCount: channel.subscribersCount || 0,
                                isSubscribed: Boolean(channel.isSubscribed),
                            });
                        }
                    } catch {
                        // Keep defaults if channel stats fetch fails
                    }
                }
            } catch (err) {
                if (isMounted) {
                    setError(getErrorMessage(err, "Video not found."));
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        loadWatchData();

        return () => {
            isMounted = false;
        };
    }, [videoId]);

    const handleLikeToggle = async () => {
        if (!user) {
            navigate("/login", { state: { from: location } });
            return;
        }
        if (isLiking) return;

        setActionError("");
        const prev = likeState;
        const nextIsLiked = !prev.isLiked;
        setLikeState({
            isLiked: nextIsLiked,
            totalLikes: Math.max(0, prev.totalLikes + (nextIsLiked ? 1 : -1)),
        });

        setIsLiking(true);
        try {
            if (nextIsLiked) {
                await likeVideo(videoId);
            } else {
                await unlikeVideo(videoId);
            }
        } catch (err) {
            setLikeState(prev);
            setActionError(getErrorMessage(err, "Could not update like."));
        } finally {
            setIsLiking(false);
        }
    };

    if (isLoading) {
        return (
            <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-3">
                <div className="animate-pulse space-y-4 lg:col-span-2">
                    <div className="aspect-video w-full rounded-2xl bg-zinc-800/80" />
                    <div className="h-6 w-2/3 rounded bg-zinc-800" />
                    <div className="h-12 w-full rounded-xl bg-zinc-800/70" />
                </div>
                <div className="animate-pulse space-y-3">
                    {Array.from({ length: 4 }).map((_, idx) => (
                        <div key={idx} className="flex gap-3">
                            <div className="aspect-video w-40 shrink-0 rounded-lg bg-zinc-800/80" />
                            <div className="flex-1 space-y-2">
                                <div className="h-4 w-full rounded bg-zinc-800" />
                                <div className="h-3 w-2/3 rounded bg-zinc-800/70" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (error || !video) {
        return (
            <div className="mx-auto max-w-3xl">
                <EmptyState
                    icon={Film}
                    title="Video unavailable"
                    description={error || "This video may have been removed."}
                    actionLabel="Back to Home"
                    actionTo="/"
                />
            </div>
        );
    }

    const owner = video.owner || {};
    const channelPath = owner.username ? `/c/${owner.username}` : "#";

    return (
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-3">
            {/* Primary Watch Column */}
            <div className="min-w-0 lg:col-span-2">
                <div className="overflow-hidden rounded-2xl bg-black shadow-2xl">
                    <video
                        key={video.videoURL}
                        src={video.videoURL}
                        poster={video.thumbnail}
                        controls
                        autoPlay
                        className="aspect-video w-full bg-black"
                    />
                </div>

                <h1 className="mt-4 text-xl font-bold leading-snug text-white sm:text-2xl">
                    {video.title}
                </h1>

                {actionError && (
                    <div className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300">
                        {actionError}
                    </div>
                )}

                {/* Channel + Actions Bar */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Link
                            to={channelPath}
                            className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-800"
                        >
                            {owner.avatar ? (
                                <img
                                    src={owner.avatar}
                                    alt={owner.username || "Creator"}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <User className="h-5 w-5 text-zinc-400" />
                            )}
                        </Link>

                        <div>
                            <Link
                                to={channelPath}
                                className="block text-sm font-semibold text-white hover:text-zinc-200"
                            >
                                {owner.fullName || owner.username}
                            </Link>
                            <p className="text-xs text-zinc-400">
                                {channelStats.subscribersCount}{" "}
                                {channelStats.subscribersCount === 1
                                    ? "subscriber"
                                    : "subscribers"}
                            </p>
                        </div>

                        <div className="ml-2">
                            <SubscribeButton
                                channelId={owner._id}
                                isSubscribed={channelStats.isSubscribed}
                                onToggleSuccess={(nextSubscribed) =>
                                    setChannelStats((prev) => ({
                                        isSubscribed: nextSubscribed,
                                        subscribersCount: Math.max(
                                            0,
                                            prev.subscribersCount + (nextSubscribed ? 1 : -1)
                                        ),
                                    }))
                                }
                                onError={(err) =>
                                    setActionError(
                                        getErrorMessage(err, "Failed to update subscription.")
                                    )
                                }
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={isLiking}
                            onClick={handleLikeToggle}
                            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition disabled:opacity-60 ${
                                likeState.isLiked
                                    ? "border-blue-500/40 bg-blue-500/15 text-blue-400"
                                    : "border-zinc-700 bg-zinc-800/80 text-zinc-100 hover:bg-zinc-700"
                            }`}
                        >
                            <ThumbsUp
                                className={`h-4 w-4 ${likeState.isLiked ? "fill-current" : ""}`}
                            />
                            <span>{likeState.totalLikes}</span>
                        </button>
                    </div>
                </div>

                {/* Description Box */}
                <div className="mt-4 rounded-2xl bg-[#181818] p-4">
                    <p className="text-xs font-semibold text-zinc-300">
                        {formatViews(video.views)} views • {timeAgo(video.createdAt)}
                    </p>
                    <p
                        className={`mt-2 whitespace-pre-wrap text-sm leading-relaxed text-zinc-200 ${
                            isDescExpanded ? "" : "line-clamp-3"
                        }`}
                    >
                        {video.description}
                    </p>
                    {video.description && video.description.length > 160 && (
                        <button
                            type="button"
                            onClick={() => setIsDescExpanded((prev) => !prev)}
                            className="mt-2 text-xs font-semibold text-zinc-300 hover:text-white"
                        >
                            {isDescExpanded ? "Show less" : "Show more"}
                        </button>
                    )}
                </div>

                {/* Comments */}
                <CommentSection videoId={videoId} />
            </div>

            {/* Up Next Sidebar */}
            <aside className="space-y-3">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
                    Up Next
                </h2>
                {upNext.length === 0 ? (
                    <p className="text-sm text-zinc-500">No other videos yet.</p>
                ) : (
                    <div className="space-y-3">
                        {upNext.map((item) => (
                            <Link
                                key={item._id}
                                to={`/watch/${item._id}`}
                                className="group flex gap-3 rounded-xl p-1.5 transition hover:bg-zinc-900"
                            >
                                <div className="relative aspect-video w-40 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
                                    <img
                                        src={item.thumbnail}
                                        alt={item.title}
                                        loading="lazy"
                                        className="h-full w-full object-cover transition group-hover:scale-105"
                                    />
                                    {item.duration !== undefined && item.duration !== null && (
                                        <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 py-0.5 text-[10px] font-medium text-white">
                                            {formatDuration(item.duration)}
                                        </span>
                                    )}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="line-clamp-2 text-sm font-medium text-zinc-100 group-hover:text-white">
                                        {item.title}
                                    </p>
                                    {item.owner?.username && (
                                        <p className="mt-1 truncate text-xs text-zinc-400">
                                            {item.owner.fullName || item.owner.username}
                                        </p>
                                    )}
                                    <p className="mt-0.5 text-xs text-zinc-500">
                                        {formatViews(item.views)} views
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </aside>
        </div>
    );
}

export default function Watch() {
    const { videoId } = useParams();
    return <WatchContent key={videoId} videoId={videoId} />;
}
