import { useState, type ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { useDebouncedCallback } from "@/hooks/useDebouncedCallback";

interface DebouncedInputProps extends Omit<
  ComponentProps<typeof Input>,
  "value" | "onChange"
> {
  /** The committed value, e.g. from the URL. */
  value: string;
  /** Called once typing pauses. */
  onCommit: (value: string) => void;
}

/**
 * Input for state that lives elsewhere. Typing stays local until it pauses, and
 * the text only resets when the committed value changes from outside.
 */
function DebouncedInput({ value, onCommit, ...props }: DebouncedInputProps) {
  const [text, setText] = useState(value);
  const [known, setKnown] = useState(value);
  const commit = useDebouncedCallback((next: string) => {
    setKnown(next);
    onCommit(next);
  }, 350);

  if (value !== known) {
    setKnown(value);
    if (value !== text.trim()) setText(value);
  }

  return (
    <Input
      {...props}
      value={text}
      onChange={(event) => {
        setText(event.target.value);
        commit(event.target.value.trim());
      }}
    />
  );
}

export default DebouncedInput;
