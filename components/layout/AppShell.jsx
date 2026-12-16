import AppSidebar from '@/components/layout/AppSidebar';

export default function AppShell({ children }) {
  return (
    <div className="min-h-screen">
      <AppSidebar />
      <main className="app-main">
        <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 md:px-10 md:py-10">{children}</div>
      </main>
    </div>
  );
}
