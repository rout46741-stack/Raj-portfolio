import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import SiteNavbar from "@/components/site-navbar";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full bg-background text-foreground">
      <SiteNavbar />
      <main className="flex min-h-screen items-center justify-center pt-24">
      <Card className="mx-4 w-full max-w-md">
        <CardContent className="pt-6">
          <div className="flex mb-4 gap-2">
            <AlertCircle className="h-8 w-8 text-red-500" />
            <h1 className="text-2xl font-bold">404 Page Not Found</h1>
          </div>

          <p className="mt-4 text-sm text-muted-foreground">
            Did you forget to add the page to the router?
          </p>
        </CardContent>
      </Card>
      </main>
    </div>
  );
}
