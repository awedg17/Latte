interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info';
}

export function Toast({ message, type = 'success' }: ToastProps) {
  if (!message) return null;
  return <div className={`toast toast-${type}`}>{message}</div>;
}
