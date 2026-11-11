import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/common/Navbar';
import BottomNav from '../../components/common/BottomNav';
import Footer from '../../components/common/Footer';
import TravelPatternBackground from '../../components/common/TravelPatternBackground';
import { userService } from '../../services/userService';
import { 
  ShieldCheck, 
  Search, 
  MapPin, 
  Star, 
  Award, 
  ArrowRight, 
  Users, 
  Loader2,
  X 
} from 'lucide-react';

const INDIAN_STATES = [
  'All',
  'Uttarakhand',
  'Himachal Pradesh',
  'Ladakh',
  'Jammu & Kashmir',
  'Sikkim',
  'Arunachal Pradesh',
  'Meghalaya',
  'Assam',
  'Nagaland',
  'Kerala',
  'Karnataka',
  'Goa',
  'Maharashtra',
  'Rajasthan',
  'Nepal',
  'Bhutan'
];

export default function VerifiedGuidesPage() {
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState('All');

  useEffect(() => {
    const unsub = userService.subscribeVerifiedGuides(
      (data) => {
        setGuides(data);
        setLoading(false);
      },
      (err) => {
        console.error("Error loading guides:", err);
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  const filteredGuides = guides.filter((g) => {
    const name = g.name || g.fullName || '';
    const bio = g.bio || '';
    const city = g.city || '';
    const state = g.state || '';
    const specialties = (g.specialties || []).join(' ');

    const matchesSearch = 
      !searchQuery ||
      name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      state.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bio.toLowerCase().includes(searchQuery.toLowerCase()) ||
      specialties.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesState = 
      selectedState === 'All' || 
      state.toLowerCase() === selectedState.toLowerCase();

    return matchesSearch && matchesState;
  });

  const hasCustomTiers = filteredGuides.some(g => g.hostTier === 'top' || g.hostTier === 'featured');

  let topHosts = [];
  let featuredHosts = [];
  let verifiedHosts = [];

  if (hasCustomTiers) {
    topHosts = filteredGuides.filter(g => g.hostTier === 'top');
    featuredHosts = filteredGuides.filter(g => g.hostTier === 'featured');
    verifiedHosts = filteredGuides.filter(g => g.hostTier !== 'top' && g.hostTier !== 'featured');
  } else {
    // Automatic graceful distribution before admin allots
    topHosts = filteredGuides.slice(0, 3);
    featuredHosts = filteredGuides.slice(3, 6);
    verifiedHosts = filteredGuides.slice(6);
  }

  const SECTIONS = [
    {
      key: 'top',
      title: 'Top Hosts',
      badge: 'TOP HOST',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
      icon: '🌟',
      tagline: 'Elite local hosts with the highest traveller satisfaction and exceptional regional expertise.',
      items: topHosts,
    },
    {
      key: 'featured',
      title: 'Featured Hosts',
      badge: 'FEATURED',
      badgeColor: 'bg-indigo-100 text-indigo-900 border-indigo-200',
      icon: '⭐',
      tagline: 'Spotlighted local specialists, cultural storytellers, and deep-wilderness masters.',
      items: featuredHosts,
    },
    {
      key: 'verified',
      title: 'All Verified Hosts',
      badge: 'VERIFIED',
      badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-200',
      icon: '🛡️',
      tagline: 'Aadhaar & KYC verified grassroots hosts welcoming you into their native communities.',
      items: verifiedHosts,
    },
  ];

  return (
    <TravelPatternBackground>
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen pb-24 md:pb-16 space-y-8">
        
        {/* Simple Clean Header replacing empty placeholder */}
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black text-neutral-900 tracking-tight font-sans">
            Verified Hosts
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 font-medium">
            Meet unique, authentic and grass root level hosts for your ultimate experience.
          </p>
        </div>

        {/* Search & State Filters */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by host name, trail, or specialty..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-neutral-300 text-xs sm:text-sm font-semibold text-neutral-950 focus:outline-none focus:border-[#0B3B2C] bg-white"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto">
            {INDIAN_STATES.filter(st => st !== 'All').slice(0, 10).map((st) => {
              const isSel = selectedState === st;
              return (
                <button
                  key={st}
                  onClick={() => setSelectedState(isSel ? 'All' : st)}
                  className={`text-xs font-extrabold px-3.5 py-1.5 rounded-xl whitespace-nowrap transition-all ${
                    isSel
                      ? 'bg-[#0B3B2C] text-white border-2 border-[#0B3B2C] shadow-sm'
                      : 'bg-white border-2 border-neutral-300 text-neutral-950 hover:border-neutral-900 shadow-2xs'
                  }`}
                >
                  {st}
                </button>
              );
            })}

            {selectedState !== 'All' && (
              <button
                onClick={() => setSelectedState('All')}
                className="text-xs font-bold text-red-600 hover:text-red-800 flex items-center gap-1 ml-1 bg-red-50 hover:bg-red-100 px-2.5 py-1.5 rounded-xl border border-red-200 transition-colors shrink-0"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear State</span>
              </button>
            )}
          </div>
        </div>

        {/* ZONAL SECTIONS FOR VERIFIED HOSTS */}
        {loading ? (
          <div className="py-24 text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-guide-primary mx-auto" />
            <p className="text-xs text-neutral-500 font-semibold">Loading verified local hosts...</p>
          </div>
        ) : filteredGuides.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-3xl border border-neutral-200 p-8 max-w-md mx-auto space-y-3">
            <Users className="w-10 h-10 text-neutral-400 mx-auto" />
            <h3 className="font-bold text-base text-neutral-800">No Hosts Found</h3>
            <p className="text-xs text-neutral-500">
              Try adjusting your search query or state selection.
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            {SECTIONS.map((section) => {
              if (section.items.length === 0) {
                return null;
              }

              return (
                <section key={section.key} className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl">{section.icon}</span>
                        <h2 className="text-xl sm:text-2xl font-black text-neutral-900 tracking-tight font-sans">
                          {section.title}
                        </h2>
                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${section.badgeColor}`}>
                          {section.items.length} {section.items.length === 1 ? 'Host' : 'Hosts'}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        {section.tagline}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {section.items.map((guide) => {
                      const guideName = guide.name || guide.fullName || 'Himalayan Host';
                      const avatar = guide.profilePicUrl || guide.profileImage;
                      const isVerified = guide.verified === true || guide.isVerified === true;
                      const effectiveTier = guide.hostTier || (section.key === 'top' ? 'top' : section.key === 'featured' ? 'featured' : 'standard');

                      return (
                        <div
                          key={guide.uid}
                          className="bg-white rounded-2xl border border-neutral-200/80 p-5 shadow-xs hover:border-neutral-300 hover:shadow-md transition-all flex flex-col justify-between space-y-4 relative"
                        >
                          <div className="space-y-3">
                            <div className="flex items-start gap-4">
                              <div className="w-16 h-16 rounded-full bg-guide-skyBlue text-guide-navy font-bold text-lg flex items-center justify-center flex-shrink-0 border-2 border-guide-primary/20 overflow-hidden">
                                {avatar ? (
                                  <img src={avatar} alt={guideName} className="w-full h-full object-cover" />
                                ) : (
                                  <span>{guideName.charAt(0).toUpperCase()}</span>
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <h3 className="font-bold text-base text-neutral-900 truncate">
                                    {guideName}
                                  </h3>
                                  {isVerified && (
                                    <span className="p-0.5 rounded-full bg-emerald-100 text-emerald-700" title="Aadhaar / Govt ID Verified">
                                      <ShieldCheck className="w-3.5 h-3.5" />
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-1 text-xs text-neutral-500 mt-0.5">
                                  <MapPin className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" />
                                  <span className="truncate">{guide.city ? `${guide.city}, ` : ''}{guide.state || 'Local Region'}</span>
                                </div>

                                <div className="flex items-center gap-3 mt-1.5 text-xs">
                                  <div className="flex items-center gap-1 text-amber-500 font-bold">
                                    <Star className="w-3.5 h-3.5 fill-current" />
                                    <span>{(guide.rating || 5.0).toFixed(1)}</span>
                                  </div>
                                  <span className="text-neutral-300">•</span>
                                  <div className="flex items-center gap-1 text-neutral-600 font-medium">
                                    <Award className="w-3.5 h-3.5 text-guide-primary" />
                                    <span>{guide.experienceYears || 2} Yrs Exp</span>
                                  </div>
                                </div>

                                {/* Tier Pill */}
                                <div className="mt-2">
                                  {effectiveTier === 'top' ? (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                                      🌟 Top Host
                                    </span>
                                  ) : effectiveTier === 'featured' ? (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-800 border border-indigo-200">
                                      ⭐ Featured Host
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200">
                                      🛡️ Verified Host
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                              {guide.bio && (
                                <p className="text-xs text-neutral-600 line-clamp-2 leading-relaxed">
                                  {guide.bio}
                                </p>
                              )}

                              {guide.specialties && guide.specialties.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                  {guide.specialties.slice(0, 3).map((spec) => (
                                    <span
                                      key={spec}
                                      className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-600"
                                    >
                                      {spec}
                                    </span>
                                  ))}
                                  {guide.specialties.length > 3 && (
                                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-neutral-100 text-neutral-400">
                                      +{guide.specialties.length - 3}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>

                            <div className="pt-2 border-t border-neutral-100">
                              <Link
                                to={`/guide-profile/${guide.uid}`}
                                className="w-full py-2.5 px-3 rounded-xl bg-neutral-50 hover:bg-guide-skyBlue text-neutral-700 hover:text-guide-navy text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                              >
                                <span>View Guide Profile & Itineraries</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                </section>
              );
            })}
          </div>
        )}

      </main>

      <BottomNav />
      <Footer />
    </TravelPatternBackground>
  );
}
