export default function LiveIndicator() {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-ink-mute">
      <span className="live-dot inline-block h-2.5 w-2.5 rounded-full bg-pulse" aria-hidden="true" />
      Live
    </span>
  );
}
