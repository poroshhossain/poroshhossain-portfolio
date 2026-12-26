"use client";

import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  console.error("Admin dashboard error:", error);
  return (
    <div className="card mx-auto max-w-md p-8 text-center">
      <h1 className="text-lg font-semibold">Something went wrong</h1>
      <p className="mt-2 text-sm text-muted">
        The dashboard could not load right now. Please try again.
      </p>
      <Button className="mt-6" onClick={reset}>
        <RefreshCw aria-hidden="true" />
        Try again
      </Button>
    </div>
  );
}
