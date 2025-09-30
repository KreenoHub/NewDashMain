import { Header } from "@/components/Header";

export default function DataPage() {
  return (
    <>
      <Header />
      <main className="flex min-h-screen flex-col items-center justify-center p-4">
        <div className="text-center">
          <h1 className="font-headline text-4xl font-bold tracking-tight text-primary sm:text-6xl">
            Main Page
          </h1>
          <p className="mt-4 text-lg text-foreground/80">
            This is the main page content, now on the data page.
          </p>
        </div>
      </main>
    </>
  );
}
