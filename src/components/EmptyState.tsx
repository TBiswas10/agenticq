"use client";

interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({ icon, title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-xxl px-lg text-center">
      <div className="w-16 h-16 rounded-full bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-lg">
        <span className="material-symbols-outlined text-3xl text-on-surface-variant/60">{icon}</span>
      </div>
      <h3 className="font-body-md text-body-md font-medium text-primary mb-sm">{title}</h3>
      <p className="font-body-sm text-body-sm text-on-surface-variant max-w-sm mb-lg">{description}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="px-lg py-sm rounded-full bg-primary text-black font-label-caps text-label-caps font-medium hover:bg-white/90 active:scale-95 transition-all"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
