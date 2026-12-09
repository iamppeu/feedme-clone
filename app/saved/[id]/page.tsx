import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeftIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { ArticleView } from "@/features/converter";
import { DeleteSavedButton, formatSavedDate } from "@/features/saved";
import { getSavedArticle } from "@/features/saved/server";

export default async function SavedArticlePage(props: PageProps<"/saved/[id]">) {
  const { id } = await props.params;
  const saved = await getSavedArticle(id);
  if (!saved) notFound();

  return (
    <main className="mx-auto w-full max-w-208 px-4 pt-3 pb-10">
      <Link href="/saved" className={buttonVariants({ variant: "ghost", size: "sm", className: "-ml-2.5 mt-2" })}>
        <ChevronLeftIcon data-icon="inline-start" />
        저장한 글
      </Link>
      <ArticleView
        article={saved.article}
        sourceHref={saved.article.url}
        extraMeta={`${formatSavedDate(saved.savedAt)} 저장`}
        exportAction={
          <DeleteSavedButton id={saved.id} title={saved.article.title} afterDeletePath="/saved" />
        }
      />
    </main>
  );
}
