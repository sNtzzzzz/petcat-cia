import { useTheme } from "../context/ThemeContext";
import { IconSwitch } from "./IconSwitch";

export function ThemeToggle() {
  const { dark, toggle } = useTheme();
  return (
    <IconSwitch
      kind="theme"
      checked={dark}
      onChange={toggle}
      label="Modo noturno"
    />
  );
}
