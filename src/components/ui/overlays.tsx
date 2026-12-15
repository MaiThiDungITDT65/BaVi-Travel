import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { CINEMATIC_EASE } from '../motion';
import { IconButton } from './primitives';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/* --------------------------------------------------------------------------
   Shared scroll lock, Escape handling, focus-trap & focus restore hook
   -------------------------------------------------------------------------- */
function useOverlayBehavior(
  open: boolean,
  onClose: () => void,
  containerRef: React.RefObject<HTMLElement | null>,
) {
  const prevFocusedRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    prevFocusedRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const container = containerRef.current;
    if (container && !container.contains(document.activeElement)) {
      container.focus({ preventScroll: true });
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
        return;
      }

      if (e.key === 'Tab' && container) {
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) {
          e.preventDefault();
          container.focus();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === container)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      prevFocusedRef.current?.focus?.();
    };
  }, [open, containerRef]);
}

/* --------------------------------------------------------------------------
   Modal
   -------------------------------------------------------------------------- */
export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
  footer?: ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  size = 'md',
  children,
  footer,
}: ModalProps) {
  const titleId = useId();
  const descId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  useOverlayBehavior(open, onClose, dialogRef);

  return (
    <AnimatePresence>
      {open && (
        <div className="bv-overlay-root" role="presentation">
          <motion.div
            className="bv-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.22 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="bv-modal-center" onClick={onClose}>
            <motion.div
              ref={dialogRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              aria-describedby={description ? descId : undefined}
              className={`bv-modal bv-modal-${size}`}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.985 }}
              transition={{ duration: prefersReduced ? 0 : 0.28, ease: CINEMATIC_EASE }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bv-modal-header">
                <div>
                  <h2 id={titleId} className="bv-modal-title">
                    {title}
                  </h2>
                  {description && (
                    <p id={descId} className="bv-modal-desc">
                      {description}
                    </p>
                  )}
                </div>
                <IconButton aria-label="Đóng hộp thoại" icon={<X size={19} />} onClick={onClose} />
              </div>
              <div className="bv-modal-body">{children}</div>
              {footer && <div className="bv-modal-footer">{footer}</div>}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* --------------------------------------------------------------------------
   Drawer
   -------------------------------------------------------------------------- */
export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  side?: 'right' | 'left';
  children: ReactNode;
  footer?: ReactNode;
}

export function Drawer({
  open,
  onClose,
  title,
  side = 'right',
  children,
  footer,
}: DrawerProps) {
  const titleId = useId();
  const drawerRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  useOverlayBehavior(open, onClose, drawerRef);

  const offsetX = side === 'right' ? '100%' : '-100%';

  return (
    <AnimatePresence>
      {open && (
        <div className="bv-overlay-root" role="presentation">
          <motion.div
            className="bv-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.22 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.aside
            ref={drawerRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className={`bv-drawer bv-drawer-${side}`}
            initial={prefersReduced ? { opacity: 0 } : { x: offsetX }}
            animate={{ x: 0, opacity: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { x: offsetX }}
            transition={{ duration: prefersReduced ? 0 : 0.34, ease: CINEMATIC_EASE }}
          >
            <div className="bv-drawer-header">
              <h2 id={titleId} className="bv-drawer-title">
                {title}
              </h2>
              <IconButton aria-label="Đóng ngăn kéo" icon={<X size={20} />} onClick={onClose} />
            </div>
            <div className="bv-drawer-body">{children}</div>
            {footer && <div className="bv-drawer-footer">{footer}</div>}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

/* --------------------------------------------------------------------------
   Toast & ToastProvider
   -------------------------------------------------------------------------- */
export type ToastVariant = 'info' | 'success' | 'warning';

export interface ToastInput {
  title: string;
  description?: string;
  variant?: ToastVariant;
  durationMs?: number;
}

export interface ToastRecord extends ToastInput {
  id: string;
}

interface ToastContextValue {
  showToast: (toast: ToastInput) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastItem({
  toast,
  onDismiss,
}: {
  toast: ToastRecord;
  onDismiss: (id: string) => void;
}) {
  const variant = toast.variant ?? 'info';
  const Icon =
    variant === 'success' ? CheckCircle2 : variant === 'warning' ? AlertTriangle : Info;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.24, ease: CINEMATIC_EASE }}
      className={`bv-toast bv-toast-${variant}`}
      role="status"
    >
      <Icon size={18} className="bv-toast-icon" aria-hidden="true" />
      <div className="bv-toast-copy">
        <p className="bv-toast-title">{toast.title}</p>
        {toast.description && <p className="bv-toast-desc">{toast.description}</p>}
      </div>
      <IconButton
        aria-label="Đóng thông báo"
        icon={<X size={16} />}
        variant="ghost"
        onClick={() => onDismiss(toast.id)}
      />
    </motion.div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (input: ToastInput) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const duration = input.durationMs ?? 4200;
      setToasts((prev) => [...prev.slice(-3), { ...input, id }]);
      if (duration > 0) {
        window.setTimeout(() => dismissToast(id), duration);
      }
    },
    [dismissToast],
  );

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      <div className="bv-toast-region" aria-live="polite" aria-relevant="additions removals">
        <AnimatePresence>
          {toasts.map((t) => (
            <ToastItem key={t.id} toast={t} onDismiss={dismissToast} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      showToast: () => {},
      dismissToast: () => {},
    };
  }
  return ctx;
}
