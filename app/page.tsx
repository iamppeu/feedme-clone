import { Converter } from "@/features/converter";
import { ThemeToggle } from "@/features/theme";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-208 px-4 pt-3 pb-10">
      <header className="flex items-center justify-between pt-3 pb-5">
        <div className="flex items-center gap-2 text-base font-semibold tracking-tight">
          <span className="grid size-6.5 place-items-center rounded-md bg-primary font-mono text-xs text-primary-foreground">
            md
          </span>
          feedme
        </div>
        <ThemeToggle />
      </header>

      <div className="pt-2 pb-5">
        <h1 className="mb-1.5 text-[26px] leading-tight font-semibold tracking-tight text-balance max-sm:text-[22px]">
          웹 페이지를 Markdown으로, 바로 LLM에게
        </h1>
        <p className="text-[15px] text-muted-foreground">
          URL을 붙여넣으면 광고와 메뉴를 걷어 낸 본문만 Markdown으로 뽑아 드립니다.
        </p>
      </div>

      <Converter />

      <p className="mt-8 text-center text-xs text-muted-foreground">
        직접 입력한 프롬프트는 저장하지 않습니다.
      </p>
    </main>
  );
}
