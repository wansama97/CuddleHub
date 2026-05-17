import { Wrench } from "lucide-react";

export function FollowUp() {
  return (
    <div className="flex flex-col items-center justify-center h-[70vh] text-center space-y-6">
      <div className="bg-stone-100 p-6 rounded-full inline-flex items-center justify-center">
        <Wrench className="h-12 w-12 text-stone-500" />
      </div>
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900 mb-2">Halaman Sedang Diselenggara</h1>
        <p className="text-stone-500 max-w-md mx-auto">
          Halaman Follow-Up kini sedang diselenggara dan akan dikemaskini.
          <br />Sila semak semula nanti.
        </p>
      </div>
    </div>
  );
}
