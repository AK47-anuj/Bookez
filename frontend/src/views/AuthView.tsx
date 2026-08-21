import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ActiveScreen, Service } from '../types';
import { GoogleSignInButton } from '../components/GoogleSignInButton';

interface AuthViewProps {
  initialRole?: 'customer' | 'owner';
  initialMode?: 'select-role' | 'signin' | 'signup' | 'register-salon' | 'forgot';
  returnTo?: ActiveScreen;
}

export const AuthView: React.FC<AuthViewProps> = ({
  initialRole = 'customer',
  initialMode = 'select-role',
  returnTo,
}) => {
  const {
    signIn,
    signUp,
    addNewSalon,
    salons,
    quickDemoLogin,
    completeGoogleSignIn,
    navigateTo,
    goBack,
    showToast,
  } = useApp();

  const [selectedRole, setSelectedRole] = useState<'customer' | 'owner'>(initialRole);
  const [mode, setMode] = useState<'select-role' | 'signin' | 'signup' | 'register-salon' | 'forgot'>(
    initialMode
  );
  const [showPassword, setShowPassword] = useState(false);

  // Common credentials
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Mumbai, India');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);

  // Salon Owner Sign In state
  const [selectedOwnerSalonId, setSelectedOwnerSalonId] = useState(salons[0]?.id || 'bombay-grooming-club');

  // Salon Owner Registration state
  const [salonRegStep, setSalonRegStep] = useState<1 | 2 | 3>(1);
  const [salonName, setSalonName] = useState('');
  const [salonTagline, setSalonTagline] = useState('');
  const [salonAddress, setSalonAddress] = useState('');
  const [salonNeighborhood, setSalonNeighborhood] = useState('');
  const [salonCity, setSalonCity] = useState('Mumbai');
  const [salonPhone, setSalonPhone] = useState('');
  const [salonHours, setSalonHours] = useState('Open until 9:00 PM');
  const [salonVibe, setSalonVibe] = useState(
    'Artisanal barbering lounge featuring premium leather chairs, master stylists, and complimentary espresso.'
  );

  // Dynamic services list for salon registration
  const [salonServices, setSalonServices] = useState<Omit<Service, 'id'>[]>([
    {
      name: 'Signature Precision Haircut',
      category: 'haircut',
      price: 650,
      duration: 45,
      description: 'Includes consultation, hair wash, hot towel steam, and precision styling.',
    },
    {
      name: 'Royal Beard Sculpt & Line-up',
      category: 'beard',
      price: 400,
      duration: 30,
      description: 'Straight razor beard shaping with organic almond oil and balm finish.',
    },
    {
      name: 'The Grand Works Grooming Combo',
      category: 'combo',
      price: 1250,
      duration: 75,
      description: 'Precision haircut, beard sculpt, relaxing scalp champi, and cooling facial detan.',
    },
  ]);

  const [newSvcName, setNewSvcName] = useState('');
  const [newSvcCat, setNewSvcCat] = useState<'haircut' | 'beard' | 'combo' | 'shave' | 'specialty'>('haircut');
  const [newSvcPrice, setNewSvcPrice] = useState(500);
  const [newSvcDuration, setNewSvcDuration] = useState(30);
  const [newSvcDesc, setNewSvcDesc] = useState('');
  const [isAddingCustomService, setIsAddingCustomService] = useState(false);

  const handleAddServiceToRegisterList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSvcName.trim()) {
      showToast('Please enter service name');
      return;
    }
    setSalonServices((prev) => [
      ...prev,
      {
        name: newSvcName.trim(),
        category: newSvcCat,
        price: Number(newSvcPrice),
        duration: Number(newSvcDuration),
        description: newSvcDesc.trim() || 'Premium salon grooming service.',
      },
    ]);
    setNewSvcName('');
    setNewSvcPrice(500);
    setNewSvcDuration(30);
    setNewSvcDesc('');
    setIsAddingCustomService(false);
    showToast('Service added to salon registry menu');
  };

  const handleRemoveServiceFromRegisterList = (index: number) => {
    if (salonServices.length <= 1) {
      showToast('Please keep at least one service offered by your salon');
      return;
    }
    setSalonServices((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCustomerSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      showToast('Please enter your email address');
      return;
    }
    const success = await signIn(email, password, 'customer');
    if (success) {
      if (returnTo) navigateTo(returnTo);
    }
  };

  const handleOwnerSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      showToast('Please enter your salon owner email');
      return;
    }
    await signIn(email, password, 'owner', selectedOwnerSalonId);
  };

  const handleCustomerSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Please enter your full name');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      showToast('Please enter a valid email address');
      return;
    }
    if (password && password.length < 6) {
      showToast('Password must be at least 6 characters');
      return;
    }
    if (password && password !== confirmPassword) {
      showToast('Passwords do not match');
      return;
    }
    if (!agreeTerms) {
      showToast('Please accept terms to continue');
      return;
    }

    const success = await signUp({
      name,
      email,
      phone: phone || '+91 98201 00000',
      city,
      password,
      role: 'customer',
    });

    if (success && returnTo) {
      navigateTo(returnTo);
    }
  };

  const handleCompleteSalonRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      showToast('Please complete your owner details in Step 1');
      setSalonRegStep(1);
      return;
    }
    if (!salonName.trim() || !salonAddress.trim()) {
      showToast('Please complete your salon address in Step 2');
      setSalonRegStep(2);
      return;
    }
    if (salonServices.length === 0) {
      showToast('Please add at least one service in Step 3');
      setSalonRegStep(3);
      return;
    }

    // Create services with IDs
    const formattedServices: Service[] = salonServices.map((svc, idx) => ({
      ...svc,
      id: `svc-reg-${Date.now()}-${idx}`,
    }));

    // Register new salon
    const newSalon = addNewSalon({
      name: salonName.trim(),
      tagline: salonTagline.trim() || `Premier grooming atelier in ${salonCity}`,
      address: salonAddress.trim(),
      neighborhood: salonNeighborhood.trim() || 'Central',
      city: salonCity,
      isOpen: true,
      openUntil: salonHours,
      phone: salonPhone.trim() || phone || '+91 98200 00000',
      heroImage:
        'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=800&auto=format&fit=crop&q=80',
      thumbnailImage:
        'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&auto=format&fit=crop&q=80',
      mapImage:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuD4cd_vvBMpgrUBmwdEzsTBMce2q9MrZW1u3AI6tibkCyTIE-VO6G3r5o5BWxA3X32L9JCSxf6SOON2pfqJCAAQpCk6uhJrcB5AAOYftY9nKG_pwYLbIzjRh3UGmW_HAmMxzWponfl-cdpNJ-xdcQzVypG1ffts9GPhtcItYwJnJ7anX33ecL6nXW1JyFm-zTCDT7X7fFJV4kjkaCe64ceV-_nI_sjyiwvM7ziaZSsGJcnnm5bKFLre',
      waitStatus: {
        type: 'live',
        minutes: 10,
        label: '10 min wait',
        updatedAt: 'Just now',
        isFresh: true,
      },
      tags: ['Artisanal', 'Beard Trim', 'Haircut', 'Fades'],
      vibeDescription: salonVibe.trim(),
      services: formattedServices,
      barbers: [
        {
          id: `barber-${Date.now()}-1`,
          name: name.trim() || 'Master Artisan',
          title: 'Founder & Lead Stylist',
          rating: 5.0,
          avatar:
            'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
          experience: '8+ yrs exp',
        },
      ],
      ownerEmail: email.trim(),
      ownerName: name.trim(),
    });

    // Register user profile as Owner
    await signUp({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || salonPhone.trim() || '+91 98000 00000',
      city: `${salonCity}, India`,
      password,
      role: 'owner',
      ownedSalonId: newSalon.id,
    });
  };

  return (
    <div className="w-full min-h-screen bg-[#F9F8F6] text-[#1C1C1C] pb-24 font-sans">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-[#F9F8F6] border-b border-[#E5E3DF] px-4 py-3">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <button
            onClick={goBack}
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7A7874] hover:text-[#1C1C1C] transition-colors"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-[#1C1C1C] text-[#F9F8F6] flex items-center justify-center font-serif text-sm italic font-bold">
              BD
            </div>
            <span className="font-serif italic font-bold text-base text-[#1C1C1C]">
              The Barber Directory
            </span>
          </div>

          <button
            onClick={() => navigateTo({ name: 'explore' })}
            className="text-xs font-bold uppercase tracking-wider text-[#7A7874] hover:text-[#1C1C1C]"
          >
            Guest View
          </button>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 pt-6 space-y-6">
        {/* STEP 1: ROLE SELECTION CARDS */}
        <section className="space-y-3">
          <div className="text-center space-y-1">
            <span className="font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-[#7A7874]">
              Step 1 • Select Account Type
            </span>
            <h1 className="font-serif italic font-bold text-2xl text-[#1C1C1C]">
              Welcome to The Directory
            </h1>
            <p className="font-sans text-xs text-[#555555]">
              Please choose how you wish to access the platform.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            {/* Customer Role Card */}
            <button
              type="button"
              onClick={() => {
                setSelectedRole('customer');
                if (mode === 'register-salon') setMode('signin');
              }}
              className={`p-4 text-left border transition-all relative ${
                selectedRole === 'customer'
                  ? 'border-[#1C1C1C] bg-[#FFFFFF] shadow-sm ring-1 ring-[#1C1C1C]'
                  : 'border-[#E5E3DF] bg-[#FFFFFF]/60 hover:bg-[#FFFFFF] opacity-75'
              }`}
            >
              {selectedRole === 'customer' && (
                <div className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-[#1C1C1C] text-[#F9F8F6] flex items-center justify-center text-[10px]">
                  ✓
                </div>
              )}
              <div className="w-8 h-8 bg-[#F2F1EE] border border-[#E5E3DF] flex items-center justify-center text-[#1C1C1C] mb-2">
                <span className="material-symbols-outlined text-lg">person</span>
              </div>
              <h3 className="font-serif italic font-bold text-sm text-[#1C1C1C]">
                I am a Customer
              </h3>
              <p className="font-sans text-[11px] text-[#7A7874] mt-1 leading-snug">
                Browse salons in India, book appointments, and join live waitlist queues.
              </p>
            </button>

            {/* Salon Owner Role Card */}
            <button
              type="button"
              onClick={() => {
                setSelectedRole('owner');
                if (mode === 'signup') setMode('register-salon');
              }}
              className={`p-4 text-left border transition-all relative ${
                selectedRole === 'owner'
                  ? 'border-[#1C1C1C] bg-[#FFFFFF] shadow-sm ring-1 ring-[#1C1C1C]'
                  : 'border-[#E5E3DF] bg-[#FFFFFF]/60 hover:bg-[#FFFFFF] opacity-75'
              }`}
            >
              {selectedRole === 'owner' && (
                <div className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-[#1C1C1C] text-[#F9F8F6] flex items-center justify-center text-[10px]">
                  ✓
                </div>
              )}
              <div className="w-8 h-8 bg-[#1C1C1C] text-[#F9F8F6] flex items-center justify-center mb-2">
                <span className="material-symbols-outlined text-lg">storefront</span>
              </div>
              <h3 className="font-serif italic font-bold text-sm text-[#1C1C1C]">
                I am a Salon Owner
              </h3>
              <p className="font-sans text-[11px] text-[#7A7874] mt-1 leading-snug">
                Register your salon & services, manage live waiting customer queue & appointments.
              </p>
            </button>
          </div>
        </section>

        <section className="bg-white border border-[#E5E3DF] p-5 space-y-3 text-center">
          <h2 className="font-serif italic font-bold text-lg">Secure sign-in with Google</h2>
          <p className="text-xs text-[#7A7874]">Use your Google account. We never see or store your Google password.</p>
          <GoogleSignInButton
            role={selectedRole}
            onAuthenticated={(user) => completeGoogleSignIn(user)}
            onError={showToast}
          />
        </section>

        {/* ========================================================= */}
        {/* CUSTOMER AUTH FLOW */}
        {/* ========================================================= */}
        {selectedRole === 'customer' && (
          <section className="bg-[#FFFFFF] border border-[#E5E3DF] p-6 shadow-sm space-y-5 animate-in fade-in duration-200">
            {/* Mode Switcher */}
            <div className="flex border-b border-[#E5E3DF]">
              <button
                type="button"
                onClick={() => setMode('signin')}
                className={`flex-1 pb-3 text-xs font-bold uppercase tracking-wider text-center transition-all border-b-2 ${
                  mode === 'signin' || mode === 'select-role'
                    ? 'border-[#1C1C1C] text-[#1C1C1C]'
                    : 'border-transparent text-[#7A7874] hover:text-[#1C1C1C]'
                }`}
              >
                Customer Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`flex-1 pb-3 text-xs font-bold uppercase tracking-wider text-center transition-all border-b-2 ${
                  mode === 'signup'
                    ? 'border-[#1C1C1C] text-[#1C1C1C]'
                    : 'border-transparent text-[#7A7874] hover:text-[#1C1C1C]'
                }`}
              >
                New Customer Sign Up
              </button>
            </div>

            {/* Customer Sign In Form */}
            {(mode === 'signin' || mode === 'select-role') && (
              <form onSubmit={handleCustomerSignIn} className="space-y-4">
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. aarav.sharma@mumbai.in"
                    className="w-full bg-[#F9F8F6] px-3.5 py-2.5 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874]">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] hover:text-[#1C1C1C]"
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[#F9F8F6] px-3.5 py-2.5 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all shadow-sm flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[16px]">login</span>
                  <span>Sign In as Customer</span>
                </button>

                {/* 1-Click Demo Shortcut */}
                <div className="pt-3 border-t border-[#E5E3DF] flex items-center justify-between">
                  <span className="text-[10px] font-sans text-[#7A7874]">Instant testing:</span>
                  <button
                    type="button"
                    onClick={() => quickDemoLogin('customer')}
                    className="px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider border border-[#1C1C1C] bg-[#F9F8F6] hover:bg-[#EAE8E3] text-[#1C1C1C] active:scale-95 transition-all flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[12px]">bolt</span>
                    <span>1-Click Demo Customer (Aarav S.)</span>
                  </button>
                </div>
              </form>
            )}

            {/* Customer Sign Up Form */}
            {mode === 'signup' && (
              <form onSubmit={handleCustomerSignUp} className="space-y-4">
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rohan Verma"
                    className="w-full bg-[#F9F8F6] px-3.5 py-2.5 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                  />
                </div>

                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. rohan.verma@gmail.com"
                    className="w-full bg-[#F9F8F6] px-3.5 py-2.5 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                      Mobile Number (+91)
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98200 12345"
                      className="w-full bg-[#F9F8F6] px-3 py-2.5 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                      City in India
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full bg-[#F9F8F6] px-2 py-2.5 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                    >
                      <option value="Mumbai, India">Mumbai</option>
                      <option value="Bengaluru, India">Bengaluru</option>
                      <option value="New Delhi, India">New Delhi</option>
                      <option value="Hyderabad, India">Hyderabad</option>
                      <option value="Pune, India">Pune</option>
                      <option value="Kolkata, India">Kolkata</option>
                      <option value="Chennai, India">Chennai</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                      Password
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 6 chars"
                      className="w-full bg-[#F9F8F6] px-3 py-2.5 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="w-full bg-[#F9F8F6] px-3 py-2.5 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                    />
                  </div>
                </div>

                <div className="bg-[#F9F8F6] border border-[#E5E3DF] p-3 text-xs text-[#555555] space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-[#1C1C1C] text-[10px] uppercase tracking-wider">
                    <span className="material-symbols-outlined text-[14px] text-[#059669]">verified</span>
                    <span>Complimentary 2 Trial Passes Allotted</span>
                  </div>
                  <p className="text-[11px] text-[#7A7874]">
                    Enjoy 2 zero-fee direct salon appointment reservations upon registering.
                  </p>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all shadow-sm flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[16px]">person_add</span>
                  <span>Create Customer Account</span>
                </button>
              </form>
            )}
          </section>
        )}

        {/* ========================================================= */}
        {/* SALON OWNER AUTH & REGISTRATION FLOW */}
        {/* ========================================================= */}
        {selectedRole === 'owner' && (
          <section className="bg-[#FFFFFF] border border-[#1C1C1C] p-6 shadow-sm space-y-5 animate-in fade-in duration-200">
            {/* Owner Sub-mode Toggle */}
            <div className="flex border-b border-[#E5E3DF]">
              <button
                type="button"
                onClick={() => setMode('signin')}
                className={`flex-1 pb-3 text-xs font-bold uppercase tracking-wider text-center transition-all border-b-2 ${
                  mode === 'signin' || mode === 'select-role'
                    ? 'border-[#1C1C1C] text-[#1C1C1C]'
                    : 'border-transparent text-[#7A7874] hover:text-[#1C1C1C]'
                }`}
              >
                Owner Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('register-salon')}
                className={`flex-1 pb-3 text-xs font-bold uppercase tracking-wider text-center transition-all border-b-2 ${
                  mode === 'register-salon'
                    ? 'border-[#1C1C1C] text-[#1C1C1C]'
                    : 'border-transparent text-[#7A7874] hover:text-[#1C1C1C]'
                }`}
              >
                Register Salon & Services ✨
              </button>
            </div>

            {/* OWNER SIGN IN */}
            {(mode === 'signin' || mode === 'select-role') && (
              <form onSubmit={handleOwnerSignIn} className="space-y-4">
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                    Select Your Registered Salon Atelier
                  </label>
                  <select
                    value={selectedOwnerSalonId}
                    onChange={(e) => setSelectedOwnerSalonId(e.target.value)}
                    className="w-full bg-[#F9F8F6] px-3 py-2.5 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                  >
                    {salons.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.city})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                    Salon Owner Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. farhan@bombaygrooming.in"
                    className="w-full bg-[#F9F8F6] px-3.5 py-2.5 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874]">
                      Owner Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] hover:text-[#1C1C1C]"
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[#F9F8F6] px-3.5 py-2.5 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all shadow-sm flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[16px]">storefront</span>
                  <span>Enter Salon Owner Dashboard</span>
                </button>

                {/* 1-Click Demo Shortcut */}
                <div className="pt-3 border-t border-[#E5E3DF] flex items-center justify-between">
                  <span className="text-[10px] font-sans text-[#7A7874]">Testing shortcut:</span>
                  <button
                    type="button"
                    onClick={() => quickDemoLogin('owner')}
                    className="px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider border border-[#1C1C1C] bg-[#1C1C1C] text-[#F9F8F6] hover:opacity-90 active:scale-95 transition-all flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[12px]">bolt</span>
                    <span>Demo Owner (Farhan S. - Bombay Grooming Club)</span>
                  </button>
                </div>
              </form>
            )}

            {/* OWNER REGISTRATION WIZARD (REGISTER SALON & SERVICES) */}
            {mode === 'register-salon' && (
              <div className="space-y-5">
                {/* Step indicator */}
                <div className="flex items-center justify-between border-b border-[#E5E3DF] pb-3">
                  <button
                    type="button"
                    onClick={() => setSalonRegStep(1)}
                    className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1 ${
                      salonRegStep === 1 ? 'text-[#1C1C1C]' : 'text-[#7A7874]'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[10px]">
                      1
                    </span>
                    <span>Owner Info</span>
                  </button>

                  <span className="text-[#E5E3DF]">→</span>

                  <button
                    type="button"
                    onClick={() => setSalonRegStep(2)}
                    className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1 ${
                      salonRegStep === 2 ? 'text-[#1C1C1C]' : 'text-[#7A7874]'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[10px]">
                      2
                    </span>
                    <span>Salon Profile</span>
                  </button>

                  <span className="text-[#E5E3DF]">→</span>

                  <button
                    type="button"
                    onClick={() => setSalonRegStep(3)}
                    className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1 ${
                      salonRegStep === 3 ? 'text-[#1C1C1C]' : 'text-[#7A7874]'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[10px]">
                      3
                    </span>
                    <span>Services Menu</span>
                  </button>
                </div>

                {/* STEP 1: OWNER INFO */}
                {salonRegStep === 1 && (
                  <div className="space-y-4">
                    <div>
                      <span className="font-sans text-[9px] font-bold uppercase tracking-[0.2em] text-[#7A7874] block mb-1">
                        Step 1 of 3
                      </span>
                      <h2 className="font-serif italic font-bold text-lg text-[#1C1C1C]">
                        Owner / Director Credentials
                      </h2>
                    </div>

                    <div>
                      <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                        Owner Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Farhan Shaikh"
                        className="w-full bg-[#F9F8F6] px-3.5 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                        Owner Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. owner@mybarbershop.in"
                        className="w-full bg-[#F9F8F6] px-3.5 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                          Direct Mobile Number (+91)
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 98200 44590"
                          className="w-full bg-[#F9F8F6] px-3 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                        />
                      </div>

                      <div>
                        <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                          Password
                        </label>
                        <input
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Min. 6 chars"
                          className="w-full bg-[#F9F8F6] px-3 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (!name.trim() || !email.trim()) {
                          showToast('Please enter your name and email');
                          return;
                        }
                        setSalonRegStep(2);
                      }}
                      className="w-full py-3 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all shadow-sm"
                    >
                      Proceed to Salon Details →
                    </button>
                  </div>
                )}

                {/* STEP 2: SALON PROFILE */}
                {salonRegStep === 2 && (
                  <div className="space-y-4">
                    <div>
                      <span className="font-sans text-[9px] font-bold uppercase tracking-[0.2em] text-[#7A7874] block mb-1">
                        Step 2 of 3
                      </span>
                      <h2 className="font-serif italic font-bold text-lg text-[#1C1C1C]">
                        Salon Atelier Profile
                      </h2>
                    </div>

                    <div>
                      <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                        Salon / Barbershop Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={salonName}
                        onChange={(e) => setSalonName(e.target.value)}
                        placeholder="e.g. Royal Crown Barber Lounge"
                        className="w-full bg-[#F9F8F6] px-3.5 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                        Tagline / Catchphrase
                      </label>
                      <input
                        type="text"
                        value={salonTagline}
                        onChange={(e) => setSalonTagline(e.target.value)}
                        placeholder="e.g. Premium fades, hot towel shaves & artisanal grooming."
                        className="w-full bg-[#F9F8F6] px-3.5 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-2">
                        <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                          Full Street Address *
                        </label>
                        <input
                          type="text"
                          required
                          value={salonAddress}
                          onChange={(e) => setSalonAddress(e.target.value)}
                          placeholder="e.g. 12th Main, Indiranagar"
                          className="w-full bg-[#F9F8F6] px-3 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                        />
                      </div>

                      <div>
                        <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                          City
                        </label>
                        <select
                          value={salonCity}
                          onChange={(e) => setSalonCity(e.target.value)}
                          className="w-full bg-[#F9F8F6] px-2 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                        >
                          <option value="Mumbai">Mumbai</option>
                          <option value="Bengaluru">Bengaluru</option>
                          <option value="New Delhi">New Delhi</option>
                          <option value="Hyderabad">Hyderabad</option>
                          <option value="Pune">Pune</option>
                          <option value="Kolkata">Kolkata</option>
                          <option value="Chennai">Chennai</option>
                          <option value="Jaipur">Jaipur</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                          Salon Phone
                        </label>
                        <input
                          type="tel"
                          value={salonPhone}
                          onChange={(e) => setSalonPhone(e.target.value)}
                          placeholder="+91 98XXX XXXXX"
                          className="w-full bg-[#F9F8F6] px-3 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                        />
                      </div>

                      <div>
                        <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                          Operating Hours
                        </label>
                        <input
                          type="text"
                          value={salonHours}
                          onChange={(e) => setSalonHours(e.target.value)}
                          placeholder="e.g. Open until 9:00 PM"
                          className="w-full bg-[#F9F8F6] px-3 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                        Atmosphere & Vibe Description
                      </label>
                      <textarea
                        rows={2}
                        value={salonVibe}
                        onChange={(e) => setSalonVibe(e.target.value)}
                        className="w-full bg-[#F9F8F6] px-3 py-2 text-xs font-medium text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none leading-relaxed"
                      />
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setSalonRegStep(1)}
                        className="w-1/3 py-2.5 border border-[#E5E3DF] text-[10px] font-bold uppercase tracking-wider text-[#7A7874]"
                      >
                        ← Back
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!salonName.trim() || !salonAddress.trim()) {
                            showToast('Please enter salon name and address');
                            return;
                          }
                          setSalonRegStep(3);
                        }}
                        className="w-2/3 py-2.5 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all shadow-sm"
                      >
                        Proceed to Services Menu →
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: SERVICES MENU REGISTRATION */}
                {salonRegStep === 3 && (
                  <div className="space-y-4">
                    <div>
                      <span className="font-sans text-[9px] font-bold uppercase tracking-[0.2em] text-[#7A7874] block mb-1">
                        Step 3 of 3
                      </span>
                      <h2 className="font-serif italic font-bold text-lg text-[#1C1C1C]">
                        Services Provided & Pricing (INR)
                      </h2>
                      <p className="font-sans text-xs text-[#7A7874]">
                        Configure the initial grooming treatments offered to your patrons.
                      </p>
                    </div>

                    {/* Services list */}
                    <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                      {salonServices.map((svc, idx) => (
                        <div
                          key={idx}
                          className="bg-[#F9F8F6] border border-[#E5E3DF] p-3 flex items-start justify-between gap-2"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-serif italic font-bold text-xs text-[#1C1C1C]">
                                {svc.name}
                              </span>
                              <span className="bg-[#E5E3DF] text-[#555555] text-[8px] font-bold uppercase px-1 py-0.2">
                                {svc.category || 'haircut'}
                              </span>
                            </div>
                            <p className="font-sans text-[11px] text-[#7A7874] mt-0.5">
                              {svc.description}
                            </p>
                          </div>

                          <div className="text-right flex flex-col items-end">
                            <span className="font-mono font-bold text-xs text-[#1C1C1C]">
                              ₹{svc.price}
                            </span>
                            <span className="font-sans text-[10px] text-[#7A7874]">
                              {svc.duration}m
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveServiceFromRegisterList(idx)}
                              className="text-[9px] text-red-600 hover:underline mt-1"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Add Custom Service Form Inline */}
                    {!isAddingCustomService ? (
                      <button
                        type="button"
                        onClick={() => setIsAddingCustomService(true)}
                        className="w-full py-2 border border-dashed border-[#1C1C1C] text-[10px] font-bold uppercase tracking-wider text-[#1C1C1C] hover:bg-[#F9F8F6] transition-all flex items-center justify-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[14px]">add</span>
                        <span>+ Add Another Custom Service</span>
                      </button>
                    ) : (
                      <div className="bg-[#F9F8F6] border border-[#1C1C1C] p-3.5 space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="font-serif italic font-bold text-xs text-[#1C1C1C]">
                            New Service Item
                          </span>
                          <button
                            type="button"
                            onClick={() => setIsAddingCustomService(false)}
                            className="text-[10px] text-[#7A7874] hover:text-[#1C1C1C]"
                          >
                            Cancel
                          </button>
                        </div>

                        <div>
                          <input
                            type="text"
                            placeholder="Service Name (e.g. Beard Detan Facial)"
                            value={newSvcName}
                            onChange={(e) => setNewSvcName(e.target.value)}
                            className="w-full bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <select
                            value={newSvcCat}
                            onChange={(e) =>
                              setNewSvcCat(
                                e.target.value as
                                  | 'haircut'
                                  | 'beard'
                                  | 'combo'
                                  | 'shave'
                                  | 'specialty'
                              )
                            }
                            className="bg-[#FFFFFF] px-2 py-1.5 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] outline-none"
                          >
                            <option value="haircut">Haircut</option>
                            <option value="beard">Beard</option>
                            <option value="shave">Shave</option>
                            <option value="combo">Combo</option>
                            <option value="specialty">Specialty</option>
                          </select>

                          <input
                            type="number"
                            placeholder="Price ₹"
                            value={newSvcPrice}
                            onChange={(e) => setNewSvcPrice(Number(e.target.value))}
                            className="bg-[#FFFFFF] px-2 py-1.5 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] outline-none"
                          />

                          <input
                            type="number"
                            placeholder="Mins"
                            value={newSvcDuration}
                            onChange={(e) => setNewSvcDuration(Number(e.target.value))}
                            className="bg-[#FFFFFF] px-2 py-1.5 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] outline-none"
                          />
                        </div>

                        <input
                          type="text"
                          placeholder="Description / Included items"
                          value={newSvcDesc}
                          onChange={(e) => setNewSvcDesc(e.target.value)}
                          className="w-full bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#1C1C1C] border border-[#E5E3DF] outline-none"
                        />

                        <button
                          type="button"
                          onClick={handleAddServiceToRegisterList}
                          className="w-full py-2 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-wider active:scale-95 transition-all"
                        >
                          Add to Menu List
                        </button>
                      </div>
                    )}

                    <div className="pt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setSalonRegStep(2)}
                        className="w-1/3 py-3 border border-[#E5E3DF] text-[10px] font-bold uppercase tracking-wider text-[#7A7874]"
                      >
                        ← Back
                      </button>
                      <button
                        type="button"
                        onClick={handleCompleteSalonRegistration}
                        className="w-2/3 py-3 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all shadow-sm flex items-center justify-center gap-1.5"
                      >
                        <span className="material-symbols-outlined text-[16px]">verified</span>
                        <span>Complete Registration & Launch</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
};
