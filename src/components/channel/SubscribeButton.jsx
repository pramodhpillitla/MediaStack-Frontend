import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Bell, BellRing } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import {
    subscribeToChannel,
    unsubscribeFromChannel,
} from "../../api/subscription.api";

export default function SubscribeButton({
    channelId,
    isSubscribed,
    onToggleSuccess,
    onError,
}) {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isPending, setIsPending] = useState(false);

    if (user && user._id === channelId) {
        return null;
    }

    const handleClick = async () => {
        if (!user) {
            navigate("/login", { state: { from: location } });
            return;
        }

        if (isPending || !channelId) return;

        const nextSubscribed = !isSubscribed;
        onToggleSuccess?.(nextSubscribed);
        setIsPending(true);

        try {
            if (nextSubscribed) {
                await subscribeToChannel(channelId);
            } else {
                await unsubscribeFromChannel(channelId);
            }
        } catch (err) {
            onToggleSuccess?.(isSubscribed);
            onError?.(err);
        } finally {
            setIsPending(false);
        }
    };

    return (
        <button
            type="button"
            disabled={isPending}
            onClick={handleClick}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition disabled:opacity-60 ${
                isSubscribed
                    ? "bg-zinc-800 text-zinc-100 hover:bg-zinc-700"
                    : "bg-white text-black hover:bg-zinc-200"
            }`}
        >
            {isSubscribed ? (
                <>
                    <BellRing className="h-4 w-4" />
                    Subscribed
                </>
            ) : (
                <>
                    <Bell className="h-4 w-4" />
                    Subscribe
                </>
            )}
        </button>
    );
}
