export default function SetupNotice() {
  return (
    <div className="mx-auto mb-6 max-w-md rounded-lg border border-amber/30 bg-amber-tint p-4 text-sm text-ink">
      <p className="font-semibold">Supabase is not connected yet</p>
      <p className="mt-1">
        Copy <code>.env.example</code> to <code>.env</code>, add your project URL and anon key, then restart
        <code> npm run dev</code>.
      </p>
    </div>
  );
}
