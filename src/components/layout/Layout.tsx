import { Outlet } from "react-router-dom";
import { Header } from "./Header";

export function Layout() {
  return (
    <div className="min-h-screen bg-stone-50/50 font-sans text-stone-900 selection:bg-rose-100 selection:text-rose-900">
      <Header />
      <main className="mx-auto w-full max-w-full px-6 py-8 md:px-8">
        <Outlet />
      </main>
    </div>
  );
}
