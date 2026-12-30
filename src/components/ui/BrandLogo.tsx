import Image from 'next/image';
import Link from 'next/link';
import { STUDIO_BRAND } from '@/data/landing';

interface BrandLogoProps {
  priority?: boolean;
  onClick?: () => void;
  className?: string;
}

export default function BrandLogo({
  priority = false,
  onClick,
  className = 'h-9',
}: BrandLogoProps) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className="group inline-flex shrink-0 items-center gap-2.5 no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
      aria-label={`${STUDIO_BRAND.name} home`}
    >
      <Image
        src="/icon.png"
        alt=""
        width={36}
        height={36}
        priority={priority}
        className={`${className} w-auto shrink-0 rounded-lg object-contain transition-transform duration-200 group-hover:scale-[1.03]`}
      />
      <span
        style={{ fontFamily: 'var(--font-display)' }}
        className="text-[22px] font-bold tracking-[-0.03em] text-[var(--ink-primary)]"
      >
        {STUDIO_BRAND.name}
      </span>
    </Link>
  );
}
