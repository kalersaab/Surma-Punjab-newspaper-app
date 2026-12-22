import Image from 'next/image';
import Link from 'next/link';
import { Shield } from 'lucide-react';
import icon from '@/app/icon.png';

const SiteHeader = () => {
  return (
    <header className="sticky top-0 z-20 border-b border-zinc-200/80 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-zinc-900 dark:text-zinc-50"
        >
          <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full shadow-sm">
            <Image
              src={icon}
              alt="Surma Punjab"
              className="h-full w-full object-contain"
            />
          </span>
          <span className="text-lg font-bold tracking-tight">Surma Punjab</span>
        </Link>

        <nav className="flex items-center gap-1 text-sm font-medium sm:gap-2">
          <Link
            href="/#latest"
            className="rounded-md px-3 py-2 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            Latest
          </Link>
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <Shield className="h-4 w-4" />
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default SiteHeader;
