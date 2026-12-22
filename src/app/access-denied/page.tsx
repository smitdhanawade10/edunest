import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";

export default function AccessDeniedPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto flex flex-1 max-w-lg flex-col items-center justify-center px-4 py-20 text-center">
        <div className="animate__animated animate__zoomIn mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <p className="animate__animated animate__fadeInUp anim-delay-1 text-sm font-bold uppercase tracking-widest text-rose-600">
          403 · Access Denied
        </p>
        <h1 className="animate__animated animate__fadeInUp anim-delay-1 mt-2 font-display text-3xl font-bold tracking-tight text-foreground">
          You don&apos;t have permission
        </h1>
        <p className="mt-2 text-sm text-muted">
          Your account role does not allow viewing or changing this resource. If you believe this is a mistake, sign in with the right account or contact the portal admin.
        </p>
        <div className="mt-7 flex gap-3">
          <Link href="/">
            <Button>Return Home</Button>
          </Link>
          <Link href="/login">
            <Button variant="outline">Switch Account</Button>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
