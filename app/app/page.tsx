
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Calendar, Users, Clock, Zap, ArrowRight } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-sm bg-white/70 border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">GroupScheduler</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/join">
              <Button variant="ghost">Join Room</Button>
            </Link>
            <Link href="/login">
              <Button variant="outline">Sign In</Button>
            </Link>
            <Link href="/signup">
              <Button className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 py-20 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-md mb-8">
          <Zap className="w-4 h-4 text-yellow-500" />
          <span className="text-sm font-medium text-gray-700">Fast & Simple Group Scheduling</span>
        </div>
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
          Find the Perfect Time
          <br />
          <span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
            That Works for Everyone
          </span>
        </h1>
        <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
          Stop the endless back-and-forth emails. Create a room, share a code, and let everyone pick their availability in real-time.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link href="/signup">
            <Button size="lg" className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-lg px-8">
              Create Your First Room
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
          <Link href="/join">
            <Button size="lg" variant="outline" className="text-lg px-8">
              Join with Code
            </Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-14 h-14 rounded-xl bg-blue-100 flex items-center justify-center mb-6">
              <Calendar className="w-7 h-7 text-blue-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Simple Room Creation</h3>
            <p className="text-gray-600">
              Create a scheduling room in seconds with a unique 6-digit code. Set your time window and share instantly.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-14 h-14 rounded-xl bg-purple-100 flex items-center justify-center mb-6">
              <Users className="w-7 h-7 text-purple-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Real-Time Collaboration</h3>
            <p className="text-gray-600">
              See everyone's availability update live. No registration needed for participants - just join and select times.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-14 h-14 rounded-xl bg-pink-100 flex items-center justify-center mb-6">
              <Clock className="w-7 h-7 text-pink-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Smart Overlap Detection</h3>
            <p className="text-gray-600">
              Instantly see the best times when most participants are available. Dashboard highlights conflicts and top slots.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-3xl p-12 text-white shadow-2xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Schedule Smarter?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands coordinating meetings without the hassle
          </p>
          <Link href="/signup">
            <Button size="lg" className="bg-white text-purple-600 hover:bg-gray-100 text-lg px-10">
              Start Free Now
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-4 py-8 border-t border-gray-200">
        <div className="text-center text-gray-600 text-sm">
          © 2025 GroupScheduler. Built for seamless collaboration.
        </div>
      </footer>
    </div>
  );
}
