import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../../components/common/Navbar';
import BottomNav from '../../components/common/BottomNav';
import Footer from '../../components/common/Footer';
import TravelPatternBackground from '../../components/common/TravelPatternBackground';
import ExperienceCard from '../../components/traveller/ExperienceCard';
import { experienceService } from '../../services/experienceService';
import { wishlistService } from '../../services/wishlistService';
import { useAuth } from '../../context/AuthContext';
import { 
  Search, 
  MapPin, 
  Sparkles, 
  SlidersHorizontal,
  Compass,
  X,
  Loader2,
  CheckCircle2,
  ShieldCheck,
  HeartHandshake,
  Footprints,
  Layers,
  ChevronDown,
  LayoutGrid,
  Globe,
  Tag,
  Plus
} from 'lucide-react';
import SearchableSelect from '../../components/common/SearchableSelect';
import { locationCategoryService } from '../../services/locationCategoryService';

export default function ExploreHomePage() {
  const [searchParams] = useSearchParams();
  const { currentUser } = useAuth();

  const [experiences, setExperiences] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(true);

  // Dynamic Location & Category System with Custom Add Persistence
  const [selectedCountry, setSelectedCountry] = useState('All');
  const [selectedState, setSelectedState] = useState(searchParams.get('state') || 'All');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [selectedDestination, setSelectedDestination] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [maxPrice, setMaxPrice] = useState(500000);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  // Loaded Options
  const [countries, setCountries] = useState(locationCategoryService.getCountries());
  const [states, setStates] = useState(locationCategoryService.getStatesForCountry('All'));
  const [categories, setCategories] = useState(locationCategoryService.getCategories());

  // Update states whenever selected country changes
  useEffect(() => {
    setStates(locationCategoryService.getStatesForCountry(selectedCountry));
  }, [selectedCountry]);

  // Subscribe to real-time experiences from Firestore
  useEffect(() => {
    const unsub = experienceService.subscribeExperiences(
      (data) => {
        setExperiences(data);
        setLoading(false);
      },
      (err) => {
        console.error("Error loading experiences:", err);
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  // Subscribe to user wishlist
  useEffect(() => {
    if (!currentUser) {
      setWishlistIds([]);
      return;
    }
    const unsub = wishlistService.subscribeWishlistIds(
      currentUser.uid,
      (ids) => setWishlistIds(ids),
      (err) => console.error("Wishlist sync error:", err)
    );
    return () => unsub();
  }, [currentUser]);

  // Filtered experiences
  const filteredExperiences = experiences.filter((exp) => {
    const searchTarget = `${exp.title || ''} ${exp.description || ''} ${exp.location || ''} ${exp.city || ''} ${exp.state || ''} ${exp.country || ''} ${exp.guideName || ''}`.toLowerCase();
    
    const matchesSearch = !searchTerm || searchTarget.includes(searchTerm.toLowerCase());

    const matchesCategory = 
      selectedCategory === 'All' || 
      (exp.category && exp.category.toLowerCase().includes(selectedCategory.toLowerCase())) ||
      searchTarget.includes(selectedCategory.toLowerCase());

    const matchesCountry = 
      selectedCountry === 'All' ||
      (exp.country && exp.country.toLowerCase() === selectedCountry.toLowerCase()) ||
      (selectedCountry === 'India' && (!exp.country || exp.country.toLowerCase() === 'india')) ||
      searchTarget.includes(selectedCountry.toLowerCase());

    const matchesState = 
      selectedState === 'All' || 
      (exp.state && exp.state.toLowerCase() === selectedState.toLowerCase()) ||
      (exp.city && exp.city.toLowerCase() === selectedState.toLowerCase()) ||
      (exp.location && exp.location.toLowerCase().includes(selectedState.toLowerCase())) ||
      searchTarget.includes(selectedState.toLowerCase());

    const matchesPrice = !maxPrice || maxPrice >= 500000 ? true : Number(exp.price || 0) <= maxPrice;

    return matchesSearch && matchesCategory && matchesCountry && matchesState && matchesPrice;
  });

  const featuredExperiences = filteredExperiences.slice(0, 4);

  return (
    <TravelPatternBackground>
      <Navbar />

      <main className="min-h-screen pb-24 md:pb-16">
        
        {/* ================= SCENIC HERO SECTION (RESPONSIVE LAPTOP & MOBILE) ================= */}
        <div 
          className="relative text-white overflow-hidden py-12 sm:py-24 px-4 sm:px-6 lg:px-8 shadow-lg bg-cover bg-center"
          style={{ 
            backgroundImage: "url('https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2000&q=90')" 
          }}
        >
          {/* Subtle natural dark gradient for text clarity - no green tint */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/65 pointer-events-none" />

          <div className="relative max-w-4xl mx-auto text-center space-y-3 sm:space-y-4">
            <span className="text-[10px] sm:text-xs font-extrabold tracking-widest text-emerald-300 uppercase px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 inline-block">
              DISCOVER HIDDEN EXPERIENCES
            </span>

            <h1 className="text-2xl sm:text-5xl font-black font-sans tracking-tight">
              What&apos;s your next story?
            </h1>

            <p className="text-xs sm:text-base text-white/85 max-w-2xl mx-auto font-normal leading-relaxed px-2">
              Book curated, immersive experiences and intimate journeys led and guided by THE LOCALS.
            </p>

            {/* Floating Search Bar */}
            <div className="pt-2 sm:pt-4 max-w-2xl mx-auto">
              <div className="relative flex items-center bg-white rounded-2xl shadow-2xl p-1.5 sm:p-2 border border-neutral-200">
                <Search className="w-4 h-4 sm:w-5 sm:h-5 text-neutral-400 ml-2.5 sm:ml-3 flex-shrink-0" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by experiences or location"
                  className="w-full px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm text-neutral-800 placeholder-neutral-400 focus:outline-none"
                />
                {searchTerm && (
                  <button 
                    onClick={() => setSearchTerm('')}
                    className="p-1 text-neutral-400 hover:text-neutral-600 mr-1 sm:mr-2"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  onClick={() => setFilterDrawerOpen(!filterDrawerOpen)}
                  className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs font-bold transition-colors flex-shrink-0 ${
                    filterDrawerOpen 
                      ? 'bg-traveller-mint text-white' 
                      : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span className="text-xs">Filters</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Drawer / Accordion */}
        {filterDrawerOpen && (
          <div className="bg-white border-b border-neutral-200 px-4 py-6 max-w-7xl mx-auto animate-in slide-in-from-top-2 duration-150 shadow-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
              
              {/* Filter 1: Max Price Slider */}
              <div className="p-3 bg-neutral-50 rounded-2xl border border-neutral-200">
                <div className="flex justify-between items-center mb-1">
                  <label className="text-[11px] font-bold uppercase text-neutral-500">Max Price</label>
                  <span className="text-xs font-extrabold text-traveller-forestDark">
                    {maxPrice >= 500000 ? 'Any Price (Up to ₹5L)' : `₹${maxPrice.toLocaleString('en-IN')}`}
                  </span>
                </div>
                <input
                  type="range"
                  min="1000"
                  max="500000"
                  step="5000"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-traveller-mint cursor-pointer"
                />
              </div>

              {/* Filter 2: State / Territory Dropdown */}
              <div className="p-3 bg-neutral-50 rounded-2xl border border-neutral-200">
                <label className="block text-[11px] font-bold uppercase text-neutral-500 mb-1">State / Territory</label>
                <div className="relative">
                  <select
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-neutral-300 text-xs font-semibold text-neutral-800 bg-white focus:outline-none focus:ring-2 focus:ring-traveller-mint"
                  >
                    {POPULAR_STATES.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Filter 3: Destinations Dropdown */}
              <div className="p-3 bg-neutral-50 rounded-2xl border border-neutral-200">
                <label className="block text-[11px] font-bold uppercase text-neutral-500 mb-1">Destinations</label>
                <div className="relative">
                  <select
                    value={selectedDestination}
                    onChange={(e) => setSelectedDestination(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-neutral-300 text-xs font-semibold text-neutral-800 bg-white focus:outline-none focus:ring-2 focus:ring-traveller-mint"
                  >
                    {POPULAR_DESTINATIONS.map((dest) => (
                      <option key={dest} value={dest}>{dest}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Filter 4: Category Dropdown */}
              <div className="p-3 bg-neutral-50 rounded-2xl border border-neutral-200">
                <label className="block text-[11px] font-bold uppercase text-neutral-500 mb-1">Category</label>
                <div className="relative">
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-neutral-300 text-xs font-semibold text-neutral-800 bg-white focus:outline-none focus:ring-2 focus:ring-traveller-mint"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between pt-3 border-t border-neutral-100">
              <span className="text-xs text-neutral-500">
                Showing {filteredExperiences.length} filtered results
              </span>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('All');
                  setSelectedState('All');
                  setSelectedDestination('All');
                  setMaxPrice(500000);
                  setFilterDrawerOpen(false);
                }}
                className="text-xs font-bold text-red-600 hover:underline"
              >
                Reset All Filters
              </button>
            </div>
          </div>
        )}

        {/* Popular Destinations (2 Dropdowns: Country & State) & Category Filter */}
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 mt-4 sm:mt-6 space-y-3">
          
          {/* Row 1: Popular Destinations with 2 Dropdowns (Country & State) + Destination Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            <span className="text-xs font-black text-neutral-900 uppercase tracking-wider flex-shrink-0 mr-1">
              POPULAR DESTINATIONS:
            </span>

            {/* Dropdown 1: Country Dropdown */}
            <div className="flex-shrink-0">
              <SearchableSelect
                value={selectedCountry === 'All' ? 'All Countries' : selectedCountry}
                onChange={(val) => {
                  const countryVal = (val === 'All Countries' || val === 'All') ? 'All' : val;
                  setSelectedCountry(countryVal);
                  setSelectedState('All');
                }}
                onAddCustom={async (newCountry) => {
                  await locationCategoryService.saveCountry(newCountry);
                  setCountries(locationCategoryService.getCountries());
                }}
                options={['All Countries', ...countries.filter(c => c !== 'All Countries')]}
                placeholder="Country"
                allowCustom={true}
                compact={true}
                icon={Globe}
              />
            </div>

            {/* Dropdown 2: State Dropdown */}
            <div className="flex-shrink-0">
              <SearchableSelect
                value={selectedState === 'All' ? 'All States / Regions' : selectedState}
                onChange={(val) => {
                  const stateVal = (val === 'All States / Regions' || val === 'All') ? 'All' : val;
                  setSelectedState(stateVal);
                }}
                onAddCustom={async (newState) => {
                  await locationCategoryService.saveStateForCountry(selectedCountry, newState);
                  setStates(locationCategoryService.getStatesForCountry(selectedCountry));
                }}
                options={['All States / Regions', ...states.filter(s => s !== 'All' && s !== 'All States' && s !== 'All States / Regions')]}
                placeholder="State / Region"
                allowCustom={true}
                compact={true}
                icon={MapPin}
              />
            </div>

            {/* Quick 1-Click Destination Pills (NO 'All' Section) */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {states
                .filter(dest => dest !== 'All' && dest !== 'All States' && dest !== 'All States / Regions' && dest !== 'All Countries')
                .slice(0, 10)
                .map((dest) => {
                  const isActive = selectedState === dest;
                  return (
                    <button
                      key={dest}
                      onClick={() => setSelectedState(isActive ? 'All' : dest)}
                      className={`text-xs font-extrabold px-3.5 py-1.5 rounded-xl flex-shrink-0 transition-all ${
                        isActive
                          ? 'bg-[#0B3B2C] text-white border-2 border-[#0B3B2C] shadow-sm'
                          : 'bg-white border-2 border-neutral-300 text-neutral-950 hover:border-neutral-900 shadow-2xs'
                      }`}
                    >
                      {dest}
                    </button>
                  );
                })}
            </div>

            {/* Clear Location Button if filter active */}
            {(selectedCountry !== 'All' || selectedState !== 'All') && (
              <button
                onClick={() => {
                  setSelectedCountry('All');
                  setSelectedState('All');
                }}
                className="text-xs font-bold text-red-600 hover:text-red-800 flex items-center gap-1 ml-1 bg-red-50 hover:bg-red-100 px-2.5 py-1 rounded-full border border-red-200 transition-colors shrink-0"
              >
                <X className="w-3 h-3" />
                <span>Clear Location</span>
              </button>
            )}
          </div>

          {/* Row 2: Category Dropdown with Search & Custom Add + Category Pills */}
          <div className="flex items-center gap-2 pt-1 flex-wrap sm:flex-nowrap">
            <span className="text-xs font-black text-neutral-900 uppercase tracking-wider flex-shrink-0">
              CATEGORY:
            </span>

            {/* Category Searchable Dropdown */}
            <div className="flex-shrink-0">
              <SearchableSelect
                value={selectedCategory === 'All' ? 'All Categories' : selectedCategory}
                onChange={(val) => {
                  const catVal = (val === 'All Categories' || val === 'All') ? 'All' : val;
                  setSelectedCategory(catVal);
                }}
                onAddCustom={async (newCat) => {
                  await locationCategoryService.saveCategory(newCat);
                  setCategories(locationCategoryService.getCategories());
                }}
                options={['All Categories', ...categories.filter(c => c !== 'All Categories')]}
                placeholder="Category"
                allowCustom={true}
                compact={true}
                icon={Tag}
              />
            </div>

            {/* Category Pills (Bold, Crisp, Never Dull!) */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {categories
                .filter(cat => cat !== 'All' && cat !== 'All Categories')
                .slice(0, 8)
                .map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(isActive ? 'All' : cat)}
                      className={`text-xs font-extrabold px-3.5 py-1.5 rounded-xl flex-shrink-0 transition-all ${
                        isActive
                          ? 'bg-[#0B3B2C] text-white border-2 border-[#0B3B2C] shadow-sm'
                          : 'bg-white border-2 border-neutral-300 text-neutral-950 hover:border-neutral-900 shadow-2xs'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
            </div>

            {selectedCategory !== 'All' && (
              <button
                onClick={() => setSelectedCategory('All')}
                className="text-xs font-bold text-red-600 hover:text-red-800 flex items-center gap-1 ml-2 bg-red-50 hover:bg-red-100 px-2.5 py-1 rounded-xl border border-red-200 transition-colors shrink-0"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset Category</span>
              </button>
            )}
          </div>
        </div>

        {/* EXPERIENCES SECTIONS (Change 1: Featured & All Experiences) */}
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 mt-6 sm:mt-10">
          
          {loading ? (
            <div className="py-24 text-center space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-traveller-forestDark mx-auto" />
              <p className="text-xs font-semibold text-neutral-500">Loading authentic experiences across India...</p>
            </div>
          ) : filteredExperiences.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-3xl border border-neutral-200 p-8 max-w-md mx-auto space-y-3">
              <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center mx-auto text-neutral-400">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-base text-neutral-800">No Experiences Found</h3>
              <p className="text-xs text-neutral-500">
                We couldn't find any experiences matching your criteria. Try adjusting your search term or filters.
              </p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('All');
                  setSelectedState('All');
                  setSelectedDestination('All');
                  setMaxPrice(500000);
                }}
                className="mt-2 text-xs font-bold px-4 py-2 rounded-xl bg-traveller-forestDark text-white hover:bg-black"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="space-y-12">
              {/* FEATURED EXPERIENCES (When not strictly filtering) */}
              {featuredExperiences.length > 0 && !searchTerm && selectedCategory === 'All' && selectedDestination === 'All' && (
                <section className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-neutral-200 gap-2">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h2 className="text-xl sm:text-2xl font-black text-neutral-900 tracking-tight font-sans flex items-center gap-2">
                          <Sparkles className="w-5 h-5 text-amber-500" />
                          Featured Experiences
                        </h2>
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                          Curated
                        </span>
                      </div>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        Handpicked journeys and top-rated trails led by verified local hosts
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
                    {featuredExperiences.map((exp) => (
                      <ExperienceCard
                        key={`featured-${exp.id}`}
                        experience={exp}
                        isWishlisted={wishlistIds.includes(exp.id)}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* ALL EXPERIENCES */}
              <section className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-neutral-200 gap-2">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-xl sm:text-2xl font-black text-neutral-900 tracking-tight font-sans">
                        All Experiences
                      </h2>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-traveller-lightMint text-traveller-forestDark border border-traveller-mint/30">
                        {filteredExperiences.length} {filteredExperiences.length === 1 ? 'Experience' : 'Experiences'}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      Explore authentic cultural, outdoor, and immersive journeys led by local hosts
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
                  {filteredExperiences.map((exp) => (
                    <ExperienceCard
                      key={exp.id}
                      experience={exp}
                      isWishlisted={wishlistIds.includes(exp.id)}
                    />
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* WHY CHOOSE THE LOCALS SECTION (Mint Theme) */}
          <section className="mt-20 bg-gradient-to-br from-[#E6F4EA] via-[#D1FAE5] to-[#ECFDF5] text-neutral-900 rounded-3xl p-8 sm:p-12 border border-emerald-200/90 shadow-lg relative overflow-hidden">
            <div className="max-w-4xl mx-auto space-y-8">
              <div className="text-center space-y-2">
                <span className="text-xs font-extrabold tracking-widest text-emerald-800 uppercase bg-emerald-100 px-3.5 py-1 rounded-full border border-emerald-300 inline-block shadow-2xs">
                  WHY CHOOSE THE LOCALS
                </span>
                <h2 className="text-2xl sm:text-4xl font-black tracking-tight font-sans text-neutral-900">
                  Conscious Exploration Led by Native Voices
                </h2>
                <p className="text-xs sm:text-sm text-neutral-600 max-w-xl mx-auto leading-relaxed">
                  We are not another mass-commercial travel agency. Here is why our project is fundamentally different:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                
                {/* Solid Point 1 */}
                <div className="p-5 rounded-2xl bg-white border border-emerald-200/80 space-y-2 shadow-2xs hover:shadow-sm transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                      1
                    </div>
                    <h4 className="font-bold text-sm sm:text-base text-neutral-900">100% Native & Verified Local Hosts</h4>
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed pl-11">
                    Every unique and local experience is led by born-and-raised indigenous mountain residents, certified guides, and elder trail storytellers with generational knowledge. Never outsourced city contractors.
                  </p>
                </div>

                {/* Solid Point 2 */}
                <div className="p-5 rounded-2xl bg-white border border-emerald-200/80 space-y-2 shadow-2xs hover:shadow-sm transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                      2
                    </div>
                    <h4 className="font-bold text-sm sm:text-base text-neutral-900">Intimate Micro-Groups & Slow Travel</h4>
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed pl-11">
                    Strict group caps of 2 to 8 explorers ensure deep cultural immersion, respectful footprint on fragile mountain ecosystems, and meaningful relationships with host families.
                  </p>
                </div>

                {/* Solid Point 3 */}
                <div className="p-5 rounded-2xl bg-white border border-emerald-200/80 space-y-2 shadow-2xs hover:shadow-sm transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                      3
                    </div>
                    <h4 className="font-bold text-sm sm:text-base text-neutral-900">Direct Grassroots Economic Impact</h4>
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed pl-11">
                    Over 85% of experience payments stay directly inside the remote valleys with homestay cooks, mountain porters, muleteers, and local artisan families, keeping remote communities alive.
                  </p>
                </div>

                {/* Solid Point 4 */}
                <div className="p-5 rounded-2xl bg-white border border-emerald-200/80 space-y-2 shadow-2xs hover:shadow-sm transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-forest-dark text-white bg-traveller-forestDark flex items-center justify-center font-bold text-sm shadow-xs">
                      4
                    </div>
                    <h4 className="font-bold text-sm sm:text-base text-neutral-900">Uncommercialized Secret Trails</h4>
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed pl-11">
                    Escape overcrowded mass-tourism routes. Discover hidden sacred ridges, ancestral forager paths, forgotten monastic valleys, and authentic community harvest festivals.
                  </p>
                </div>
              </div>

              <div className="pt-2 text-center border-t border-emerald-200/60">
                <p className="text-xs font-bold text-emerald-800 tracking-wider uppercase">
                  Locals ★ Offbeat ★ Immersive ★ Slow and Sustainable
                </p>
              </div>
            </div>
          </section>

        </div>

      </main>

      <BottomNav />
      <Footer />
    </TravelPatternBackground>
  );
}
