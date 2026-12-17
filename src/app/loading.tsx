import { Skeleton } from '@/components/ui/states';

export default function Loading() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton lines={4} />
    </div>
  );
}
