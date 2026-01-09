import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 gap-4">
      <h1 className="text-3xl font-bold tracking-tighter">Beauty Log</h1>
      <div className="flex gap-2">
        <Button variant="outline" asChild>
          <Link href="/login?force=true">LOGIN</Link>
        </Button>
      </div>
    </main>
  );
}
