'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabaseClient';

export default function UpdatePassword() {
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const supabase = createClient();

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const { error } = await supabase.auth.updateUser({
            password: password
        });

        if (error) {
            setError(error.message);
            setLoading(false);
        } else {
            router.push('/dashboard');
            router.refresh();
        }
    };

    return (
        <div className="flex min-h-screen w-full bg-[#f4f4f0] dark:bg-[#111111] transition-colors duration-200">
            
            {/* Left Side: Image / Brand Banner */}
            <div className="hidden lg:flex lg:w-1/2 relative border-r-4 border-black dark:border-white/20 overflow-hidden">
                <div className="absolute inset-0 bg-[#FFD700] mix-blend-multiply dark:mix-blend-color-burn opacity-30 z-10" />
                
                <div className="absolute top-8 left-8 z-20 bg-white border-2 border-black px-4 py-2 shadow-[4px_4px_0px_#000]">
                    <span className="font-black text-black uppercase tracking-widest text-sm">
                        Security Update
                    </span>
                </div>

                <img 
                    src="https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?q=80&w=2070&auto=format&fit=crop" 
                    alt="Code / Tech Matrix" 
                    className="absolute inset-0 w-full h-full object-cover grayscale contrast-125"
                />
            </div>

            {/* Right Side: Form Container */}
            <div className="flex flex-col justify-center w-full lg:w-1/2 px-6 py-12 sm:px-12 xl:px-24">
                
                <div className="w-full max-w-md mx-auto">
                    {/* Header */}
                    <div className="mb-10">
                        <h1 className="text-4xl sm:text-5xl font-black uppercase tracking-tight text-black dark:text-white mb-2">
                            New Password
                        </h1>
                        <p className="text-sm font-bold uppercase tracking-wider text-gray-600 dark:text-gray-400">
                            Secure your intelligence access
                        </p>
                    </div>

                    {/* Brutalist Form */}
                    <form className="space-y-6" onSubmit={handleUpdate}>
                        
                        {/* Password Input */}
                        <div className="space-y-2">
                            <label htmlFor="password" className="block text-sm font-black uppercase tracking-wider text-black dark:text-white">
                                New Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full p-4 bg-white dark:bg-[#222] text-black dark:text-white font-bold border-2 border-black dark:border-white/20 shadow-[4px_4px_0px_#000] dark:shadow-[4px_4px_0px_#ffffff20] focus:outline-none focus:translate-y-[2px] focus:translate-x-[2px] focus:shadow-[2px_2px_0px_#000] dark:focus:shadow-[2px_2px_0px_#ffffff20] transition-all rounded-none placeholder:text-gray-400 dark:placeholder:text-gray-600"
                            />
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="bg-red-500 border-2 border-black p-3 text-black font-bold uppercase tracking-wider text-xs shadow-[4px_4px_0px_#000]">
                                {error}
                            </div>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full mt-8 py-4 bg-[#FFD700] hover:bg-[#FFC000] disabled:bg-gray-300 text-black font-black uppercase tracking-widest border-2 border-black shadow-[6px_6px_0px_#000] active:translate-y-[4px] active:translate-x-[4px] active:shadow-[2px_2px_0px_#000] transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? 'UPDATING...' : 'UPDATE PASSWORD'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}