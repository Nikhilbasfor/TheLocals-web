import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import TravelPatternBackground from '../../components/common/TravelPatternBackground';
import { userService } from '../../services/userService';
import { experienceService } from '../../services/experienceService';
import { 
  ShieldCheck, 
  Star, 
  Award, 
  MapPin, 
  Search, 
  Edit, 
  Trash2, 
  Eye, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  FileText,
  Users,
  Compass,
  Sparkles,
  Loader2,
  Check,
  RefreshCw
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('hosts'); // 'hosts' | 'itineraries'

  // Hosts state
  const [hosts, setHosts] = useState([]);
  const [loadingHosts, setLoadingHosts] = useState(true);
  const [hostSearch, setHostSearch] = useState('');
  const [updatingHostId, setUpdatingHostId] = useState(null);

  // Itineraries state
  const [itineraries, setItineraries] = useState([]);
  const [loadingItineraries, setLoadingItineraries] = useState(true);
  const [itinSearch, setItinSearch] = useState('');
  const [itinFilter, setItinFilter] = useState('all');
  const [deletingId, setDeletingId] = useState(null);
  const [statusUpdatingId, setStatusUpdatingId] = useState(null);

  // Real-time listener for Hosts
  useEffect(() => {
    const unsub = userService.subscribeAllGuidesForAdmin(
      (data) => {
        setHosts(data);
        setLoadingHosts(false);
      },
      (err) => {
        console.error("Admin hosts listener error:", err);
        setLoadingHosts(false);
      }
    );
    return () => unsub();
  }, []);

  // Real-time listener for All Itineraries
  useEffect(() => {
    const unsub = experienceService.subscribeAllItinerariesAdmin(
      (data) => {
        setItineraries(data);
        setLoadingItineraries(false);
      },
      (err) => {
        console.error("Admin itineraries listener error:", err);
        setLoadingItineraries(false);
      }
    );
    return () => unsub();
  }, []);

  // Handle Host Section / Tier Allotment
  const handleAllotTier = async (uid, newTier) => {
    try {
      setUpdatingHostId(uid);
      await userService.updateHostTier(uid, newTier);
    } catch (err) {
      alert("Failed to update host section: " + err.message);
    } finally {
      setUpdatingHostId(null);
    }
  };

  // Handle KYC Verification Toggle
  const handleToggleVerification = async (uid, currentVal) => {
    try {
      setUpdatingHostId(uid);
      await userService.toggleHostVerification(uid, !currentVal);
    } catch (err) {
      alert("Failed to toggle KYC verification: " + err.message);
    } finally {
      setUpdatingHostId(null);
    }
  };

  // Handle Itinerary Deletion
  const handleDeleteItinerary = async (id, title) => {
    if (!window.confirm(`Permanently delete "${title}"? This cannot be undone.`)) return;
    try {
      setDeletingId(id);
      await experienceService.deleteExperience(id);
    } catch (err) {
      alert("Failed to delete itinerary: " + err.message);
    } finally {
      setDeletingId(null);
    }
  };

  // Handle Itinerary Status Change (Approve / Reject)
  const handleStatusChange = async (id, newStatus) => {
    try {
      setStatusUpdatingId(id);
      await experienceService.updateItineraryStatus(id, newStatus);
    } catch (err) {
      alert("Failed to update status: " + err.message);
    } finally {
      setStatusUpdatingId(null);
    }
  };

  // Host Filtering
  const filteredHosts = hosts.filter((h) => {
    const name = (h.name || h.fullName || '').toLowerCase();
    const email = (h.email || '').toLowerCase();
    const phone = (h.phone || '').toLowerCase();
    const city = (h.city || '').toLowerCase();
    const state = (h.state || '').toLowerCase();
    const q = hostSearch.toLowerCase();
    return !q || name.includes(q) || email.includes(q) || phone.includes(q) || city.includes(q) || state.includes(q);
  });

  // Itinerary Filtering
  const filteredItineraries = itineraries.filter((exp) => {
    const title = (exp.title || '').toLowerCase();
    const guide = (exp.guideName || '').toLowerCase();
    const city = (exp.city || '').toLowerCase();
    const state = (exp.state || '').toLowerCase();
    const q = itinSearch.toLowerCase();
    const matchesSearch = !q || title.includes(q) || guide.includes(q) || city.includes(q) || state.includes(q);

    const s = String(exp.status || 'pending').toLowerCase().trim();
    if (itinFilter === 'approved') return matchesSearch && (s === 'approved' || s === 'published' || s === 'active');
    if (itinFilter === 'pending') return matchesSearch && (s === 'pending' || s === 'changes_requested');
    if (itinFilter === 'draft') return matchesSearch && s === 'draft';
    return matchesSearch;
  });

  // Host Stats
  const topHostsCount = hosts.filter(h => h.hostTier === 'top').length;
  const featuredHostsCount = hosts.filter(h => h.hostTier === 'featured').length;
  const standardHostsCount = hosts.filter(h => h.hostTier !== 'top' && h.hostTier !== 'featured').length;

  return (
    <TravelPatternBackground>
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen pb-24 md:pb-16 space-y-8">
        
        {/* Admin Header */}
        <div className="bg-gradient-to-r from-guide-headerNavy via-[#0B3B2C] to-traveller-forestDark rounded-3xl p-6 sm:p-8 text-white shadow-md space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-400/20 text-emerald-300 border border-emerald-400/30">
              Admin Control Center
            </span>
            <span className="text-xs text-white/60">• The Locals Platform</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight font-sans">
            Admin View & Allotment Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-neutral-300 max-w-2xl font-normal leading-relaxed">
            Allot local hosts to their respective spotlight sections (<strong>Top Hosts</strong>, <strong>Featured Hosts</strong>, or <strong>Verified Hosts</strong>), toggle KYC verification, and manage or delete itineraries of all guides across the platform.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-3 border-b border-neutral-200 pb-2">
          <button
            onClick={() => setActiveTab('hosts')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
              activeTab === 'hosts'
                ? 'bg-guide-headerNavy text-white shadow-xs'
                : 'bg-white border border-neutral-200 text-neutral-600 hover:border-neutral-300'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Host Section Allotment ({hosts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('itineraries')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
              activeTab === 'itineraries'
                ? 'bg-guide-headerNavy text-white shadow-xs'
                : 'bg-white border border-neutral-200 text-neutral-600 hover:border-neutral-300'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>All Itineraries ({itineraries.length})</span>
          </button>
        </div>

        {/* ============================================================== */}
        {/* TAB 1: HOST SECTION ALLOTMENT */}
        {/* ============================================================== */}
        {activeTab === 'hosts' && (
          <div className="space-y-6">
            
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-xs">
                <p className="text-xs text-neutral-500 font-semibold">Total Registered Hosts</p>
                <p className="text-2xl font-black text-neutral-900 mt-1">{hosts.length}</p>
              </div>
              <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 shadow-xs">
                <p className="text-xs text-amber-800 font-semibold flex items-center gap-1">
                  <span>🌟</span> Top Hosts Allotted
                </p>
                <p className="text-2xl font-black text-amber-900 mt-1">{topHostsCount}</p>
              </div>
              <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-200 shadow-xs">
                <p className="text-xs text-indigo-800 font-semibold flex items-center gap-1">
                  <span>⭐</span> Featured Hosts Allotted
                </p>
                <p className="text-2xl font-black text-indigo-900 mt-1">{featuredHostsCount}</p>
              </div>
              <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 shadow-xs">
                <p className="text-xs text-emerald-800 font-semibold flex items-center gap-1">
                  <span>🛡️</span> Verified Local Hosts
                </p>
                <p className="text-2xl font-black text-emerald-900 mt-1">{standardHostsCount}</p>
              </div>
            </div>

            {/* Search Bar */}
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={hostSearch}
                onChange={(e) => setHostSearch(e.target.value)}
                placeholder="Search hosts by name, phone, email, or city..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-guide-cyan bg-white"
              />
            </div>

            {/* Hosts Table / List */}
            {loadingHosts ? (
              <div className="py-24 text-center space-y-3 bg-white rounded-3xl border border-neutral-200">
                <Loader2 className="w-8 h-8 animate-spin text-guide-primary mx-auto" />
                <p className="text-xs text-neutral-500 font-semibold">Loading registered hosts...</p>
              </div>
            ) : filteredHosts.length === 0 ? (
              <div className="py-16 text-center bg-white rounded-3xl border border-neutral-200 p-8 max-w-md mx-auto space-y-3">
                <Users className="w-10 h-10 text-neutral-400 mx-auto" />
                <h3 className="font-bold text-base text-neutral-800">No Hosts Found</h3>
                <p className="text-xs text-neutral-500">No hosts matched your search term.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredHosts.map((host) => {
                  const hostName = host.name || host.fullName || 'Unnamed Host';
                  const avatar = host.profilePicUrl || host.profileImage;
                  const isVerified = host.verified === true || host.isVerified === true;
                  const currentTier = host.hostTier || 'standard';
                  const isBusy = updatingHostId === host.uid;

                  return (
                    <div
                      key={host.uid}
                      className="bg-white rounded-2xl border border-neutral-200/90 p-5 shadow-xs hover:border-neutral-300 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-5"
                    >
                      {/* Host Profile Info */}
                      <div className="flex items-center gap-4 min-w-0 flex-1">
                        <div className="w-14 h-14 rounded-full bg-guide-skyBlue text-guide-navy font-bold text-base flex items-center justify-center flex-shrink-0 border-2 border-guide-primary/20 overflow-hidden">
                          {avatar ? (
                            <img src={avatar} alt={hostName} className="w-full h-full object-cover" />
                          ) : (
                            <span>{hostName.charAt(0).toUpperCase()}</span>
                          )}
                        </div>

                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-bold text-base text-neutral-900 truncate">
                              {hostName}
                            </h3>
                            {isVerified ? (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                                <ShieldCheck className="w-3 h-3 text-emerald-700" />
                                KYC Verified
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1">
                                <Clock className="w-3 h-3 text-amber-700" />
                                KYC Pending
                              </span>
                            )}
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-600">
                              {host.hostType === 'organisation' ? '🏢 Organisation' : '👤 Individual Host'}
                            </span>
                          </div>

                          <div className="flex items-center gap-3 text-xs text-neutral-500 flex-wrap">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                              {host.city ? `${host.city}, ` : ''}{host.state || 'Local Region'}
                            </span>
                            {host.phone && (
                              <span>• Phone: <strong className="text-neutral-700">{host.phone}</strong></span>
                            )}
                            {host.email && (
                              <span>• Email: <strong className="text-neutral-700">{host.email}</strong></span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Section Allotment Controls */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full md:w-auto shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-neutral-100">
                        <div className="space-y-1">
                          <p className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">
                            Section Allotment:
                          </p>
                          <div className="flex items-center gap-1.5 bg-neutral-100/80 p-1 rounded-xl border border-neutral-200">
                            
                            {/* Top Host Button */}
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleAllotTier(host.uid, 'top')}
                              className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 ${
                                currentTier === 'top'
                                  ? 'bg-amber-500 text-white shadow-xs'
                                  : 'text-neutral-600 hover:text-neutral-900 hover:bg-white/60'
                              }`}
                            >
                              <span>🌟</span>
                              <span>Top Host</span>
                            </button>

                            {/* Featured Host Button */}
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleAllotTier(host.uid, 'featured')}
                              className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 ${
                                currentTier === 'featured'
                                  ? 'bg-indigo-600 text-white shadow-xs'
                                  : 'text-neutral-600 hover:text-neutral-900 hover:bg-white/60'
                              }`}
                            >
                              <span>⭐</span>
                              <span>Featured</span>
                            </button>

                            {/* Standard Verified Button */}
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleAllotTier(host.uid, 'standard')}
                              className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 ${
                                currentTier === 'standard' || !currentTier
                                  ? 'bg-emerald-600 text-white shadow-xs'
                                  : 'text-neutral-600 hover:text-neutral-900 hover:bg-white/60'
                              }`}
                            >
                              <span>🛡️</span>
                              <span>Verified</span>
                            </button>

                          </div>
                        </div>

                        {/* KYC Toggle Button */}
                        <div className="space-y-1 sm:ml-2">
                          <p className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">
                            KYC Action:
                          </p>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleVerification(host.uid, isVerified)}
                            className={`text-xs font-bold px-3.5 py-1.5 rounded-xl border transition-all ${
                              isVerified 
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-red-50 hover:text-red-700 hover:border-red-300'
                                : 'bg-amber-500 text-white border-amber-600 hover:bg-amber-600'
                            }`}
                            title={isVerified ? 'Click to revoke KYC approval' : 'Click to approve KYC'}
                          >
                            {isVerified ? '✓ Approved (Click to Revoke)' : 'Approve KYC'}
                          </button>
                        </div>

                      </div>

                    </div>
                  );
                })}
              </div>
            )}

          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 2: ALL ITINERARIES (PUBLISHED, PENDING, DRAFT) */}
        {/* ============================================================== */}
        {activeTab === 'itineraries' && (
          <div className="space-y-6">
            
            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative w-full sm:w-96">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={itinSearch}
                  onChange={(e) => setItinSearch(e.target.value)}
                  placeholder="Search by title, host name, or region..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-guide-cyan bg-white"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
                {['all', 'approved', 'pending', 'draft'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setItinFilter(tab)}
                    className={`text-xs font-bold px-3.5 py-1.5 rounded-full whitespace-nowrap transition-all uppercase tracking-wider ${
                      itinFilter === tab
                        ? 'bg-guide-headerNavy text-white shadow-xs'
                        : 'bg-white border border-neutral-200 text-neutral-600 hover:border-neutral-300'
                    }`}
                  >
                    {tab === 'approved' ? 'Live / Approved' : tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Itineraries List */}
            {loadingItineraries ? (
              <div className="py-24 text-center space-y-3 bg-white rounded-3xl border border-neutral-200">
                <Loader2 className="w-8 h-8 animate-spin text-guide-primary mx-auto" />
                <p className="text-xs text-neutral-500 font-semibold">Loading all platform itineraries...</p>
              </div>
            ) : filteredItineraries.length === 0 ? (
              <div className="py-16 text-center bg-white rounded-3xl border border-neutral-200 p-8 max-w-md mx-auto space-y-3">
                <Compass className="w-10 h-10 text-neutral-400 mx-auto" />
                <h3 className="font-bold text-base text-neutral-800">No Itineraries Found</h3>
                <p className="text-xs text-neutral-500">No itineraries match your search/filter criteria.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredItineraries.map((exp) => {
                  const status = String(exp.status || 'pending').toLowerCase().trim();
                  const isApproved = status === 'approved' || status === 'published' || status === 'active';
                  const isDraft = status === 'draft';
                  const duration = exp.durationDays > 0 ? `${exp.durationDays}D / ${exp.durationNights || exp.durationDays - 1}N` : 'Day Trip';
                  const isDeleting = deletingId === exp.id;
                  const isUpdatingStatus = statusUpdatingId === exp.id;

                  return (
                    <div
                      key={exp.id}
                      className="bg-white rounded-2xl border border-neutral-200/90 p-5 shadow-xs hover:border-neutral-300 transition-all space-y-4"
                    >
                      {/* Header Info */}
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-guide-headerNavy uppercase tracking-wider">
                            {duration} · ₹{Number(exp.price || 0).toLocaleString('en-IN')}
                          </span>
                          <span className="text-neutral-300">•</span>
                          <span className="text-xs text-neutral-600 font-medium">
                            Host: <strong className="text-neutral-900">{exp.guideName || 'Verified Host'}</strong>
                          </span>
                        </div>

                        {/* Status Badge */}
                        {isApproved ? (
                          <span className="text-[10px] font-extrabold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 uppercase tracking-wider flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            LIVE & APPROVED
                          </span>
                        ) : isDraft ? (
                          <span className="text-[10px] font-extrabold px-3 py-1 rounded-full bg-blue-100 text-blue-800 uppercase tracking-wider flex items-center gap-1">
                            <FileText className="w-3 h-3" />
                            DRAFT
                          </span>
                        ) : status === 'changes_requested' ? (
                          <span className="text-[10px] font-extrabold px-3 py-1 rounded-full bg-amber-100 text-amber-900 uppercase tracking-wider flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 text-amber-700" />
                            CHANGES REQUESTED
                          </span>
                        ) : status === 'rejected' ? (
                          <span className="text-[10px] font-extrabold px-3 py-1 rounded-full bg-red-100 text-red-800 uppercase tracking-wider">
                            REJECTED
                          </span>
                        ) : (
                          <span className="text-[10px] font-extrabold px-3 py-1 rounded-full bg-amber-100 text-amber-800 uppercase tracking-wider flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            PENDING APPROVAL
                          </span>
                        )}
                      </div>

                      {/* Title & Region */}
                      <div>
                        <h3 className="text-base sm:text-lg font-bold text-neutral-900 font-sans">
                          {exp.title}
                        </h3>
                        <p className="text-xs text-neutral-500 flex items-center gap-1 mt-1">
                          <MapPin className="w-3.5 h-3.5 text-guide-cyan" />
                          <span>{exp.city ? `${exp.city}, ` : ''}{exp.state || 'Himalayas'}</span>
                        </p>
                      </div>

                      {/* Admin Action Bar (Beside Every Itinerary) */}
                      <div className="pt-3 border-t border-neutral-100 flex items-center justify-between gap-3 flex-wrap">
                        
                        {/* Status Change Buttons (Approve / Reject) */}
                        <div className="flex items-center gap-2">
                          {!isApproved && (
                            <button
                              type="button"
                              disabled={isUpdatingStatus}
                              onClick={() => handleStatusChange(exp.id, 'approved')}
                              className="text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors shadow-xs"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Approve & Publish</span>
                            </button>
                          )}

                          {isApproved && (
                            <button
                              type="button"
                              disabled={isUpdatingStatus}
                              onClick={() => handleStatusChange(exp.id, 'changes_requested')}
                              className="text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors shadow-xs"
                            >
                              <AlertTriangle className="w-3.5 h-3.5" />
                              <span>Request Changes</span>
                            </button>
                          )}

                          <Link
                            to={`/experience/${exp.id}`}
                            target="_blank"
                            className="text-xs font-semibold text-neutral-600 hover:text-neutral-900 flex items-center gap-1 px-2.5 py-1.5 rounded-lg hover:bg-neutral-100"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Preview</span>
                          </Link>
                        </div>

                        {/* Edit & Delete Options directly beside every itinerary */}
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/guide/edit-experience/${exp.id}`}
                            className="text-xs font-bold bg-guide-headerNavy hover:bg-black text-white px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors shadow-xs"
                            title="Edit this itinerary"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Edit Itinerary</span>
                          </Link>

                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => handleDeleteItinerary(exp.id, exp.title)}
                            className="text-xs font-bold text-red-600 hover:text-white hover:bg-red-600 border border-red-200 hover:border-red-600 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors shadow-xs"
                            title="Delete this itinerary"
                          >
                            {isDeleting ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                            <span>Delete</span>
                          </button>
                        </div>

                      </div>

                    </div>
                  );
                })}
              </div>
            )}

          </div>
        )}

      </main>

      <Footer />
    </TravelPatternBackground>
  );
}
