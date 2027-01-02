import { createClient } from '@/lib/auth';
import { redirect } from 'next/navigation';
import CodePlayground from '@/components/CodePlayground';

export default async function PlaygroundPage() {
const supabase = await createClient();
const { data: { user } } = await supabase.auth.getUser();

if (!user) {
    redirect('/auth/login');
}

return (
    <div className="min-h-screen bg-[#F1EAD9] dark:bg-[#0a0a0a] flex flex-col pt-4">
        {/* STREAMING_CHUNK:Rendering the page wrapper... */}
        <header className="px-6 py-6 border-b-2 border-dashed border-black dark:border-white/10 max-w-[1400px] mx-auto w-full flex flex-col gap-2">
            <div className="flex items-center gap-3">
                <span className="bg-[#FF9864] border-2 border-black text-black text-[10px] font-mono font-black px-3 py-1 rounded shadow-[2.5px_2.5px_0px_#111111] uppercase tracking-widest flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-black rounded-full animate-pulse" /> Sandbox Mode
                </span>
                <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-black dark:text-white">
                    Algorithmic Trade Sandbox
                </h1>
            </div>
            <p className="text-sm font-bold text-gray-600 dark:text-gray-400">
                Write custom JavaScript strategies, backtest against advanced mathematical models, and analyze returns.
            </p>
        </header>

        <div className="flex-1 p-4 sm:p-6 w-full max-w-[1400px] mx-auto overflow-hidden">
            <CodePlayground />
        </div>
    </div>
);

}