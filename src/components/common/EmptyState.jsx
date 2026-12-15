import { Link } from "react-router-dom";

export default function EmptyState({
    icon: Icon,
    title,
    description,
    actionLabel,
    actionTo,
    onAction,
}) {
    return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-800/80 bg-[#161616] px-6 py-16 text-center">
            {Icon && (
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-zinc-800/80 text-zinc-400">
                    <Icon className="h-7 w-7" />
                </div>
            )}
            <h2 className="text-lg font-semibold text-zinc-100">{title}</h2>
            {description && (
                <p className="mt-1.5 max-w-md text-sm text-zinc-400">{description}</p>
            )}
            {actionLabel && actionTo && (
                <Link
                    to={actionTo}
                    className="mt-5 rounded-full bg-red-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-red-500"
                >
                    {actionLabel}
                </Link>
            )}
            {actionLabel && onAction && !actionTo && (
                <button
                    type="button"
                    onClick={onAction}
                    className="mt-5 rounded-full bg-zinc-800 px-5 py-2 text-sm font-medium text-zinc-100 transition hover:bg-zinc-700"
                >
                    {actionLabel}
                </button>
            )}
        </div>
    );
}
