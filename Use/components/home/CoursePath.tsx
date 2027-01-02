'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Lock, BookOpen, Clock, Award, ShieldAlert, Layers, Trophy } from 'lucide-react';

interface Module {
  id: string;
  name: string;
  desc: string;
  xp: string;
  lessons: number;
  duration: string;
  quizQuestions: number;
  unlocked: boolean;
}

interface Track {
  title: string;
  badge: string;
  accentColor: string;
  shadowColor: string;
  modules: Module[];
}

export default function CoursePath() {
  // Track open state per module ID
  const [openModuleId, setOpenModuleId] = useState<string | null>('01');

  const curriculum: Track[] = [
    {
      title: "Track 1: Market Foundations & Architecture",
      badge: "Beginner Core",
      accentColor: "bg-[#EEF7E8] border-l-[#A2CD85]",
      shadowColor: "shadow-[var(--green-dark)]",
      modules: [
        { id: '01', name: 'NGX Ecosystem Basics', desc: 'Understanding the history of the Lagos floor, broker-dealer networks, Central Securities Clearing System (CSCS) registries, and the role of the SEC.', xp: '+100 XP', lessons: 6, duration: '30 mins', quizQuestions: 5, unlocked: true },
        { id: '02', name: 'Market Microstructure & Order Entry', desc: 'Decoding bid-ask spreads, order book queues, market orders, limit orders, and execution price metrics.', xp: '+120 XP', lessons: 5, duration: '25 mins', quizQuestions: 5, unlocked: false },
        { id: '03', name: 'Settlement & Custody Engineering', desc: 'Demystifying the T+2 settlement loop, dematerialization of share certificates, and managing electronic accounts with standard registries.', xp: '+100 XP', lessons: 4, duration: '20 mins', quizQuestions: 4, unlocked: false },
      ]
    },
    {
      title: "Track 2: Corporate Actions & Fundamental Valuation",
      badge: "Intermediate",
      accentColor: "bg-white",
      shadowColor: "shadow-[#111111]",
      modules: [
        { id: '04', name: 'Corporate Actions Mastery', desc: 'Analyzing dividend payouts (interim vs final), qualifying closure dates, bonus issues, stock splits, and share buybacks.', xp: '+150 XP', lessons: 8, duration: '45 mins', quizQuestions: 10, unlocked: false },
        { id: '05', name: 'Financial Statement Deconstruction', desc: 'Navigating balance sheets, income accounts, and cash flow structures of NGX blue chips like Zenith and MTNN.', xp: '+200 XP', lessons: 10, duration: '60 mins', quizQuestions: 10, unlocked: false },
        { id: '06', name: 'Core Pricing Multiples', desc: 'Calculating and applying Earnings Per Share (EPS), Price-to-Earnings (P/E), Dividend Yield, Return on Equity (ROE), and Market Cap.', xp: '+150 XP', lessons: 7, duration: '40 mins', quizQuestions: 8, unlocked: false },
      ]
    },
    {
      title: "Track 3: Advanced Portfolio Strategy & Quant Systems",
      badge: "Advanced Terminal",
      accentColor: "bg-white",
      shadowColor: "shadow-[#111111]",
      modules: [
        { id: '07', name: 'Asymmetric Risk & Volatility Clustering', desc: 'Managing risk tolerances, portfolio hedges, asset class rotations, and spotting systemic microeconomic indicators.', xp: '+250 XP', lessons: 9, duration: '50 mins', quizQuestions: 10, unlocked: false },
        { id: '08', name: 'Algorithmic Execution Backtesting', desc: 'Writing and backtesting rule-based breakout programs, price momentum thresholds, and tracking trailing exit models.', xp: '+300 XP', lessons: 12, duration: '90 mins', quizQuestions: 15, unlocked: false },
      ]
    }
  ];

  const toggleModule = (id: string, isUnlocked: boolean) => {
    if (!isUnlocked) return;
    setOpenModuleId(openModuleId === id ? null : id);
  };

  return (
    <section id="course-path" className="bg-[#F1EAD9] border-t-4 border-black py-20 px-4 select-none">
      <div className="max-w-7xl mx-auto space-y-16">
        
        {/* Academic Head */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="inline-block bg-[#FF9864] border-2 border-black rounded-full px-4 py-1 text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_#000]">
            NGX Professional Academy
          </span>
          <h2 className="text-3xl sm:text-5xl font-black uppercase leading-tight tracking-tight">
            The Complete Roadmap to <br/>
            <span className="text-[#528CF0]">Market Intelligence.</span>
          </h2>
          <p className="text-sm font-bold text-gray-700 max-w-2xl mx-auto leading-relaxed">
            Move from complete beginner to verified financial technician. Progress through sequential, gated tracks covering macroeconomic architecture, blue-chip evaluation, and programmatic simulation.
          </p>
        </div>

        {/* Tracks Content Matrix */}
        <div className="space-y-12">
          {curriculum.map((track, trackIdx) => (
            <div key={trackIdx} className="space-y-4">
              {/* Track Title Indicator */}
              <div className="flex items-center gap-3 px-1">
                <span className="bg-black text-white text-[10px] font-mono font-black px-2.5 py-1 uppercase rounded tracking-wider">
                  {track.badge}
                </span>
                <h3 className="text-sm sm:text-base font-black uppercase tracking-wide text-gray-800">
                  {track.title}
                </h3>
              </div>

              {/* Modules Workspace Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {track.modules.map((m) => {
                  const isOpen = openModuleId === m.id;
                  const isUnlocked = m.unlocked;

                  return (
                    <div
                      key={m.id}
                      onClick={() => toggleModule(m.id, m.unlocked)}
                      className={`border-2 border-black rounded-xl p-5 shadow-[4px_4px_0px_#111111] transition-all duration-200 group h-full flex flex-col justify-between ${
                        isUnlocked 
                          ? `${track.accentColor} border-l-8 cursor-pointer hover:-translate-y-0.5` 
                          : 'bg-[#FBF8F1] opacity-60'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div className={`font-mono text-2xl font-black ${isUnlocked ? 'text-[#A2CD85]' : 'text-black/20'}`}>
                            {m.id}
                          </div>
                          
                          <div className="flex gap-1.5">
                            <span className="bg-[#FF9864] border border-black text-[9px] font-mono font-black rounded px-2 py-0.5 text-black">
                              {m.xp}
                            </span>
                            {isUnlocked ? (
                              <span className="bg-[#A2CD85] border border-black text-[9px] font-mono font-black text-white rounded px-2 py-0.5 uppercase tracking-wide">
                                Unlocked
                              </span>
                            ) : (
                              <span className="bg-gray-200 border border-gray-400 text-[9px] font-mono font-black text-gray-500 rounded px-2 py-0.5 uppercase tracking-wide flex items-center gap-1">
                                <Lock className="w-2.5 h-2.5" /> Locked
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="space-y-1">
                          <h4 className="font-display font-black text-sm uppercase tracking-tight group-hover:text-[#528CF0] transition-colors">
                            {m.name}
                          </h4>
                          <p className="text-xs text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
                            {m.desc}
                          </p>
                        </div>
                      </div>

                      {/* Dropdown Meta Summary */}
                      {isUnlocked && isOpen && (
                        <div className="pt-4 mt-4 border-t border-dashed border-black/10 space-y-4 animate-fadeIn">
                          <div className="grid grid-cols-3 gap-1.5 text-center bg-[#f7f5ec] p-2 border border-black/5 font-mono text-[9px] font-black uppercase text-gray-500">
                            <div>
                              <BookOpen className="w-3.5 h-3.5 mx-auto mb-1 text-gray-400" />
                              {m.lessons} Lessons
                            </div>
                            <div>
                              <Clock className="w-3.5 h-3.5 mx-auto mb-1 text-gray-400" />
                              {m.duration}
                            </div>
                            <div>
                              <Trophy className="w-3.5 h-3.5 mx-auto mb-1 text-gray-400" />
                              {m.quizQuestions}Q Exam
                            </div>
                          </div>

                          <Link 
                            href="/learn" 
                            onClick={(e) => e.stopPropagation()} 
                            className="w-full text-center block bg-[#A2CD85] hover:bg-[#8cc06c] border-2 border-black rounded-lg py-2.5 font-display font-black text-[10px] uppercase shadow-[2px_2px_0_#111111] transition-all active:translate-y-0.5 text-black"
                          >
                            Launch Core Node →
                          </Link>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Global CTA Deck */}
        <div className="text-center pt-4">
          <button className="neo-btn bg-[#FF9864] text-black font-display font-black uppercase text-xs px-8 py-4 shadow-[4px_4px_0px_#111111] hover:bg-[#ff8542] cursor-pointer active:translate-y-0.5 active:shadow-[2px_2px_0px_#111111] transition-all">
            Unlock Full Academic Pass &amp; Credentials →
          </button>
        </div>

      </div>
    </section>
  );
}