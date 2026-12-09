import Link from "next/link";
import { BookmarkIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

import { DeleteSavedButton } from "./delete-saved-button";
import { formatSavedDate } from "./format";

export type SavedArticleSummary = {
  id: string;
  title: string;
  domain: string;
  savedAt: string;
  length: number;
};

export function SavedList({ items }: { items: SavedArticleSummary[] }) {
  if (items.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <BookmarkIcon />
          </EmptyMedia>
          <EmptyTitle>아직 저장한 글이 없습니다</EmptyTitle>
          <EmptyDescription>
            변환한 결과에서 저장을 누르면 여기에 모입니다. 원본 페이지가 바뀌어도 저장할 때의 본문을
            그대로 다시 볼 수 있습니다.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            글 변환하러 가기
          </Link>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <Card className="gap-0 py-0">
      <ul aria-label="저장한 글 목록">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center gap-3 border-t py-3.5 pr-3 pl-5 first:border-t-0 hover:bg-muted/50 max-sm:pl-4"
          >
            <Link
              href={`/saved/${item.id}`}
              className="flex min-w-0 flex-1 flex-col gap-1 rounded-sm focus-visible:outline-3 focus-visible:outline-ring/50"
            >
              <span className="line-clamp-2 text-[15px] leading-snug font-semibold wrap-anywhere">
                {item.title}
              </span>
              <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-muted-foreground">
                <span className="flex min-w-0 items-center gap-1.5">
                  <span
                    aria-hidden
                    className="grid size-4 flex-none place-items-center rounded border bg-muted text-[9px] font-semibold uppercase"
                  >
                    {item.domain[0]}
                  </span>
                  <span className="truncate">{item.domain}</span>
                </span>
                <span aria-hidden>·</span>
                <span>{formatSavedDate(item.savedAt)} 저장</span>
                <span aria-hidden>·</span>
                <span>{item.length.toLocaleString("ko-KR")}자</span>
              </span>
            </Link>
            <DeleteSavedButton id={item.id} title={item.title} compact />
          </li>
        ))}
      </ul>
    </Card>
  );
}
