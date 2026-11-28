import { useEffect, useRef, useState } from 'react';

/** Two-step button for destructive actions: first click arms, second confirms. */
export default function ConfirmButton({ label, confirmLabel, onConfirm, needsConfirm = true, className = '', disabled }) {
  const [armed, setArmed] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  const onClick = () => {
    if (!needsConfirm || armed) {
      setArmed(false);
      clearTimeout(timer.current);
      onConfirm();
      return;
    }
    setArmed(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setArmed(false), 3000);
  };

  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`${className} ${armed ? '!border-miss !text-miss' : ''}`}>
      {armed ? confirmLabel : label}
    </button>
  );
}
