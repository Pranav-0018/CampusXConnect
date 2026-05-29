import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Users, HelpCircle, FileCode, CheckCircle, Award, ArrowRight } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * 12; // tilt angle up to 12 degrees
    const rotateY = ((centerX - x) / centerX) * 12;
    
    el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    
    const glow = el.querySelector('.glow-layer') as HTMLDivElement;
    if (glow) {
      glow.style.opacity = '1';
      glow.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0) 80%)`;
    }
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    const glow = el.querySelector('.glow-layer') as HTMLDivElement;
    if (glow) {
      glow.style.opacity = '0';
    }
  };

  const features = [
    {
      icon: <BookOpen className="w-6 h-6 text-violet-500" />,
      title: "Interactive Campus Feed",
      description: "Share college events, announcements, and thoughts. Follow classmates and professors to stay updated."
    },
    {
      icon: <Users className="w-6 h-6 text-blue-500" />,
      title: "Clubs & Events RSVP",
      description: "Host workshops, tech events, and hackathons. Teachers schedule directly, and students RSVP to claim limited seats."
    },
    {
      icon: <HelpCircle className="w-6 h-6 text-indigo-500" />,
      title: "Direct Query Portal",
      description: "Post academic questions and get verified answers directly from teachers or experienced seniors."
    },
    {
      icon: <FileCode className="w-6 h-6 text-purple-500" />,
      title: "Project Showcase Portfolio",
      description: "Showcase coding projects, link GitHub repos, and gather feedback through upvotes and comments."
    }
  ];

  const stats = [
    { value: "4.8k+", label: "Active Students" },
    { value: "120+", label: "Verified Faculty" },
    { value: "1.2k+", label: "Projects Completed" },
    { value: "350+", label: "Events Organized" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-tr from-gray-50 via-white to-gray-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 overflow-hidden text-gray-800 dark:text-gray-200">
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 max-w-7xl mx-auto px-4 text-center">
        {/* Background Gradients */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-tr from-violet-600/10 to-blue-600/10 dark:from-violet-500/5 dark:to-blue-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-violet-50 border border-violet-100 text-violet-700 dark:bg-violet-950/30 dark:border-violet-900/30 dark:text-violet-400 text-xs font-semibold mb-6">
            <Award className="w-4 h-4 fill-violet-300 dark:fill-violet-950 stroke-violet-600 dark:stroke-violet-400" />
            <span>The All-In-One Campus Hub</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 bg-clip-text text-transparent dark:from-violet-400 dark:via-indigo-350 dark:to-blue-400 mb-6 font-poppins">
            Your Campus, Connected.
          </h1>

          <p className="text-base sm:text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed font-inter">
            Collaborate on projects, register for workshops, consult with verified professors, and level up your university journey in one unified social platform.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link
              to="/signup"
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-medium shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30 hover:scale-102 transition-all flex items-center justify-center gap-2"
            >
              <span>Join Your College Hub</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl border border-gray-200 bg-white/60 dark:border-gray-800 dark:bg-gray-900/40 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-gray-900/80 transition-all flex items-center justify-center"
            >
              Sign In
            </Link>
          </div>
        </motion.div>

        {/* 3D Campus Cards Stack (Up and Down) */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-20 flex flex-col gap-8 max-w-4xl mx-auto"
        >
          {/* Card 1 (Up / Campus Panoramic Aerial) */}
          <div 
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="group relative rounded-3xl overflow-hidden bg-white/70 border border-gray-150 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-2xl transition-all duration-200 ease-out cursor-pointer flex flex-col md:flex-row justify-between text-left"
            style={{ transformStyle: 'preserve-3d', transition: 'transform 0.15s ease-out' }}
          >
            <div className="relative overflow-hidden md:w-2/3 aspect-[21/9] md:aspect-[16/9]">
              <img 
                src="/campus2.jpg" 
                alt="SRM Main Campus Aerial View" 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-102"
                style={{ transform: 'translateZ(20px)' }}
              />
              <div className="glow-layer absolute inset-0 pointer-events-none transition-opacity duration-300 opacity-0" />
            </div>
            <div className="p-6 md:w-1/3 flex flex-col justify-center bg-gradient-to-t md:bg-gradient-to-l from-white to-white/90 dark:from-gray-900 dark:to-gray-900/90 relative" style={{ transform: 'translateZ(30px)' }}>
              <div className="flex justify-between items-center mb-2">
                <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded bg-blue-100 text-blue-750 dark:bg-blue-950/40 dark:text-blue-400">
                  Campus Panorama
                </span>
              </div>
              <h3 className="text-base font-bold text-gray-850 dark:text-white font-poppins mb-1">
                SRM UNIVERSITY
              </h3>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">
                Connect and coordinate across all principal campus clusters, fully integrated into a single high-performance student portal.
              </p>
            </div>
          </div>

          {/* Card 2 (Down / Tech Park Close-up) */}
          <div 
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="group relative rounded-3xl overflow-hidden bg-white/70 border border-gray-150 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-2xl transition-all duration-200 ease-out cursor-pointer flex flex-col md:flex-row-reverse justify-between text-left"
            style={{ transformStyle: 'preserve-3d', transition: 'transform 0.15s ease-out' }}
          >
            <div className="relative overflow-hidden md:w-2/3 aspect-[21/9] md:aspect-[16/9]">
              <img 
                src="/campus1.jpg" 
                alt="SRM Tech Park Building" 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-102"
                style={{ transform: 'translateZ(20px)' }}
              />
              <div className="glow-layer absolute inset-0 pointer-events-none transition-opacity duration-300 opacity-0" />
            </div>
            <div className="p-6 md:w-1/3 flex flex-col justify-center bg-gradient-to-t md:bg-gradient-to-r from-white to-white/90 dark:from-gray-900 dark:to-gray-900/90 relative" style={{ transform: 'translateZ(30px)' }}>
              <div className="flex justify-between items-center mb-2">
                <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded bg-violet-100 text-violet-750 dark:bg-violet-950/40 dark:text-violet-400">
                  Tech Park
                </span>
              </div>
              <h3 className="text-base font-bold text-gray-850 dark:text-white font-poppins mb-1">
                Kattankulathur Hub
              </h3>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">
                Home to the premium research labs, incubator centers, and active student clubs in the signature SRM Tech Park facility.
              </p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Stats Counter Section */}
      <section className="py-16 bg-gray-50/50 dark:bg-gray-900/30 border-y border-gray-100 dark:border-gray-850/60">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map((stat, idx) => (
            <div key={idx}>
              <h3 className="text-3xl sm:text-4xl font-extrabold text-violet-600 dark:text-violet-400 font-poppins mb-1.5">
                {stat.value}
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold font-poppins mb-4 bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
            Everything You Need to Succeed
          </h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-lg mx-auto">
            Ditch generic social networks. Work, study, and grow in a space built exclusively for academics.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {features.map((feat, idx) => (
            <div 
              key={idx} 
              className="flex gap-4 p-6 rounded-2xl bg-white/70 border border-gray-150 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm hover:shadow-md hover:border-violet-200/50 transition-all"
            >
              <div className="flex-shrink-0 p-3 rounded-xl bg-gray-50 dark:bg-gray-850 h-fit">
                {feat.icon}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2 font-poppins">
                  {feat.title}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-inter">
                  {feat.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>



      {/* Call to Action Footer */}
      <footer className="py-16 text-center max-w-7xl mx-auto px-4 border-t border-gray-100 dark:border-gray-855/60">
        <h2 className="text-2xl sm:text-3xl font-bold font-poppins mb-4">Ready to Connect?</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-8 max-w-md mx-auto">
          Sign up with your university email in less than a minute and collaborate.
        </p>
        <Link
          to="/signup"
          className="px-8 py-3 rounded-full bg-violet-600 text-white font-medium shadow-md shadow-violet-500/10 hover:bg-violet-750 transition-all inline-block"
        >
          Create Account
        </Link>
        <p className="text-xs text-gray-400 dark:text-gray-550 mt-12">
          &copy; 2026 CampusXConnect. All rights reserved. Designed for college ecosystems.
        </p>
      </footer>

    </div>
  );
};
