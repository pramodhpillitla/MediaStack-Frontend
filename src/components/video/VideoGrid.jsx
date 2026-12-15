import VideoCard from "./VideoCard";

function VideoCardSkeleton() {
    return (
        <div className="animate-pulse">
            <div className="aspect-video w-full rounded-xl bg-zinc-800/80" />
            <div className="mt-3 flex gap-3">
                <div className="h-9 w-9 shrink-0 rounded-full bg-zinc-800" />
                <div className="flex-1 space-y-2">
                    <div className="h-4 w-5/6 rounded bg-zinc-800" />
                    <div className="h-3 w-1/2 rounded bg-zinc-800/80" />
                    <div className="h-3 w-1/3 rounded bg-zinc-800/70" />
                </div>
            </div>
        </div>
    );
}

export default function VideoGrid({ videos, isLoading, skeletonCount = 8 }) {
    if (isLoading) {
        return (
            <div className="grid grid-cols-1 gap-x-4 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: skeletonCount }).map((_, index) => (
                    <VideoCardSkeleton key={index} />
                ))}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 gap-x-4 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {videos.map((video) => (
                <VideoCard key={video._id} video={video} />
            ))}
        </div>
    );
}
