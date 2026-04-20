
import React from 'react';
import { motion } from 'framer-motion';
import { Search, ShieldCheck, Zap, ArrowRight, UserPlus, LogIn, CheckCircle, Globe, Users, RefreshCw, Star, Github, Twitter, Linkedin } from 'lucide-react';
import { Link } from 'react-router-dom';

const LandingPage = () => {
  const features = [
    {
      icon: <ShieldCheck className="w-8 h-8 text-primary-light" />,
      title: "Secure Domain verification",
      description: "Exclusive access for @mmcoe.edu.in students, ensuring a trusted community."
    },
    {
      icon: <Zap className="w-8 h-8 text-secondary" />,
      title: "Smart Matching Engine",
      description: "Advanced algorithms suggest potential matches based on item metadata."
    },
    {
      icon: <RefreshCw className="w-8 h-8 text-accent" />,
      title: "Real-time Notifications",
      description: "Immediate alerts when a match is found for your lost item."
    }
  ];

  const stats = [
    { label: "Active Users", value: "2,500+" },
    { label: "Items Reported", value: "1,200+" },
    { label: "Items Returned", value: "850+" },
    { label: "Happy Students", value: "98%" }
  ];

  const testimonials = [
    { name: "Aditi S.", role: "Computer Engineering Student", text: "I lost my ID card during the fest and found it here within 2 hours. Life saver!" },
    { name: "Rahul M.", role: "Mechanical Student", text: "The matching algorithm is actually really smart. It suggested a wallet that matched my description perfectly." }
  ];

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      
      {/* Premium Background Elements */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/20 rounded-full blur-[120px] animate-pulse-slow"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/15 rounded-full blur-[100px]"></div>
        <div className="absolute top-[30%] right-[10%] w-[30%] h-[30%] bg-accent/10 rounded-full blur-[80px] animate-float"></div>
      </div>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 max-w-7xl mx-auto text-center">
        <motion.div
           initial={{ opacity: 0, y: 30 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.8 }}
           className="space-y-8"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-card-bg border border-border text-primary-light text-sm font-semibold tracking-wide backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-light opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-light"></span>
            </span>
            Official MMCOE Lost & Found Portal
          </span>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight leading-[1.05] text-text-main">
            <motion.span 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="inline-block"
            >
              Find what you <span className="text-gradient">lost</span>,
            </motion.span>
            <br />
            <motion.span 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="inline-block"
            >
              <span className="text-gradient">faster</span> and <span className="text-gradient">smarter</span> than ever.
            </motion.span>
          </h1>

          <p className="text-text-muted text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
            The premium, secure SaaS platform for campus communities to reclaim what's theirs. Securely verified by your college email.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-8">
            <Link to="/signup" className="btn-primary flex items-center gap-2 group w-full sm:w-auto">
              Get Started for Free <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/browse-found" className="btn-outline w-full sm:w-auto">
              Explore Listings
            </Link>
          </div>
        </motion.div>
      </section>

      {/* How it Works */}
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Reclaiming is Simple.</h2>
          <p className="text-text-muted">Fast, secure, and intuitive process designed for students.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
            {[ 
                { title: "1. Report", text: "Submit a lost or found item with details and images." },
                { title: "2. Matches", text: "Our smart engine finds potential matches automatically." },
                { title: "3. Verify & Reclaim", text: "Answer verification questions and get your item back." }
            ].map((step, i) => (
                <div key={i} className="space-y-4">
                    <h3 className="text-xl font-bold text-primary-light">{step.title}</h3>
                    <p className="text-text-muted">{step.text}</p>
                </div>
            ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-white/[0.01] border-y border-border">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card glass-card-hover p-10 space-y-6"
            >
              <div className="p-4 rounded-2xl bg-card-bg w-fit">{f.icon}</div>
              <h3 className="text-xl font-bold">{f.title}</h3>
              <p className="text-text-muted leading-relaxed">{f.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 px-6 max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
        {stats.map((s, i) => (
          <div key={i} className="space-y-2">
            <h4 className="text-4xl font-extrabold text-text-main">{s.value}</h4>
            <p className="text-text-muted text-sm uppercase tracking-widest">{s.label}</p>
          </div>
        ))}
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6 max-w-5xl mx-auto">
         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {testimonials.map((t, i) => (
                <div key={i} className="glass-card p-8 border-l-4 border-l-primary flex flex-col gap-4">
                    <div className="flex gap-1 text-accent">
                        {[1,2,3,4,5].map(j => <Star key={j} className="w-4 h-4 fill-current" />)}
                    </div>
                    <p className="italic text-gray-300">"{t.text}"</p>
                    <div className="mt-4">
                        <p className="font-bold text-text-main">{t.name}</p>
                        <p className="text-xs text-text-muted">{t.role}</p>
                    </div>
                </div>
            ))}
         </div>
      </section>

      {/* Footer */}
      <footer className="py-20 px-12 border-t border-border max-w-7xl mx-auto mt-20">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="space-y-6">
                <div className="flex items-center gap-3 text-2xl font-bold">
                    <Search className="w-8 h-8 text-primary" />
                    <span>CampusFind</span>
                </div>
                <p className="text-sm text-text-muted leading-relaxed">The dedicated platform for returning lost campus assets through verification and privacy-first claiming.</p>
                <div className="flex gap-4">
                    <Twitter className="w-5 h-5 text-text-muted hover:text-text-main cursor-pointer transition-colors" />
                    <Linkedin className="w-5 h-5 text-text-muted hover:text-text-main cursor-pointer transition-colors" />
                    <Github className="w-5 h-5 text-text-muted hover:text-text-main cursor-pointer transition-colors" />
                </div>
            </div>
            <div>
                <h5 className="font-bold mb-6 text-sm uppercase tracking-widest text-text-muted">Platform</h5>
                <ul className="space-y-4 text-sm text-text-muted">
                    <li><Link to="/browse-found" className="hover:text-text-main transition-colors">Browse Found</Link></li>
                    <li><Link to="/report-lost" className="hover:text-text-main transition-colors">Report Lost</Link></li>
                    <li><Link to="/signup" className="hover:text-text-main transition-colors">Sign Up</Link></li>
                </ul>
            </div>
            <div>
                <h5 className="font-bold mb-6 text-sm uppercase tracking-widest text-text-muted">Support</h5>
                <ul className="space-y-4 text-sm text-text-muted">
                    <li className="hover:text-text-main transition-colors cursor-pointer">Help Center</li>
                    <li className="hover:text-text-main transition-colors cursor-pointer">Terms of Service</li>
                    <li className="hover:text-text-main transition-colors cursor-pointer">Privacy Policy</li>
                </ul>
            </div>
            <div>
                <h5 className="font-bold mb-6 text-sm uppercase tracking-widest text-text-muted">Contact</h5>
                <p className="text-sm text-text-muted mb-2">MMCOE, Karvenagar, Pune</p>
                <p className="text-sm text-text-muted">support@mmcoe.edu.in</p>
            </div>
        </div>
        <div className="mt-20 pt-8 border-t border-border text-center text-xs text-gray-600">
            © 2026 CampusFind. Created with passion for students.
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
