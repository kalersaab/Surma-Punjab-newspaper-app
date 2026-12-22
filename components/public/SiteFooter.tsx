const SiteFooter = () => {
  return (
    <footer className="border-t border-zinc-200 bg-white py-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p>Surma Punjab — Latest news and stories.</p>
        <p className="mt-2 text-xs text-zinc-400 dark:text-zinc-500">
          Developed by{' '}
          <span className="font-medium text-zinc-600 dark:text-zinc-300">
            Gurwinder Singh
          </span>
          {' · '}
          <a
            href="mailto:gurwindersingh957@gmail.com"
            className="transition-colors hover:text-orange-600 dark:hover:text-orange-400"
          >
            gurwindersingh957@gmail.com
          </a>
        </p>
      </div>
    </footer>
  );
};

export default SiteFooter;
