import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="bg-surface-900 text-white mt-20">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center font-bold text-lg">L</div>
            <span className="font-bold text-xl tracking-tight">Lokalify</span>
          </div>
          <p className="text-sm text-white/50 leading-relaxed">Find trusted local service providers near you.</p>
        </div>
        <div>
          <h4 className="font-semibold text-sm mb-3 text-white/80 uppercase tracking-wider">Services</h4>
          <ul className="space-y-2 text-sm text-white/50">
            {['Electrician','Plumber','Maid','Mechanic','Salon','Driver'].map(s => (
              <li key={s}><Link to={`/services?category=${s}`} className="hover:text-white transition-colors">{s}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-sm mb-3 text-white/80 uppercase tracking-wider">Company</h4>
          <ul className="space-y-2 text-sm text-white/50">
            <li><Link to="/" className="hover:text-white transition-colors">About Us</Link></li>
            <li><Link to="/" className="hover:text-white transition-colors">Careers</Link></li>
            <li><Link to="/" className="hover:text-white transition-colors">Blog</Link></li>
            <li><Link to="/" className="hover:text-white transition-colors">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-sm mb-3 text-white/80 uppercase tracking-wider">Legal</h4>
          <ul className="space-y-2 text-sm text-white/50">
            <li><Link to="/" className="hover:text-white transition-colors">Privacy Policy</Link></li>
            <li><Link to="/" className="hover:text-white transition-colors">Terms of Service</Link></li>
            <li><Link to="/" className="hover:text-white transition-colors">Refund Policy</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 mt-8 pt-6 text-center text-sm text-white/30">
        © {new Date().getFullYear()} Lokalify. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
