import { useEffect, useRef } from 'react';

const FOCUSABLE =
  'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

// Open dialogs, newest last: only the top one reacts to Escape/Tab.
const stack: object[] = [];

// Modal basics for a panel: focus moves in, Tab stays in, Escape closes, focus returns to the opener on close.
// Put the returned ref on the panel together with role="dialog" aria-modal="true" and tabIndex={-1}.
export function useDialog<T extends HTMLElement = HTMLDivElement>(isOpen: boolean, onClose: () => void) {
  const ref = useRef<T>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  // Read the opener during render: by the time effects run, autoFocus inside the dialog has already moved focus.
  const openerRef = useRef<HTMLElement | null>(null);
  const wasOpen = useRef(false);
  if (isOpen !== wasOpen.current) {
    if (isOpen) openerRef.current = document.activeElement as HTMLElement | null;
    wasOpen.current = isOpen;
  }

  useEffect(() => {
    if (!isOpen) return;
    const token = {};
    stack.push(token);
    const opener = openerRef.current;
    const items = () => Array.from(ref.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
    // Keep autoFocus if a field inside already took focus.
    if (!ref.current?.contains(document.activeElement)) (items()[0] ?? ref.current)?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (stack[stack.length - 1] !== token) return;
      if (e.key === 'Escape') {
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const list = items();
      const first = list[0];
      const last = list[list.length - 1];
      const active = document.activeElement;
      if (!first) {
        e.preventDefault();
      } else if (!ref.current?.contains(active) || (e.shiftKey ? active === first : active === last)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    };

    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      stack.splice(stack.indexOf(token), 1);
      opener?.focus?.();
    };
  }, [isOpen]);

  return ref;
}
