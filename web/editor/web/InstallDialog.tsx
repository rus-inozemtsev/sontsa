import { type DialogState, WindowDialog } from "@/editor/WindowDialog";
import type { InstallWay } from "@/editor/web/install";

/** Steps of the installation in Safari on each device. */
const STEPS: Record<Exclude<InstallWay, "prompt">, string[]> = {
  phone: ["Press “Share”", "Choose “Add to Home Screen”"],
  mac: ["Open the “File” menu", "Choose “Add to Dock”"],
};

/** Renders the steps that install the app in Safari. */
export function InstallDialog({
  device,
  ...state
}: DialogState & { device: keyof typeof STEPS }) {
  return (
    <WindowDialog {...state} title="Install">
      <ol className="flex list-decimal flex-col gap-2 pl-5">
        {STEPS[device].map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </WindowDialog>
  );
}
