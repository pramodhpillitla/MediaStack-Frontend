export function getErrorMessage(error, fallback = "Something went wrong") {
    return (
        error?.response?.data?.message ||
        error?.message ||
        fallback
    );
}

export function formatDuration(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const total = Math.floor(seconds);
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;

    if (hrs > 0) {
        return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }
    return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function formatViews(views = 0) {
    if (views >= 1_000_000) {
        return `${(views / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
    }
    if (views >= 1_000) {
        return `${(views / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
    }
    return String(views);
}

export function timeAgo(dateInput) {
    if (!dateInput) return "";
    const seconds = Math.floor((Date.now() - new Date(dateInput).getTime()) / 1000);
    if (seconds < 60) return "just now";

    const intervals = [
        { label: "year", seconds: 31536000 },
        { label: "month", seconds: 2592000 },
        { label: "week", seconds: 604800 },
        { label: "day", seconds: 86400 },
        { label: "hour", seconds: 3600 },
        { label: "minute", seconds: 60 },
    ];

    for (const interval of intervals) {
        const count = Math.floor(seconds / interval.seconds);
        if (count >= 1) {
            return `${count} ${interval.label}${count > 1 ? "s" : ""} ago`;
        }
    }
    return "just now";
}
