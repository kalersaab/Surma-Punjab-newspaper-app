import CircuitBoardLoader from '@/components/CircuitBoardLoader';
import { cn } from '@/lib/utils';

interface LoadingScreenProps {
  message?: string;
  fullScreen?: boolean;
  className?: string;
}

const LoadingScreen = ({
  message = 'Loading...',
  fullScreen = true,
  className,
}: LoadingScreenProps) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex items-center justify-center bg-zinc-50 dark:bg-zinc-900',
        fullScreen ? 'min-h-screen' : 'py-16',
        className
      )}
    >
      <CircuitBoardLoader className="w-full max-w-md px-4" />
      <span className="sr-only">{message}</span>
    </div>
  );
};

export default LoadingScreen;
