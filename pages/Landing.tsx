import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Accordion, Input } from '../components/UI';
import { api } from '../services/api';
import { Service } from '../types';
import { Scissors, Calendar, Star, MapPin, Phone, Mail, ArrowRight, Instagram, Facebook, Twitter, Menu, X, Check } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  // Handle scroll effect for navbar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch Services
  useEffect(() => {
    const loadServices = async () => {
      try {
        const data = await api.getServices();
        setServices(data);
      } catch (e) {
        console.error("Failed to load services");
      } finally {
        setLoading(false);
      }
    };
    loadServices();
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 overflow-x-hidden">
      <style>{`
        html { scroll-behavior: smooth; }
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-scroll {
          animation: scroll 40s linear infinite;
          width: max-content;
        }
        /* Pause animation on hover OR when focus is within (keyboard navigation) */
        .animate-scroll:hover,
        .animate-scroll:focus-within {
          animation-play-state: paused;
        }

        /* Fade In Up Animation */
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.8s ease-out forwards;
          opacity: 0;
        }
        .delay-100 { animation-delay: 0.1s; }
        .delay-200 { animation-delay: 0.2s; }
        .delay-300 { animation-delay: 0.3s; }
      `}</style>

      {/* --- Navbar --- */}
      <nav className={`fixed w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-white/90 backdrop-blur-md shadow-sm py-3' : 'bg-transparent py-5'}`} role="navigation" aria-label="Main Navigation">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex justify-between items-center">
          <button 
            className="flex items-center space-x-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-pink rounded-lg p-1"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="His & Her's Salon Home"
          >
            <div className="w-10 h-10 bg-gradient-to-br from-brand-pink to-brand-purple rounded-full flex items-center justify-center text-white font-bold shadow-lg">
              <Scissors size={20} aria-hidden="true" />
            </div>
            <span className="text-xl font-bold tracking-tight">His & Her's</span>
          </button>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            {['About', 'Services', 'FAQ', 'Contact'].map((item) => (
              <button 
                key={item}
                onClick={() => scrollToSection(item.toLowerCase())}
                className="text-sm font-medium text-gray-600 hover:text-brand-pink transition-colors focus:outline-none focus:text-brand-pink focus:underline"
              >
                {item}
              </button>
            ))}
          </div>

          <div className="hidden md:flex items-center space-x-4">
            <button 
              onClick={() => navigate('/auth', { state: { mode: 'login' } })}
              className="text-sm font-bold text-gray-700 hover:text-brand-pink transition-colors px-2 focus:outline-none focus:ring-2 focus:ring-brand-pink rounded"
            >
              Login
            </button>
            <Button onClick={() => navigate('/auth', { state: { mode: 'signup' } })} size="md">Book Now</Button>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
              className="text-gray-800 p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-pink"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
            >
              {mobileMenuOpen ? <X size={28} aria-hidden="true" /> : <Menu size={28} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        {mobileMenuOpen && (
          <div id="mobile-menu" className="absolute top-full left-0 w-full bg-white shadow-lg py-6 px-4 flex flex-col space-y-4 md:hidden border-t border-gray-100">
             {['About', 'Services', 'FAQ', 'Contact'].map((item) => (
              <button 
                key={item}
                onClick={() => scrollToSection(item.toLowerCase())}
                className="text-lg font-medium text-gray-800 py-2 border-b border-gray-50 text-left focus:outline-none focus:text-brand-pink"
              >
                {item}
              </button>
            ))}
             <div className="flex flex-col gap-3 mt-4">
                <Button onClick={() => navigate('/auth', { state: { mode: 'login' } })} variant="outline" className="w-full">Login</Button>
                <Button onClick={() => navigate('/auth', { state: { mode: 'signup' } })} className="w-full">Book Appointment</Button>
             </div>
          </div>
        )}
      </nav>

      {/* --- Hero Section --- */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden bg-brand-bg" aria-labelledby="hero-heading">
        {/* Decorative Blobs */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>

        <div className="max-w-7xl mx-auto px-4 md:px-6 relative z-10 text-center">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-white border border-pink-100 text-brand-pink text-sm font-medium mb-6 shadow-sm animate-fade-in-up">
            <Star size={14} className="mr-2 fill-current" aria-hidden="true" /> Rated #1 Salon in City Center
          </div>
          <h1 id="hero-heading" className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight tracking-tight animate-fade-in-up delay-100">
            Beauty & Elegance <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-pink to-brand-purple">Redefined.</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed animate-fade-in-up delay-200">
            Experience world-class styling for him and her. From precision haircuts to luxury spa treatments, we curate the perfect look for your unique lifestyle.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4 animate-fade-in-up delay-300">
            <Button onClick={() => navigate('/auth', { state: { mode: 'signup' } })} size="xl" className="w-full sm:w-auto shadow-brand-pink/30">
              Book Your Visit
            </Button>
            <Button onClick={() => scrollToSection('services')} variant="ghost" size="xl" className="w-full sm:w-auto">
              View Services
            </Button>
          </div>
        </div>
      </section>

      {/* --- About Section --- */}
      <section id="about" className="py-24 bg-white scroll-mt-28" aria-labelledby="about-heading">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="relative">
               <div className="aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl transform rotate-2 hover:rotate-0 transition-all duration-500">
                 <img src="https://images.unsplash.com/photo-1560066984-138dadb4c035?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" alt="Interior view of His & Her's Salon" className="w-full h-full object-cover" />
               </div>
               <div className="absolute -bottom-8 -left-8 w-48 h-48 bg-white p-4 rounded-lg shadow-xl hidden md:block">
                 <img src="https://images.unsplash.com/photo-1521590832896-0139a1a56b57?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80" alt="Close up of styling tools" className="w-full h-full object-cover rounded" />
               </div>
            </div>
            <div>
              <h2 className="text-brand-pink font-bold tracking-wider uppercase text-sm mb-2">Our Story</h2>
              <h3 id="about-heading" className="text-4xl font-bold text-gray-900 mb-6">Where Style Meets Serenity.</h3>
              <p className="text-gray-600 text-lg leading-relaxed mb-6">
                Founded in 2018, <strong>His & Her's Salon</strong> was born from a simple idea: create a sanctuary where both men and women can find their best selves. We believe that self-care isn't just a luxury—it's a necessity.
              </p>
              <p className="text-gray-600 text-lg leading-relaxed mb-8">
                Our team of master stylists and therapists are dedicated to personalized care. We use only eco-friendly, premium products because we care about your health and the planet.
              </p>
              <div className="grid grid-cols-2 gap-6">
                {[
                  { label: 'Years of Experience', value: '6+' },
                  { label: 'Happy Clients', value: '12k+' },
                  { label: 'Professional Staff', value: '25' },
                  { label: 'Awards Won', value: '18' },
                ].map((stat) => (
                  <div key={stat.label}>
                    <div className="text-3xl font-bold text-brand-purple mb-1">{stat.value}</div>
                    <div className="text-sm text-gray-500">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- Services Section (Infinite Scroll) --- */}
      <section id="services" className="py-24 bg-gray-50 overflow-hidden scroll-mt-28" aria-labelledby="services-heading">
        <div className="max-w-7xl mx-auto px-4 md:px-6 mb-16">
          <div className="text-center max-w-3xl mx-auto">
             <h2 id="services-heading" className="text-4xl font-bold text-gray-900 mb-4">Curated Services</h2>
             <p className="text-gray-600">Discover our range of premium treatments designed to rejuvenate and inspire.</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12 text-brand-pink" role="status">Loading services...</div>
        ) : (
          <div className="relative w-full" role="region" aria-label="Services Carousel">
            <div className="flex animate-scroll space-x-8 pb-8">
              {/* Duplicate list for seamless loop - Ensuring we have enough items to scroll */}
              {(services.length > 0 ? [...services, ...services, ...services] : []).map((service, index) => (
                <div key={`${service.id}-${index}`} className="w-96 flex-shrink-0 group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100">
                  <div className="h-64 overflow-hidden">
                    <img src={service.image} alt={service.name} className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="p-8">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className="text-xs font-bold text-brand-pink uppercase tracking-wide mb-1">{service.category}</p>
                        <h4 className="text-xl font-bold text-gray-900">{service.name}</h4>
                      </div>
                      <span className="text-lg font-semibold text-gray-900">₱{service.price}</span>
                    </div>
                    <p className="text-gray-500 text-sm mb-6 line-clamp-3">
                      {service.description || `A premium ${service.duration}-minute session dedicated to perfection and relaxation.`}
                    </p>
                    <button 
                      onClick={() => navigate('/auth', { state: { mode: 'signup' } })}
                      className="flex items-center text-brand-purple font-semibold hover:text-brand-pink transition-colors focus:outline-none focus:underline"
                      aria-label={`Book ${service.name} service`}
                    >
                      Book This Service <ArrowRight size={16} className="ml-2" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* --- Features Strip --- */}
      <div className="py-16 bg-brand-pink text-white">
        <div className="max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4 backdrop-blur-sm">
               <Calendar size={32} aria-hidden="true" />
            </div>
            <h4 className="text-xl font-bold mb-2">Easy Online Booking</h4>
            <p className="text-pink-100">Book 24/7 with our smart system.</p>
          </div>
          <div className="flex flex-col items-center">
             <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4 backdrop-blur-sm">
               <Star size={32} aria-hidden="true" />
            </div>
            <h4 className="text-xl font-bold mb-2">Expert Stylists</h4>
            <p className="text-pink-100">Top-rated professionals only.</p>
          </div>
          <div className="flex flex-col items-center">
             <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4 backdrop-blur-sm">
               <Check size={32} aria-hidden="true" />
            </div>
            <h4 className="text-xl font-bold mb-2">Quality Guaranteed</h4>
            <p className="text-pink-100">Free fix within 48 hours.</p>
          </div>
        </div>
      </div>

      {/* --- FAQ Section --- */}
      <section id="faq" className="py-24 bg-white scroll-mt-28" aria-labelledby="faq-heading">
        <div className="max-w-4xl mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <h2 id="faq-heading" className="text-4xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h2>
            <p className="text-gray-600">Everything you need to know before your visit.</p>
          </div>

          <div className="space-y-2">
            <Accordion title="Do I need to book an appointment in advance?">
              While we do accept walk-ins based on availability, we highly recommend booking at least 24 hours in advance to ensure you get your preferred stylist and time slot.
            </Accordion>
            <Accordion title="What is your cancellation policy?">
              We understand that life happens. Please cancel or reschedule at least 24 hours before your appointment. Cancellations made within 4 hours of the appointment may be subject to a 50% fee.
            </Accordion>
            <Accordion title="Do you offer services for children?">
              Yes! We offer special "Little Prince & Princess" cuts for children under 12. Please specify the age when booking so we can allocate the right amount of time.
            </Accordion>
            <Accordion title="What brands of products do you use?">
              We exclusively use premium, eco-friendly brands such as Oribe, Kerastase, and organic spa oils. We also have a retail section if you wish to purchase them for home use.
            </Accordion>
          </div>
        </div>
      </section>

      {/* --- Contact Section --- */}
      <section id="contact" className="py-24 bg-gray-50 scroll-mt-28" aria-labelledby="contact-heading">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <h2 id="contact-heading" className="text-4xl font-bold text-gray-900 mb-6">Get in Touch</h2>
              <p className="text-gray-600 mb-8">Have a specific question or request? Send us a message or give us a call.</p>
              
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                   <MapPin className="text-brand-pink mt-1" size={24} aria-hidden="true" />
                   <div>
                     <h4 className="font-bold text-gray-800">Visit Us</h4>
                     <p className="text-gray-600">123 Fashion Avenue, Design District<br/>New York, NY 10012</p>
                   </div>
                </div>
                <div className="flex items-start space-x-4">
                   <Phone className="text-brand-pink mt-1" size={24} aria-hidden="true" />
                   <div>
                     <h4 className="font-bold text-gray-800">Call Us</h4>
                     <p className="text-gray-600">+1 (555) 123-4567</p>
                   </div>
                </div>
                <div className="flex items-start space-x-4">
                   <Mail className="text-brand-pink mt-1" size={24} aria-hidden="true" />
                   <div>
                     <h4 className="font-bold text-gray-800">Email Us</h4>
                     <p className="text-gray-600">hello@hishersalon.com</p>
                   </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-lg">
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); alert('Thank you! We will contact you shortly.'); }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input label="First Name" placeholder="Jane" />
                  <Input label="Last Name" placeholder="Doe" />
                </div>
                <Input label="Email Address" type="email" placeholder="jane@example.com" />
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                  <textarea 
                    id="message"
                    className="w-full px-4 py-3 rounded-lg border bg-gray-50/50 border-gray-200 focus:bg-white focus:border-brand-pink focus:ring-4 focus:ring-fuchsia-100 focus:outline-none transition-all h-32"
                    placeholder="How can we help you?"
                  ></textarea>
                </div>
                <Button className="w-full" size="lg">Send Message</Button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* --- Footer --- */}
      <footer className="bg-gray-900 text-white py-16" role="contentinfo">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
             <div className="col-span-1 md:col-span-2">
                <div className="flex items-center space-x-2 mb-6">
                  <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-brand-pink font-bold">
                    <Scissors size={16} aria-hidden="true" />
                  </div>
                  <span className="text-xl font-bold">His & Her's</span>
                </div>
                <p className="text-gray-400 max-w-sm">
                  Redefining beauty services with a modern touch. Join us for an experience that goes beyond the ordinary.
                </p>
             </div>
             <div>
               <h4 className="font-bold text-lg mb-6">Quick Links</h4>
               <ul className="space-y-3 text-gray-400">
                 <li><button onClick={() => scrollToSection('about')} className="hover:text-brand-pink transition-colors focus:outline-none focus:text-brand-pink">About Us</button></li>
                 <li><button onClick={() => scrollToSection('services')} className="hover:text-brand-pink transition-colors focus:outline-none focus:text-brand-pink">Services</button></li>
                 <li><button onClick={() => scrollToSection('faq')} className="hover:text-brand-pink transition-colors focus:outline-none focus:text-brand-pink">FAQ</button></li>
                 <li><button onClick={() => navigate('/auth', { state: { mode: 'login' } })} className="hover:text-brand-pink transition-colors focus:outline-none focus:text-brand-pink">Login</button></li>
                 <li><button onClick={() => navigate('/auth', { state: { mode: 'signup' } })} className="hover:text-brand-pink transition-colors focus:outline-none focus:text-brand-pink">Register</button></li>
               </ul>
             </div>
             <div>
               <h4 className="font-bold text-lg mb-6">Follow Us</h4>
               <div className="flex space-x-4">
                  <a href="#" aria-label="Instagram" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-brand-pink transition-colors focus:outline-none focus:ring-2 focus:ring-brand-pink"><Instagram size={20} aria-hidden="true" /></a>
                  <a href="#" aria-label="Facebook" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-brand-pink transition-colors focus:outline-none focus:ring-2 focus:ring-brand-pink"><Facebook size={20} aria-hidden="true" /></a>
                  <a href="#" aria-label="Twitter" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-brand-pink transition-colors focus:outline-none focus:ring-2 focus:ring-brand-pink"><Twitter size={20} aria-hidden="true" /></a>
               </div>
             </div>
          </div>
          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center text-gray-500 text-sm">
             <p>&copy; 2024 His & Her's Salon. All rights reserved.</p>
             <div className="flex space-x-6 mt-4 md:mt-0">
               <a href="#" className="hover:text-white focus:outline-none focus:text-white">Privacy Policy</a>
               <a href="#" className="hover:text-white focus:outline-none focus:text-white">Terms of Service</a>
             </div>
          </div>
        </div>
      </footer>
    </div>
  );
};