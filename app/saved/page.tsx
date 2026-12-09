import { SavedList } from "@/features/saved";
import { listSavedArticles } from "@/features/saved/server";

export default async function SavedPage() {
  const items = await listSavedArticles();

  return (
    <main className="mx-auto w-full max-w-208 px-4 pt-3 pb-10">
      <div className="pt-5 pb-5">
        <h1 className="mb-1 text-2xl leading-tight font-semibold tracking-tight max-sm:text-[21px]">저장한 글</h1>
        {items.length > 0 && (
          <p className="text-sm text-muted-foreground">{items.length}개 · 최근에 저장한 순서</p>
        )}
      </div>
      <SavedList items={items} />
    </main>
  );
}
