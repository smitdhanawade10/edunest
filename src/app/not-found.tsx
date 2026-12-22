import Link from "next/link";
import { Compass } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto flex flex-1 max-w-lg flex-col items-center justify-center px-4 py-20 text-center">
        <div className="animate__animated animate__zoomIn mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <Compass className="h-8 w-8" />
        </div>
        <p className="animate__animated animate__fadeInUp anim-delay-1 text-sm font-bold uppercase tracking-widest text-brand">404</p>
        <h1 className="animate__animated animate__fadeInUp anim-delay-1 mt-2 font-display text-3xl font-bold tracking-tight text-foreground">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-muted">
          The page you&apos;re looking for doesn&apos;t exist or may have been moved.
        </p>
        <div className="mt-7 flex gap-3">
          <Link href="/">
            <Button>Go Home</Button>
          </Link>
          <Link href="/courses">
            <Button variant="outline">Browse Courses</Button>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
