/** Toasts from anywhere: `toast({ text })`. The page's one <Toaster /> shows them. */
export type ToastTone = "good" | "bad" | "plain";

export interface ToastMessage {
  id: number;
  text: string;
  title?: string;
  tone: ToastTone;
  /** Milliseconds on screen; 0 stays until it is closed. */
  life: number;
  action?: { label: string; href: string };
  /** A toast with the key of another takes its place. */
  key?: string;
}

const MAX = 3;
let toasts: readonly ToastMessage[] = [];
let lastId = 0;
const listeners = new Set<() => void>();
const publish = (next: readonly ToastMessage[]) => {
  toasts = next;
  listeners.forEach((f) => f());
};

export function toast(
  message: Omit<ToastMessage, "id" | "tone" | "life"> & Partial<Pick<ToastMessage, "tone" | "life">>,
) {
  const id = ++lastId;
  // Something to act on stays; the rest leaves after enough time to read it.
  const life = message.action ? 0 : Math.max(4500, message.text.length * 90);
  const others = toasts.filter((t) => !message.key || t.key !== message.key);
  publish(
    [...others, { ...message, tone: message.tone ?? "plain", life: message.life ?? life, id }].slice(-MAX),
  );
  return id;
}

export const dismissToast = (id: number) => publish(toasts.filter((t) => t.id !== id));
export const getToasts = () => toasts;
export function subscribeToasts(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
