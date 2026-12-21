import { InterviewItemsSkeleton } from '@/components/skeletons/interview-items';
import { Skeleton } from '@/components/ui/skeleton';

export default function InterviewLoading() {
  return (
    <>
      <div className='flex flex-col gap-4 border-b bg-card px-5 py-5 md:px-8'>
        <Skeleton className='h-5 w-28' />
        <div className='flex items-center gap-4'>
          <Skeleton className='size-14 rounded-xl' />
          <Skeleton className='h-12 w-60' />
        </div>
      </div>
      <div className='flex flex-col gap-4 px-5 py-6 lg:px-7'>
        <InterviewItemsSkeleton />
      </div>
    </>
  );
}
