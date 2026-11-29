import { Suspense } from 'react';
import { GraduationCap } from 'lucide-react';
import { useAuthBootstrap } from './hooks/useAuthBootstrap';
import { useRealtime } from './hooks/useRealtime';
import { AppRoutes } from './routes/AppRoutes';
import { ThemeSync } from './components/theme/ThemeSync';

function AppLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F6F8] px-4">
      <div className="flex flex-col items-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-[#172B45] text-white shadow-card">
          <GraduationCap className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-lg font-semibold tracking-tight text-[#172B45]">
          Smart Campus Hub
        </h1>
        <p className="mt-1 text-xs font-medium text-[#64748B]">
          Loading institutional workspace...
        </p>
        <div className="mt-5 h-1 w-40 overflow-hidden rounded-full bg-[#E2E8F0]">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-[#356B9A]" />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  useAuthBootstrap();
  useRealtime();

  return (
    <>
      <ThemeSync />
      <Suspense fallback={<AppLoader />}>
        <AppRoutes />
      </Suspense>
    </>
  );
}
