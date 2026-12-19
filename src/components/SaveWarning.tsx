import { useStore } from '../state/store';

export default function SaveWarning() {
  const { saveError } = useStore();
  if (!saveError) return null;
  return (
    <p role="alert" className="mx-auto max-w-3xl bg-wrong-tint px-4 py-3 text-[15px] text-wrong-ink">
      {saveError}
    </p>
  );
}
