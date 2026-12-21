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
      <div className="text-zinc-600 dark:text-zinc-400">{message}</div>
    </div>
  );
};

export default LoadingScreen;
