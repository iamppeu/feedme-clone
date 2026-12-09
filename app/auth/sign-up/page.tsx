import { SignUpForm } from "@/features/auth";

export default function Page() {
  return (
    <main className="flex w-full justify-center px-4 pt-6 pb-10">
      <div className="w-full max-w-sm">
        <SignUpForm />
      </div>
    </main>
  );
}
