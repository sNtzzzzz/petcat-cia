import { Eye, EyeOff, Moon, Sun } from "lucide-react";

export function IconSwitch({
  checked,
  onChange,
  label,
  kind = "visibility",
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  kind?: "visibility" | "theme";
}) {
  const On = kind === "theme" ? Moon : Eye;
  const Off = kind === "theme" ? Sun : EyeOff;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`ui-switch ${kind} ${checked ? "on" : ""}`}
      onClick={onChange}
    >
      <span className="switch-track" aria-hidden="true">
        <span className="switch-knob">
          <On className="switch-on" size={17} />
          <Off className="switch-off" size={17} />
        </span>
      </span>
      <span>
        {kind === "theme"
          ? checked
            ? "Escuro"
            : "Claro"
          : checked
            ? "Visível"
            : "Oculto"}
      </span>
    </button>
  );
}
