import { ReactNode } from 'react';

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

type MetricCardProps = {
  title: string;
  value: ReactNode;
  icon: ReactNode;
};

export function MetricCard({ title, value, icon }: MetricCardProps) {
  return (
    <Card className='flex-1'>
      <CardHeader className='p-4 sm:p-6'>
        <div className='flex gap-4 items-center'>
          <div className='hidden sm:block'>{icon}</div>
          <div>
            <CardTitle className='text-sm font-medium text-muted-foreground'>
              {title}
            </CardTitle>
            <CardDescription className='text-3xl font-semibold text-foreground'>
              {value}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
    </Card>
  );
}
