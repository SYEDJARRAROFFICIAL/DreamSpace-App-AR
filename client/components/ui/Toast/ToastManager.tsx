// ToastManager.tsx
import React, {
  useState,
  useRef,
  createContext,
  useContext,
  useCallback,
} from "react";
import AnimatedToast, { ToastType } from "./AnimatedToast";

// Define the context for the toast
interface ToastContextType {
  show: (message: string, type?: ToastType, duration?: number) => void;
  hide: (callback?: () => void) => void;
}

interface QueuedToast {
  id: number;
  message: string;
  type: ToastType;
  duration: number;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

// Toast Provider component
export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState("");
  const [type, setType] = useState<ToastType>("info");
  const [duration, setDuration] = useState(3000);
  const [isProcessingQueue, setIsProcessingQueue] = useState(false);

  const callbackRef = useRef<(() => void) | undefined>(undefined);
  const toastQueue = useRef<QueuedToast[]>([]);
  const toastIdCounter = useRef(0);

  // Process the next toast in queue
  const processNextToast = useCallback(() => {
    if (toastQueue.current.length === 0) {
      setIsProcessingQueue(false);
      return;
    }

    setIsProcessingQueue(true);
    const nextToast = toastQueue.current.shift();

    if (nextToast) {
      setMessage(nextToast.message);
      setType(nextToast.type);
      setDuration(nextToast.duration);
      setVisible(true);
    }
  }, []);

  // Show toast function
  const show = useCallback(
    (message: string, type: ToastType = "info", duration: number = 3000) => {
      const toastId = toastIdCounter.current++;

      // Add toast to queue
      toastQueue.current.push({
        id: toastId,
        message,
        type,
        duration,
      });

      // If not currently showing a toast, process the queue
      if (!isProcessingQueue) {
        processNextToast();
      }
    },
    [isProcessingQueue, processNextToast]
  );

  // Hide toast function
  const hide = useCallback((callback?: () => void) => {
    callbackRef.current = callback;
    setVisible(false);
  }, []);

  // Handle toast hide event
  const handleHide = useCallback(() => {
    if (callbackRef.current) {
      callbackRef.current();
      callbackRef.current = undefined;
    }

    // Small delay before processing next toast for better UX
    setTimeout(() => {
      processNextToast();
    }, 300);
  }, [processNextToast]);

  return (
    <ToastContext.Provider value={{ show, hide }}>
      {children}
      <AnimatedToast
        visible={visible}
        type={type}
        message={message}
        duration={duration}
        onHide={handleHide}
      />
    </ToastContext.Provider>
  );
};

// Custom hook to use the toast
export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
};
