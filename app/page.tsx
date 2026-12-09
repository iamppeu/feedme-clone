import { HomeConverter } from "./_components/home-converter";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-208 px-4 pt-3 pb-10">
      <div className="pt-5 pb-5">
        <h1 className="mb-1.5 text-[26px] leading-tight font-semibold tracking-tight text-balance max-sm:text-[22px]">
          웹 페이지를 Markdown으로, 바로 LLM에게
        </h1>
        <p className="text-[15px] text-muted-foreground">
          URL을 붙여넣으면 광고와 메뉴를 걷어 낸 본문만 Markdown으로 뽑아 드립니다.
        </p>
      </div>

      <HomeConverter />

      <p className="mt-8 text-center text-xs text-muted-foreground">
        직접 입력한 프롬프트는 저장하지 않습니다.
      </p>
    </main>
  );
}
