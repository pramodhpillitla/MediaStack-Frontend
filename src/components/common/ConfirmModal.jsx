import { Loader2, X } from "lucide-react";

export default function ConfirmModal({
    isOpen,
    title,
    message,
    confirmLabel = "Confirm",
    isConfirming = false,
    onConfirm,
    onCancel,
}) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="fixed inset-0 bg-black/70 backdrop-blur-xs"
                onClick={isConfirming ? undefined : onCancel}
            />
            <div className="relative z-10 w-full max-w-md rounded-2xl border border-zinc-800 bg-[#181818] p-6 shadow-2xl">
                <div className="flex items-start justify-between gap-4">
                    <h2 className="text-lg font-semibold text-white">{title}</h2>
                    <button
                        type="button"
                        disabled={isConfirming}
                        onClick={onCancel}
                        aria-label="Close"
                        className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white disabled:opacity-50"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <p className="mt-2 text-sm text-zinc-400">{message}</p>

                <div className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        disabled={isConfirming}
                        onClick={onCancel}
                        className="rounded-full border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:bg-zinc-800 disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        disabled={isConfirming}
                        onClick={onConfirm}
                        className="inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-500 disabled:opacity-60"
                    >
                        {isConfirming && <Loader2 className="h-4 w-4 animate-spin" />}
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
