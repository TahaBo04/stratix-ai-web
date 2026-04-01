import { BrandLogo } from "@/components/brand-logo";
import { PageFrame } from "@/components/page-frame";

export default function ForgotPasswordPage() {
  return (
    <PageFrame className="flex min-h-screen items-center justify-center py-16">
      <div className="w-full max-w-md rounded-[2rem] border border-graphite/10 bg-white p-8 shadow-panel">
        <BrandLogo />
        <h1 className="mt-8 text-3xl font-semibold">Reset password</h1>
        <p className="mt-3 text-sm text-graphite/65">We will send you a secure reset link.</p>
        <form className="mt-8 space-y-4">
          <input className="w-full rounded-2xl border border-graphite/10 bg-canvas px-4 py-3" placeholder="Email" />
          <button className="w-full rounded-full bg-graphite px-5 py-3 text-sm font-semibold text-canvas">Send reset link</button>
        </form>
      </div>
    </PageFrame>
  );
}
