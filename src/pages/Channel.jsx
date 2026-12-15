import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Film, Settings, User, Video } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { getChannelProfile } from "../api/auth.api";
import { getVideosByUser } from "../api/video.api";
import { getErrorMessage } from "../utils/formatters";
import SubscribeButton from "../components/channel/SubscribeButton";
import VideoGrid from "../components/video/VideoGrid";
import EmptyState from "../components/common/EmptyState";
import Pagination from "../components/common/Pagination";

function ChannelContent({ username, page, onPageChange }) {
    const { user } = useAuth();

    const [channel, setChannel] = useState(null);
    const [videos, setVideos] = useState([]);
    const [totalPages, setTotalPages] = useState(1);
    const [totalVideos, setTotalVideos] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const loadChannel = async () => {
            try {
                const profile = await getChannelProfile(username);
                if (!isMounted) return;
                setChannel(profile);

                const videoRes = await getVideosByUser(profile._id, {
                    page,
                    limit: 12,
                });
                if (!isMounted) return;
                setVideos(videoRes.videos || []);
                setTotalPages(videoRes.totalPages || 1);
                setTotalVideos(videoRes.totalVideos || 0);
            } catch (err) {
                if (isMounted) {
                    setError(getErrorMessage(err, "Channel not found."));
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        loadChannel();

        return () => {
            isMounted = false;
        };
    }, [username, page]);

    if (isLoading) {
        return (
            <div className="mx-auto max-w-7xl animate-pulse space-y-6">
                <div className="h-44 w-full rounded-2xl bg-zinc-800/80 sm:h-56" />
                <div className="flex items-center gap-4">
                    <div className="h-20 w-20 rounded-full bg-zinc-800" />
                    <div className="space-y-2">
                        <div className="h-6 w-48 rounded bg-zinc-800" />
                        <div className="h-4 w-32 rounded bg-zinc-800/70" />
                    </div>
                </div>
                <VideoGrid videos={[]} isLoading skeletonCount={8} />
            </div>
        );
    }

    if (error || !channel) {
        return (
            <div className="mx-auto max-w-3xl">
                <EmptyState
                    icon={User}
                    title="Channel not found"
                    description={error || "This channel does not exist."}
                    actionLabel="Back to Home"
                    actionTo="/"
                />
            </div>
        );
    }

    const isOwnChannel = user && user._id === channel._id;

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            {/* Cover Banner */}
            <div className="h-40 w-full overflow-hidden rounded-2xl border border-zinc-800/80 bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-900 sm:h-56">
                {channel.coverImage && (
                    <img
                        src={channel.coverImage}
                        alt={`${channel.username} banner`}
                        className="h-full w-full object-cover"
                    />
                )}
            </div>

            {/* Channel Identity Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800/80 pb-6">
                <div className="flex items-center gap-4">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-zinc-700 bg-zinc-800 sm:h-24 sm:w-24">
                        {channel.avatar ? (
                            <img
                                src={channel.avatar}
                                alt={channel.username}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <User className="h-8 w-8 text-zinc-400" />
                        )}
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold text-white">{channel.fullName}</h1>
                        <p className="mt-0.5 text-sm text-zinc-400">
                            @{channel.username} • {channel.subscribersCount}{" "}
                            {channel.subscribersCount === 1 ? "subscriber" : "subscribers"} •{" "}
                            {totalVideos} {totalVideos === 1 ? "video" : "videos"}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {isOwnChannel ? (
                        <>
                            <Link
                                to="/studio"
                                className="inline-flex items-center gap-2 rounded-full bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-100 transition hover:bg-zinc-700"
                            >
                                <Film className="h-4 w-4" />
                                Manage videos
                            </Link>
                            <Link
                                to="/settings"
                                className="inline-flex items-center gap-2 rounded-full border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:bg-zinc-800"
                            >
                                <Settings className="h-4 w-4" />
                                Edit profile
                            </Link>
                        </>
                    ) : (
                        <SubscribeButton
                            channelId={channel._id}
                            isSubscribed={channel.isSubscribed}
                            onToggleSuccess={(nextSubscribed) =>
                                setChannel((prev) => ({
                                    ...prev,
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
                    )}
                </div>
            </div>

            {actionError && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
                    {actionError}
                </div>
            )}

            {/* Channel Videos */}
            <div>
                <h2 className="mb-4 text-lg font-semibold text-white">Videos</h2>
                {videos.length === 0 ? (
                    <EmptyState
                        icon={Video}
                        title="No videos uploaded yet"
                        description={
                            isOwnChannel
                                ? "Upload your first video to get your channel started."
                                : `@${channel.username} hasn't published any videos yet.`
                        }
                        actionLabel={isOwnChannel ? "Upload video" : undefined}
                        actionTo={isOwnChannel ? "/upload" : undefined}
                    />
                ) : (
                    <>
                        <VideoGrid videos={videos} isLoading={false} />
                        <Pagination
                            currentPage={page}
                            totalPages={totalPages}
                            onPageChange={onPageChange}
                        />
                    </>
                )}
            </div>
        </div>
    );
}

export default function Channel() {
    const { username } = useParams();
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
        <ChannelContent
            key={`${username}-${page}`}
            username={username}
            page={page}
            onPageChange={handlePageChange}
        />
    );
}
