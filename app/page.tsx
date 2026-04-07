import { Header } from '@/components/header'
import { WebPConverter } from '@/components/webp-converter'

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8 md:py-12">
        <WebPConverter />
      </main>
      <footer className="border-t border-border py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Built with Next.js and the Canvas API. No server uploads required.</p>
        </div>
      </footer>
    </div>
  )
}
