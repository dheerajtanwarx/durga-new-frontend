import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-5">
      <div className="max-w-md text-center">
        <p className="text-[0.7rem] font-semibold uppercase tracking-label text-gold-deep">404</p>
        <h1 className="display mt-4 text-[2rem] leading-tight text-charcoal sm:text-[2.4rem]">
          Page not found
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-charcoal-muted">
          The page you’re looking for doesn’t exist or may have moved. Explore the collection instead.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button href="/shop">Browse the collection</Button>
          <Button href="/" variant="outline">
            Back to home
          </Button>
        </div>
      </div>
    </div>
  );
}
