import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-208 px-4 pt-3 pb-10">
      <div className="pt-5 pb-5">
        <h1 className="mb-1 text-2xl leading-tight font-semibold tracking-tight max-sm:text-[21px]">저장한 글</h1>
      </div>
      <Card className="gap-0 py-0" aria-busy="true" aria-label="불러오는 중">
        {[72, 58, 66].map((width) => (
          <div key={width} className="flex flex-col gap-2 border-t px-5 py-4 first:border-t-0">
            <Skeleton className="h-4.5" style={{ width: `${width}%` }} />
            <Skeleton className="h-3 w-[30%]" />
          </div>
        ))}
      </Card>
    </main>
  );
}
