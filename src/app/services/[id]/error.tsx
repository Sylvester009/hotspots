"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";

export default function ServiceDetailsError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main
      id="main"
      className="page-container flex flex-1 items-center justify-center py-16"
    >
      <Card className="w-full max-w-lg p-6 text-center sm:p-8">
        <CardTitle className="text-xl">
          We couldn&apos;t load this service
        </CardTitle>
        <CardContent className="p-0 pt-3">
          <p className="text-sm leading-6 text-muted-foreground">
            Something went wrong while loading this service. Please try again.
          </p>
          <Button type="button" onClick={retry} className="mt-6">
            Try again
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
