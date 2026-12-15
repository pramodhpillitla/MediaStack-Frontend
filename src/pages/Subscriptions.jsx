import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, User, Users } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import {
    getSubscribedChannels,
    unsubscribeFromChannel,
} from "../api/subscription.api";
import { getErrorMessage } from "../utils/formatters";
import EmptyState from "../components/common/EmptyState";

export default function Subscriptions() {
    const { user } = useAuth();

    const [subscriptions, setSubscriptions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [removingId, setRemovingId] = useState(null);

    useEffect(() => {
        let isMounted = true;

        const loadSubscriptions = async () => {
            try {
                const res = await getSubscribedChannels(user._id);
                if (!isMounted) return;
                setSubscriptions(res.subscriptions || []);
            } catch (err) {
                if (isMounted) {
                    setError(getErrorMessage(err, "Failed to load subscriptions."));
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        loadSubscriptions();

        return () => {
            isMounted = false;
        };
    }, [user._id]);

    const handleUnsubscribe = async (channelId) => {
        if (removingId) return;
        setRemovingId(channelId);
        setError("");
        try {
            await unsubscribeFromChannel(channelId);
            setSubscriptions((prev) =>
                prev.filter((item) => item.channel?._id !== channelId)
            );
        } catch (err) {
            setError(getErrorMessage(err, "Failed to unsubscribe."));
        } finally {
            setRemovingId(null);
        }
    };

    return (
        <div className="mx-auto max-w-5xl space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-white">Subscriptions</h1>
                <p className="mt-1 text-sm text-zinc-400">
                    Channels you follow on MediaStack
                </p>
            </div>

            {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    {error}
                </div>
            )}

            {isLoading ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, idx) => (
                        <div
                            key={idx}
                            className="h-24 animate-pulse rounded-2xl border border-zinc-800 bg-[#161616]"
                        />
                    ))}
                </div>
            ) : subscriptions.length === 0 ? (
                <EmptyState
                    icon={Users}
                    title="No subscriptions yet"
                    description="Explore the home feed and subscribe to creators you enjoy."
                    actionLabel="Browse videos"
                    actionTo="/"
                />
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {subscriptions.map((sub) => {
                        const channel = sub.channel;
                        if (!channel) return null;

                        return (
                            <div
                                key={sub._id}
                                className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-[#161616] p-4"
                            >
                                <Link
                                    to={`/c/${channel.username}`}
                                    className="flex min-w-0 items-center gap-3"
                                >
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-800">
                                        {channel.avatar ? (
                                            <img
                                                src={channel.avatar}
                                                alt={channel.username}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <User className="h-5 w-5 text-zinc-400" />
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold text-zinc-100 hover:text-white">
                                            {channel.fullName}
                                        </p>
                                        <p className="truncate text-xs text-zinc-400">
                                            @{channel.username}
                                        </p>
                                    </div>
                                </Link>

                                <button
                                    type="button"
                                    disabled={removingId === channel._id}
                                    onClick={() => handleUnsubscribe(channel._id)}
                                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-zinc-800 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-zinc-700 disabled:opacity-50"
                                >
                                    {removingId === channel._id && (
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    )}
                                    Subscribed
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
