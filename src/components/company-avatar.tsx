import { cn } from '@/lib/utils';

const TINTS = [
  'bg-tint-orange text-tint-orange-foreground',
  'bg-tint-violet text-tint-violet-foreground',
  'bg-tint-blue text-tint-blue-foreground',
  'bg-accent text-accent-foreground',
];

const getInitials = (company: string) => {
  const [first = '', second] = company.trim().split(/\s+/);
  return (second ? first[0] + second[0] : first.slice(0, 2)).toUpperCase();
};

/** The same company always gets the same color. */
const getTint = (company: string) => {
  const sum = [...company].reduce(
    (total, letter) => total + letter.charCodeAt(0),
    0,
  );
  return TINTS[sum % TINTS.length];
};

type CompanyAvatarProps = {
  company: string;
  size?: 'sm' | 'lg';
};

export const CompanyAvatar = ({ company, size = 'sm' }: CompanyAvatarProps) => (
  <span
    aria-hidden='true'
    className={cn(
      'flex shrink-0 items-center justify-center font-extrabold',
      size === 'sm'
        ? 'size-8 rounded-sm text-xs'
        : 'size-14 rounded-xl text-xl',
      getTint(company),
    )}
  >
    {getInitials(company)}
  </span>
);
