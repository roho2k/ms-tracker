import { Skeleton } from "@/components/ui/skeleton";

export default function DataLoading() {
  return (
    <div className="flex h-full flex-col gap-4">
      <div className="space-y-2">
        <Skeleton className="h-8 w-36" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="flex gap-4">
        <Skeleton className="h-10 w-[250px]" />
        <Skeleton className="h-10 w-20" />
        <div className="ml-auto flex gap-2">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-28" />
        </div>
      </div>
      <Skeleton className="flex-1 min-h-[400px]" />
    </div>
  );
}
