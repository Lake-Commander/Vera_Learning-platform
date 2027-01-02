'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabaseClient';
import Link from 'next/link';

export default function Register() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const supabase = createClient();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const cleanEmail = email.trim().toLowerCase().replace(/['"]/g, '');

        try {
            const { error } = await supabase.auth.signUp({
                email: cleanEmail,
                password,
                options: {
                    data: {
                        name: name,
                    },
                },
            });

            if (error) {
                console.error('Register error:', error);

                let errorMessage = 'An error occurred during registration. Please try again.';

                if (error.message.includes('User already registered')) {
                    errorMessage = 'Email already registered. Please use a different email or login.';
                } else if (error.message.includes('Password should be at least')) {
                    errorMessage = 'Password is too weak. Use at least 6 characters with a mix of letters and numbers.';
                } else if (error.message.includes('Invalid email')) {
                    errorMessage = 'Invalid email format. Example: name@email.com';
                } else if (error.message.includes('Email') && error.message.includes('already')) {
                    errorMessage = 'Email already registered. Please use a different email or login.';
                } else if (error.message.includes('Unable to validate email address')) {
                    errorMessage = 'Invalid email. Please check your email address.';
                } else if (error.message.includes('rate limit')) {
                    errorMessage = 'Too many attempts. Please wait a moment.';
                }

                setError(errorMessage);
                setLoading(false);
            } else {
                window.location.href = '/dashboard';
            }
        } catch (err) {
            console.error('Unexpected error during registration:', err);
            setError('Unable to connect to server. Please check your internet connection and try again.');
            setLoading(false);
        }
    };

    const handleOAuthLogin = async (provider: 'google' | 'apple') => {
        setLoading(true);
        setError(null);
        try {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: provider,
                options: {
                    redirectTo: `${window.location.origin}/auth/callback`,
                },
            });

            if (error) throw error;
        } catch (err: any) {
            console.error(`Unexpected error during ${provider} registration:`, err);
            setError(err.message || `An unexpected error occurred. Please try again.`);
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen w-full bg-[#f4f4f0] dark:bg-[#111111] transition-colors duration-200">
            
            {/* Left Side: Image / Brand Banner */}
            <div className="hidden lg:flex lg:w-1/2 relative border-r-4 border-black dark:border-white/20 overflow-hidden">
                <div className="absolute inset-0 bg-[#FFD700] mix-blend-multiply dark:mix-blend-color-burn opacity-30 z-10" />
                
                <div className="absolute top-8 left-8 z-20 bg-white border-2 border-black px-4 py-2 shadow-[4px_4px_0px_#000]">
                    <span className="font-black text-black uppercase tracking-widest text-sm">
                        New Account
                    </span>
                </div>

                <img 
                    src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2070&auto=format&fit=crop" 
                    alt="Abstract Data and Network" 
                    className="absolute inset-0 w-full h-full object-cover grayscale contrast-125"
                />
            </div>

            {/* Right Side: Form Container */}
            <div className="flex flex-col justify-center w-full lg:w-1/2 px-6 py-12 sm:px-12 xl:px-24">
                
                <div className="w-full max-w-md mx-auto">
                    {/* Header */}
                    <div className="mb-10">
                        <h1 className="text-4xl sm:text-5xl font-black uppercase tracking-tight text-black dark:text-white mb-2">
                            Sign Up
                        </h1>
                        <p className="text-sm font-bold uppercase tracking-wider text-gray-600 dark:text-gray-400">
                            Create your intelligence account
                        </p>
                    </div>

                    {/* Brutalist Form */}
                    <form className="space-y-6" onSubmit={handleRegister}>
                        
                        {/* Full Name Input */}
                        <div className="space-y-2">
                            <label htmlFor="name" className="block text-sm font-black uppercase tracking-wider text-black dark:text-white">
                                Full Name
                            </label>
                            <input
                                id="name"
                                name="name"
                                type="text"
                                required
                                placeholder="JOHN DOE"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full p-4 bg-white dark:bg-[#222] text-black dark:text-white font-bold border-2 border-black dark:border-white/20 shadow-[4px_4px_0px_#000] dark:shadow-[4px_4px_0px_#ffffff20] focus:outline-none focus:translate-y-[2px] focus:translate-x-[2px] focus:shadow-[2px_2px_0px_#000] dark:focus:shadow-[2px_2px_0px_#ffffff20] transition-all rounded-none placeholder:text-gray-400 dark:placeholder:text-gray-600"
                            />
                        </div>

                        {/* Email Input */}
                        <div className="space-y-2">
                            <label htmlFor="email" className="block text-sm font-black uppercase tracking-wider text-black dark:text-white">
                                Email Address
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                placeholder="CONTACT@EXAMPLE.COM"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full p-4 bg-white dark:bg-[#222] text-black dark:text-white font-bold border-2 border-black dark:border-white/20 shadow-[4px_4px_0px_#000] dark:shadow-[4px_4px_0px_#ffffff20] focus:outline-none focus:translate-y-[2px] focus:translate-x-[2px] focus:shadow-[2px_2px_0px_#000] dark:focus:shadow-[2px_2px_0px_#ffffff20] transition-all rounded-none placeholder:text-gray-400 dark:placeholder:text-gray-600"
                            />
                        </div>

                        {/* Password Input */}
                        <div className="space-y-2">
                            <label htmlFor="password" className="block text-sm font-black uppercase tracking-wider text-black dark:text-white">
                                Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="new-password"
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
                            {loading ? 'CREATING ACCOUNT...' : 'START YOUR JOURNEY'}
                        </button>
                    </form>

                    {/* OAuth Divider */}
                    <div className="flex items-center gap-4 my-8 text-xs font-black uppercase tracking-[0.12em] text-gray-500 dark:text-gray-400">
                        <div className="flex-1 h-[2px] bg-black dark:bg-white/20"></div>
                        OR CONTINUE WITH
                        <div className="flex-1 h-[2px] bg-black dark:bg-white/20"></div>
                    </div>

                    {/* Social Logins */}
                    <div className="space-y-4">
                        <button
                            type="button"
                            onClick={() => handleOAuthLogin('google')}
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-3 py-4 bg-white dark:bg-[#222] text-black dark:text-white font-black uppercase tracking-widest border-2 border-black dark:border-white/20 shadow-[4px_4px_0px_#000] dark:shadow-[4px_4px_0px_#ffffff20] active:translate-y-[2px] active:translate-x-[2px] active:shadow-[2px_2px_0px_#000] dark:active:shadow-[2px_2px_0px_#ffffff20] transition-all disabled:opacity-70 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-[#333]"
                        >
                            <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 01-11.3 8 12 12 0 11 0-24 11.9 11.9 0 018.4 3.3l5.7-5.7A20 20 0 1024 44a20 20 0 0019.6-16 20 20 0 000-7.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8A12 12 0 0124 12c3.1 0 6 1.2 8.4 3.3l5.7-5.7A20 20 0 006.3 14.7z"/><path fill="#4CAF50" d="M24 44a20 20 0 0013.5-5.2l-6.2-5.2a12 12 0 01-7.3 2.4 12 12 0 01-11.3-8l-6.6 5.1A20 20 0 0024 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 01-4.1 5.6l6.2 5.2a20 20 0 006.2-13.3 20 20 0 000-5z"/></svg>
                            Google
                        </button>
                        
                        <button
                            type="button"
                            onClick={() => handleOAuthLogin('apple')}
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-3 py-4 bg-black text-white font-black uppercase tracking-widest border-2 border-black dark:border-white/20 shadow-[4px_4px_0px_#000] dark:shadow-[4px_4px_0px_#ffffff20] active:translate-y-[2px] active:translate-x-[2px] active:shadow-[2px_2px_0px_#000] dark:active:shadow-[2px_2px_0px_#ffffff20] transition-all disabled:opacity-70 disabled:cursor-not-allowed hover:bg-gray-900"
                        >
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M16.4 12.7c0-2.1 1.7-3 1.8-3.1a3.9 3.9 0 00-3.1-1.7c-1.3-.1-2.6.8-3.3.8s-1.7-.8-2.8-.8a4.1 4.1 0 00-3.5 2.1c-1.5 2.6-.4 6.5 1.1 8.6.7 1 1.6 2.2 2.7 2.1s1.5-.7 2.9-.7 1.7.7 2.8.7c1.2 0 1.9-1 2.6-2a8.7 8.7 0 001.2-2.4 3.7 3.7 0 01-2.4-3.6zM14.2 6.3a3.5 3.5 0 00.9-2.6 3.7 3.7 0 00-2.4 1.2 3.4 3.4 0 00-.9 2.5 3 3 0 002.4-1.1z"/></svg>
                            Apple
                        </button>
                    </div>

                    {/* Footer Link */}
                    <div className="mt-10 pt-6 border-t-2 border-dashed border-black/20 dark:border-white/20 text-center">
                        <span className="text-sm font-bold text-gray-600 dark:text-gray-400">
                            ALREADY A MEMBER?{' '}
                        </span>
                        <Link 
                            href="/auth/login" 
                            className="text-sm font-black uppercase text-black dark:text-white hover:underline underline-offset-4 decoration-2 decoration-[#FFD700]"
                        >
                            Sign In
                        </Link>
                    </div>

                </div>
            </div>
        </div>
    );
}