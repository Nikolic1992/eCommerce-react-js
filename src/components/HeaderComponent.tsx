import { X } from "lucide-react";
import { useState } from "react";

/** Announcement strip above the navigation. */
function HeaderComponent() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;

  return (
    <aside
      aria-label="Announcement"
      className="bg-bottle text-bottle-foreground"
    >
      <div className="wrap flex items-center gap-4 py-1.5 text-sm">
        <p className="flex-1">
          Portfolio demo shop. Orders are test orders and nothing is delivered.
        </p>
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="Dismiss announcement"
          className="-mr-2 grid size-9 shrink-0 place-items-center"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    </aside>
  );
}

export default HeaderComponent;
