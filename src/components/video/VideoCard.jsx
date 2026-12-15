import { Link } from "react-router-dom";
import { User } from "lucide-react";
import { formatDuration, formatViews, timeAgo } from "../../utils/formatters";

export default function VideoCard({ video }) {
    const owner = video.owner || {};
    const channelPath = owner.username ? `/c/${owner.username}` : "#";

    return (
        <article className="group flex flex-col">
            <Link
                to={`/watch/${video._id}`}
                className="relative aspect-video w-full overflow-hidden rounded-xl bg-zinc-900"
            >
                <img
                    src={video.thumbnail}
                    alt={video.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                />
                {video.duration !== undefined && video.duration !== null && (
                    <span className="absolute bottom-2 right-2 rounded-md bg-black/80 px-1.5 py-0.5 text-xs font-medium text-white">
                        {formatDuration(video.duration)}
                    </span>
                )}
            </Link>

            <div className="mt-3 flex gap-3">
                <Link
                    to={channelPath}
                    className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-800"
                >
                    {owner.avatar ? (
                        <img
                            src={owner.avatar}
                            alt={owner.username || "Channel"}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <User className="h-4 w-4 text-zinc-400" />
                    )}
                </Link>

                <div className="min-w-0 flex-1">
                    <Link
                        to={`/watch/${video._id}`}
                        className="line-clamp-2 text-sm font-semibold leading-snug text-zinc-100 transition group-hover:text-white"
                    >
                        {video.title}
                    </Link>

                    {owner.username && (
                        <Link
                            to={channelPath}
                            className="mt-1 block truncate text-xs text-zinc-400 hover:text-zinc-200"
                        >
                            {owner.fullName || owner.username}
                        </Link>
                    )}

                    <p className="mt-0.5 text-xs text-zinc-500">
                        {formatViews(video.views)} views • {timeAgo(video.createdAt)}
                    </p>
                </div>
            </div>
        </article>
    );
}
