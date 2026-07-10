'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/useAuthStore';
import { ArrowRight, GraduationCap, Sparkles, BookOpen, Clock, Compass, ShieldCheck, Mail, Phone, MapPin } from 'lucide-react';

export default function HomePage() {
  const { isAuthenticated, user, checkAuth, isLoading } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Navigation Header */}
      <header className="bg-white border-b border-gray-250 py-4 px-6 md:px-12 flex justify-between items-center z-10 shadow-sm">
        <div className="flex items-center space-x-3">
          <img src="/logo.png" alt="Madariz Logo" className="h-10 w-auto object-contain" />
          <div className="flex flex-col">
            <span className="text-base font-black text-gray-950 leading-tight tracking-tight">MADARIZ</span>
            <span className="text-[9px] uppercase font-bold text-indigo-700 tracking-wider">International School</span>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          {isLoading ? (
            <div className="h-5 w-5 animate-spin rounded-full border-t-2 border-b-2 border-indigo-600"></div>
          ) : isAuthenticated && user ? (
            <Link
              href={user.role === 'admission_team' ? '/admissions' : '/students'}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition-all shadow-sm flex items-center space-x-1.5"
            >
              <span>Go to Portal</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-sm font-semibold text-gray-600 hover:text-gray-950 transition-colors">
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition-all shadow-sm"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex-1 py-16 px-6 md:px-12 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center space-x-2 bg-indigo-50 border border-indigo-100 rounded-full px-3 py-1 text-indigo-700 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Admissions Open for Term 2026/2027</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-gray-950 tracking-tight leading-tight">
            Nurturing Excellence, <br />
            <span className="text-indigo-600">Inspiring Minds.</span>
          </h1>
          <p className="text-base text-gray-600 leading-relaxed max-w-xl">
            Welcome to Madariz International School (Al Khobar, Saudi Arabia). We deliver a globally recognized CBSE curriculum centered around inquiry-based, hands-on learning to shape your child's future.
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            <Link
              href={isAuthenticated ? (user?.role === 'admission_team' ? '/admissions' : '/students') : '/register'}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm shadow-lg hover:shadow-indigo-200/50 hover:translate-y-[-1px] transition-all flex items-center space-x-2"
            >
              <span>Apply for Admission</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="px-6 py-3 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded-xl font-bold text-sm transition-all shadow-sm"
            >
              ERP Parent Portal
            </Link>
          </div>
        </div>

        {/* Hero Features Card */}
        <div className="lg:col-span-5 bg-white border border-gray-200 p-8 rounded-3xl shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-bl-2xl">
            Saudi Arabia
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-6">Our Core Pillars</h3>
          
          <div className="space-y-6">
            <div className="flex items-start space-x-4">
              <div className="p-2.5 bg-indigo-50 text-indigo-700 rounded-xl flex-shrink-0">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900">CBSE Curriculum</h4>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  Rigorous academic standards combined with continuous child-centered evaluation.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="p-2.5 bg-indigo-50 text-indigo-700 rounded-xl flex-shrink-0">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900">Inquiry-based Learning</h4>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  Fostering critical thinking, STEM problem-solving, and experimental discovery.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="p-2.5 bg-indigo-50 text-indigo-700 rounded-xl flex-shrink-0">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900">Global Perspective</h4>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  Preparing students for international careers while honoring Kingdom culture.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Admission Workflow Guide */}
      <section className="bg-white border-t border-b border-gray-200 py-16 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-3 mb-12">
            <h2 className="text-3xl font-black text-gray-950 tracking-tight">Admission Workflow</h2>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              Follow these simple steps to enroll your child into Madariz International School.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-slate-50 border border-gray-205 p-6 rounded-2xl relative">
              <span className="absolute top-4 right-4 text-3xl font-black text-indigo-100 select-none">01</span>
              <h4 className="text-sm font-bold text-gray-950 mt-4">1. Register Profile</h4>
              <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                Create your Parent account in our ERP Portal to unlock applications.
              </p>
            </div>

            <div className="bg-slate-50 border border-gray-205 p-6 rounded-2xl relative">
              <span className="absolute top-4 right-4 text-3xl font-black text-indigo-100 select-none">02</span>
              <h4 className="text-sm font-bold text-gray-950 mt-4">2. Enter Details</h4>
              <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                Fill out student particulars including past academic school history.
              </p>
            </div>

            <div className="bg-slate-50 border border-gray-205 p-6 rounded-2xl relative">
              <span className="absolute top-4 right-4 text-3xl font-black text-indigo-100 select-none">03</span>
              <h4 className="text-sm font-bold text-gray-950 mt-4">3. Book Exam Slot</h4>
              <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                Process mock fees and schedule a slot for the child's entrance exam.
              </p>
            </div>

            <div className="bg-slate-50 border border-gray-205 p-6 rounded-2xl relative">
              <span className="absolute top-4 right-4 text-3xl font-black text-indigo-100 select-none">04</span>
              <h4 className="text-sm font-bold text-gray-950 mt-4">4. Get Results</h4>
              <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                Track marks, view assigned classroom grade, and complete admissions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Info */}
      <footer className="bg-slate-900 text-slate-400 py-12 px-6 md:px-12 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <span className="font-extrabold text-white text-base">MADARIZ</span>
            </div>
            <p className="leading-relaxed text-slate-400">
              Approved CBSE school providing high-quality English medium education in the Eastern Province.
            </p>
          </div>

          <div className="space-y-4">
            <h4 className="font-bold text-white uppercase tracking-wider">Contact Info</h4>
            <ul className="space-y-2">
              <li className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-indigo-400" />
                <span>Al Khobar / Dhahran, Eastern Province, KSA</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="h-4 w-4 text-indigo-400" />
                <span>+966 133310071</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="h-4 w-4 text-indigo-400" />
                <span>admissions@madariz.com</span>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="font-bold text-white uppercase tracking-wider">Accreditations</h4>
            <div className="flex items-center space-x-3 bg-slate-800 p-3 rounded-lg border border-slate-700">
              <ShieldCheck className="h-8 w-8 text-indigo-400 flex-shrink-0" />
              <div>
                <p className="font-bold text-white leading-none">CBSE Affiliated</p>
                <p className="text-[10px] text-slate-400 mt-1">Globally Recognized Curriculum Standard</p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto border-t border-slate-800 mt-8 pt-6 text-center text-[10px] text-slate-500">
          &copy; {new Date().getFullYear()} Madariz International School. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
