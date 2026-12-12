import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useLanguage } from '../../context/LanguageContext.tsx';
import {
  getAllRestaurantsAdminApi,
  updateRestaurantStatusAdminApi,
  getAllDeliveryPartnersAdminApi,
  updateDeliveryPartnerStatusAdminApi,
  getAllVillagesAdminApi,
  createVillageAdminApi,
  updateVillageAdminApi,
  getAllServiceAreasAdminApi,
  createServiceAreaAdminApi,
  monitorOrdersAdminApi,
  updateOrderStatusAdminApi,
  getAllCustomersAdminApi,
  updateCustomerStatusAdminApi,
  getFinancialSummaryAdminApi,
  getAllReviewsAdminApi,
  getPlatformSettingsAdminApi,
  updatePlatformSettingAdminApi,
  getAnalyticsDeepDiveAdminApi,
  getAllComplaintsAdminApi,
  updateComplaintStatusAdminApi,
} from '../../api/services.ts';
import { BackButton } from '../../components/BackButton.tsx';
import {
  ShieldCheck,
  LayoutDashboard,
  Activity,
  ShoppingBag,
  Store,
  Bike,
  Users,
  IndianRupee,
  LifeBuoy,
  Star,
  MapPin,
  Settings,
  BarChart3,
  RefreshCw,
  Search,
  Plus,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  TrendingUp,
  Download,
  Eye,
  X,
  Lock,
  LogOut,
  Sparkles,
  Menu,
} from 'lucide-react';

type AdminTab =
  | 'COMMAND_CENTER'
  | 'LIVE_OPERATIONS'
  | 'ORDERS'
  | 'RESTAURANTS'
  | 'RIDERS'
  | 'CUSTOMERS'
  | 'FINANCIALS'
  | 'SUPPORT'
  | 'REVIEWS'
  | 'SERVICE_AREAS'
  | 'SETTINGS'
  | 'ANALYTICS';

export const AdminDashboardPage: React.FC = () => {
  const { user, isAuthenticated, logout, openLoginModal } = useAuth();
  const { isMarathi, isHindi } = useLanguage();

  const [activeTab, setActiveTab] = useState<AdminTab>('COMMAND_CENTER');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);

  // Core Data States
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [restaurants, setRestaurants] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [deliveryPartners, setDeliveryPartners] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [villages, setVillages] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [serviceAreas, setServiceAreas] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [orders, setOrders] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [customers, setCustomers] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [complaints, setComplaints] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [financials, setFinancials] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [reviews, setReviews] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [settings, setSettings] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [analytics, setAnalytics] = useState<any>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [globalSearch, setGlobalSearch] = useState<string>('');

  // Filters
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('ALL');
  const [restaurantFilter, setRestaurantFilter] = useState<string>('ALL');
  const [complaintFilter, setComplaintFilter] = useState<string>('ALL');

  // Modal States
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [selectedComplaint, setSelectedComplaint] = useState<any | null>(null);
  const [complaintStatus, setComplaintStatus] = useState<'RESOLVED' | 'IN_REVIEW' | 'REJECTED'>('RESOLVED');
  const [complaintResolution, setComplaintResolution] = useState<string>('');

  // Commission Edit Modal
  const [commissionModal, setCommissionModal] = useState<{ id: string; name: string; current: number } | null>(null);
  const [newCommissionVal, setNewCommissionVal] = useState<string>('10');

  // Add Village Modal State
  const [isAddingVillage, setIsAddingVillage] = useState<boolean>(false);
  const [villageName, setVillageName] = useState('');
  const [villageLocalName, setVillageLocalName] = useState('');
  const [villageTaluka, setVillageTaluka] = useState('Mulshi');
  const [villageDistrict, setVillageDistrict] = useState('Pune');
  const [villagePincode, setVillagePincode] = useState('412115');

  // Add Cluster Modal State
  const [isAddingArea, setIsAddingArea] = useState<boolean>(false);
  const [areaName, setAreaName] = useState('');
  const [areaDescription, setAreaDescription] = useState('');

  // Edit Setting State
  const [editingSetting, setEditingSetting] = useState<{ key: string; value: string; description?: string } | null>(null);

  // Fetch all admin data
  const fetchAllAdminData = async (manual = false) => {
    if (!isAuthenticated) return;
    if (manual) setRefreshing(true);

    try {
      const [
        restRes,
        riderRes,
        villRes,
        areaRes,
        ordRes,
        custRes,
        compRes,
        finRes,
        revRes,
        setRes,
        anaRes,
      ] = await Promise.all([
        getAllRestaurantsAdminApi(),
        getAllDeliveryPartnersAdminApi(),
        getAllVillagesAdminApi(),
        getAllServiceAreasAdminApi(),
        monitorOrdersAdminApi({ limit: 100 }),
        getAllCustomersAdminApi({ limit: 100 }),
        getAllComplaintsAdminApi(),
        getFinancialSummaryAdminApi(),
        getAllReviewsAdminApi(),
        getPlatformSettingsAdminApi(),
        getAnalyticsDeepDiveAdminApi(),
      ]);

      if (restRes.success) setRestaurants(restRes.data);
      if (riderRes.success) setDeliveryPartners(riderRes.data);
      if (villRes.success) setVillages(villRes.data);
      if (areaRes.success) setServiceAreas(areaRes.data);
      if (ordRes.success) setOrders(ordRes.data);
      if (custRes.success) setCustomers(custRes.data);
      if (compRes.success) setComplaints(compRes.data);
      if (finRes.success) setFinancials(finRes.data);
      if (revRes.success) setReviews(revRes.data);
      if (setRes.success) setSettings(setRes.data);
      if (anaRes.success) setAnalytics(anaRes.data);

      setError(null);
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setError((err as any).message || 'Failed to load command center data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAllAdminData();
  }, [isAuthenticated]);

  // Operations Handlers
  const handleToggleRestaurantApproval = async (restaurantId: string, currentApproved: boolean) => {
    try {
      await updateRestaurantStatusAdminApi(restaurantId, { isApproved: !currentApproved });
      await fetchAllAdminData();
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any).message || 'Failed to update restaurant status');
    }
  };

  const handleToggleRestaurantOpen = async (restaurantId: string, currentOpen: boolean) => {
    try {
      await updateRestaurantStatusAdminApi(restaurantId, { isOpen: !currentOpen });
      await fetchAllAdminData();
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any).message || 'Failed to toggle open status');
    }
  };

  const handleSaveCommission = async () => {
    if (!commissionModal) return;
    try {
      await updateRestaurantStatusAdminApi(commissionModal.id, {
        commissionPercentage: parseFloat(newCommissionVal) || 10,
      });
      setCommissionModal(null);
      await fetchAllAdminData();
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any).message || 'Failed to update commission rate');
    }
  };

  const handleToggleRiderApproval = async (partnerId: string, currentApproved: boolean) => {
    try {
      await updateDeliveryPartnerStatusAdminApi(partnerId, { isApproved: !currentApproved });
      await fetchAllAdminData();
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any).message || 'Failed to update partner verification status');
    }
  };

  const handleToggleCustomerActive = async (customerId: string, currentActive: boolean) => {
    try {
      await updateCustomerStatusAdminApi(customerId, { isActive: !currentActive });
      await fetchAllAdminData();
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any).message || 'Failed to update customer status');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    const confirmChange = window.confirm(`Are you sure you want to transition Order to status '${newStatus}'?`);
    if (!confirmChange) return;

    let reason = '';
    if (newStatus === 'CANCELLED' || newStatus === 'REJECTED') {
      reason = prompt('Enter administrative cancellation / intervention reason:', 'Cancelled by Platform Operations') || 'Cancelled by Admin';
    }

    try {
      await updateOrderStatusAdminApi(orderId, { status: newStatus, cancellationReason: reason || undefined });
      setSelectedOrder(null);
      await fetchAllAdminData();
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any).message || 'Failed to update order status');
    }
  };

  const handleCreateVillage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!villageName.trim()) return;
    try {
      await createVillageAdminApi({
        name: villageName.trim(),
        localName: villageLocalName.trim() || undefined,
        taluka: villageTaluka.trim(),
        district: villageDistrict.trim(),
        pincode: villagePincode.trim(),
      });
      setVillageName('');
      setVillageLocalName('');
      setIsAddingVillage(false);
      await fetchAllAdminData();
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any).message || 'Failed to register village');
    }
  };

  const handleToggleVillageActive = async (villageId: string, currentActive: boolean) => {
    try {
      await updateVillageAdminApi(villageId, { isActive: !currentActive });
      await fetchAllAdminData();
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any).message || 'Failed to update village status');
    }
  };

  const handleCreateCluster = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!areaName.trim()) return;
    try {
      await createServiceAreaAdminApi({
        name: areaName.trim(),
        description: areaDescription.trim() || undefined,
      });
      setAreaName('');
      setAreaDescription('');
      setIsAddingArea(false);
      await fetchAllAdminData();
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any).message || 'Failed to create cluster');
    }
  };

  const handleResolveComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComplaint) return;
    try {
      await updateComplaintStatusAdminApi(selectedComplaint.id, {
        status: complaintStatus,
        resolutionNotes: complaintResolution.trim() || undefined,
      });
      setSelectedComplaint(null);
      setComplaintResolution('');
      await fetchAllAdminData();
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any).message || 'Failed to resolve dispute');
    }
  };

  const handleSaveSetting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSetting) return;
    try {
      await updatePlatformSettingAdminApi(editingSetting);
      setEditingSetting(null);
      await fetchAllAdminData();
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any).message || 'Failed to update setting');
    }
  };

  // CSV Export utility
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const exportToCsv = (filename: string, rows: any[]) => {
    if (!rows || !rows.length) {
      alert('No records available to export.');
      return;
    }
    const headers = Object.keys(rows[0]);
    const csvContent = [
      headers.join(','),
      ...rows.map((row) =>
        headers
          .map((fieldName) => {
            const val = row[fieldName];
            const escaped = ('' + (val ?? '')).replace(/"/g, '""');
            return `"${escaped}"`;
          })
          .join(',')
      ),
    ].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesStatus = orderStatusFilter === 'ALL' || o.status === orderStatusFilter;
      const matchesSearch =
        !globalSearch ||
        o.orderNumber?.toLowerCase().includes(globalSearch.toLowerCase()) ||
        o.restaurant?.name?.toLowerCase().includes(globalSearch.toLowerCase()) ||
        o.customer?.customerProfile?.fullName?.toLowerCase().includes(globalSearch.toLowerCase()) ||
        o.customer?.phoneNumber?.includes(globalSearch);
      return matchesStatus && matchesSearch;
    });
  }, [orders, orderStatusFilter, globalSearch]);

  // Filtered Restaurants
  const filteredRestaurants = useMemo(() => {
    return restaurants.filter((r) => {
      const matchesFilter =
        restaurantFilter === 'ALL' ||
        (restaurantFilter === 'APPROVED' && r.isApproved) ||
        (restaurantFilter === 'PENDING' && !r.isApproved) ||
        (restaurantFilter === 'OPEN' && r.isOpen);
      const matchesSearch =
        !globalSearch ||
        r.name?.toLowerCase().includes(globalSearch.toLowerCase()) ||
        r.village?.name?.toLowerCase().includes(globalSearch.toLowerCase()) ||
        r.owner?.customerProfile?.fullName?.toLowerCase().includes(globalSearch.toLowerCase()) ||
        r.owner?.phoneNumber?.includes(globalSearch);
      return matchesFilter && matchesSearch;
    });
  }, [restaurants, restaurantFilter, globalSearch]);

  // Auth gate
  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl text-center space-y-5 max-w-md w-full">
          <div className="w-16 h-16 rounded-2xl bg-emerald-950 text-emerald-400 flex items-center justify-center mx-auto shadow-inner">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-extrabold text-slate-900 text-xl tracking-tight">GramSetu Operations Command</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Super Admin authorization required to access platform infrastructure, financial settlements, and operational controls.
            </p>
          </div>
          <button
            onClick={openLoginModal}
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-black text-sm py-3.5 px-6 rounded-2xl transition shadow-md shadow-emerald-700/20 active:scale-[0.98]"
          >
            Authenticate as Super Admin
          </button>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        <div className="text-center space-y-1">
          <p className="font-extrabold text-slate-900 text-base">Initializing Platform Telemetry...</p>
          <p className="text-xs text-slate-500">Retrieving live orders, village clusters, and financial aggregates</p>
        </div>
      </div>
    );
  }

  const financialsTotals = financials?.totals || {
    grossGMV: 0,
    totalCommissions: 0,
    totalRestaurantEarnings: 0,
    totalDeliveryFees: 0,
    codGMV: 0,
    upiGMV: 0,
  };

  const navItems = [
    { section: isMarathi ? 'आढावा' : isHindi ? 'अवलोकन' : 'OVERVIEW', items: [
      { id: 'COMMAND_CENTER' as AdminTab, label: isMarathi ? 'नियंत्रण कक्ष' : isHindi ? 'कमांड सेंटर' : 'Command Center', icon: LayoutDashboard, badge: null },
      { id: 'LIVE_OPERATIONS' as AdminTab, label: isMarathi ? 'लाईव्ह ऑपरेशन्स' : isHindi ? 'लाइव संचालन' : 'Live Operations', icon: Activity, badge: orders.filter((o) => ['PLACED', 'ACCEPTED', 'PREPARING', 'READY_FOR_PICKUP', 'PICKED_UP', 'OUT_FOR_DELIVERY'].includes(o.status)).length },
    ]},
    { section: isMarathi ? 'मार्केटप्लेस' : isHindi ? 'मार्केटप्लेस' : 'MARKETPLACE', items: [
      { id: 'ORDERS' as AdminTab, label: isMarathi ? 'सर्व ऑर्डर्स' : isHindi ? 'सभी ऑर्डर' : 'Orders Stream', icon: ShoppingBag, badge: orders.length },
      { id: 'RESTAURANTS' as AdminTab, label: isMarathi ? 'भोजनालये आणि किचन' : isHindi ? 'रेस्तरां और रसोई' : 'Kitchens & Restaurants', icon: Store, badge: restaurants.length },
      { id: 'RIDERS' as AdminTab, label: isMarathi ? 'डिलिव्हरी पार्टनर्स' : isHindi ? 'डिलीवरी फ्लीट' : 'Delivery Fleet', icon: Bike, badge: deliveryPartners.length },
      { id: 'CUSTOMERS' as AdminTab, label: isMarathi ? 'ग्राहक यादी' : isHindi ? 'ग्राहक सूची' : 'Customer Directory', icon: Users, badge: customers.length },
    ]},
    { section: isMarathi ? 'हिशोब व वित्त' : isHindi ? 'वित्त और रिपोर्ट' : 'BUSINESS & FINANCE', items: [
      { id: 'FINANCIALS' as AdminTab, label: isMarathi ? 'कमाई आणि पेआउट्स' : isHindi ? 'वित्तीय और भुगतान' : 'Financials & Payouts', icon: IndianRupee, badge: null },
      { id: 'ANALYTICS' as AdminTab, label: isMarathi ? 'अहवाल आणि विश्लेषण' : isHindi ? 'एनालिटिक्स और रिपोर्ट' : 'Analytics & Reports', icon: BarChart3, badge: null },
    ]},
    { section: isMarathi ? 'ग्राहक सेवा' : isHindi ? 'ग्राहक सहायता' : 'CUSTOMER EXPERIENCE', items: [
      { id: 'SUPPORT' as AdminTab, label: isMarathi ? 'तक्रारी आणि मदत' : isHindi ? 'शिकायतें और सहायता' : 'Support & Disputes', icon: LifeBuoy, badge: complaints.filter((c) => c.status === 'OPEN').length },
      { id: 'REVIEWS' as AdminTab, label: isMarathi ? 'अभिप्राय आणि रेटिंग' : isHindi ? 'समीक्षा और रेटिंग' : 'Reviews & Feedback', icon: Star, badge: reviews.length },
    ]},
    { section: isMarathi ? 'प्लॅटफॉर्म रचना' : isHindi ? 'कॉन्फ़िगरेशन' : 'CONFIGURATION', items: [
      { id: 'SERVICE_AREAS' as AdminTab, label: isMarathi ? 'गावे व सेवा क्षेत्र' : isHindi ? 'गांव और सेवा क्षेत्र' : 'Villages & Clusters', icon: MapPin, badge: villages.length },
      { id: 'SETTINGS' as AdminTab, label: isMarathi ? 'प्लॅटफॉर्म सेटिंग्ज' : isHindi ? 'प्लेटफ़ॉर्म सेटिंग्स' : 'Platform Settings', icon: Settings, badge: null },
    ]},
  ];

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Top Operations Header Bar */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
        <div className="w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 text-slate-400 hover:text-white rounded-xl bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black shadow-inner">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-black tracking-tight text-white">GramSetu Command</span>
                  <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">
                    Super Admin
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 hidden sm:block">Multi-Village Operations & Platform Infrastructure</p>
              </div>
            </div>
          </div>

          {/* Quick Search & Status Metrics */}
          <div className="flex items-center space-x-3">
            <div className="relative hidden md:block w-64 lg:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search orders, kitchens, riders..."
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-800/90 border border-slate-700 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500"
              />
              {globalSearch && (
                <button
                  onClick={() => setGlobalSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              onClick={() => fetchAllAdminData(true)}
              disabled={refreshing}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl transition flex items-center space-x-1.5 text-xs font-bold border border-slate-700 shadow-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-emerald-400' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            {/* Admin identity */}
            <div className="flex items-center space-x-2.5 pl-2 border-l border-slate-800">
              <div className="w-8 h-8 rounded-full bg-emerald-800/60 border border-emerald-600/40 text-emerald-300 flex items-center justify-center font-bold text-xs">
                A
              </div>
              <div className="hidden xl:block text-left">
                <p className="text-xs font-bold text-slate-200 leading-none">{user?.fullName || 'Super Admin'}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{user?.phoneNumber || '9999999999'}</p>
              </div>
              <button
                onClick={logout}
                title="Logout"
                className="p-1.5 text-slate-400 hover:text-red-400 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Full-Width Command Center Body */}
      <div className="flex-1 w-full flex">
        {/* Desktop Fixed Left Navigation Panel */}
        <aside
          className={`${
            sidebarOpen ? 'block' : 'hidden'
          } lg:block w-64 xl:w-72 bg-white border-r border-slate-200 flex-shrink-0 flex flex-col justify-between p-4 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto shadow-xs z-20`}
        >
          <div className="space-y-6">
            {navItems.map((group, gIdx) => (
              <div key={gIdx} className="space-y-1.5">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider px-3 block">
                  {group.section}
                </span>
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveTab(item.id as AdminTab);
                          setSidebarOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-extrabold transition text-left ${
                          isActive
                            ? 'bg-emerald-700 text-white shadow-sm shadow-emerald-700/20'
                            : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5">
                          <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                          <span>{item.label}</span>
                        </div>
                        {item.badge !== null && item.badge !== undefined && (
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isActive
                                ? 'bg-emerald-800 text-emerald-100'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-400 text-center">
            GramSetu Enterprise v2.4 • Rural Cloud
          </div>
        </aside>

        {/* Main Operational Viewport */}
        <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6 overflow-x-hidden">
          {/* Top Back Navigation for Subpages/Tabs */}
          {activeTab !== 'COMMAND_CENTER' && (
            <div className="flex items-center space-x-2">
              <BackButton
                onClick={() => setActiveTab('COMMAND_CENTER')}
                label={isMarathi ? 'कमांड सेंटर' : 'Command Center'}
              />
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 text-xs text-red-700 font-bold rounded-2xl flex items-center justify-between shadow-xs">
              <div className="flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-red-600" />
                <span>{error}</span>
              </div>
              <button onClick={() => setError(null)} className="text-red-500 hover:text-red-800 font-bold">
                Dismiss
              </button>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 1: COMMAND CENTER (OVERVIEW) */}
          {/* ========================================================================= */}
          {activeTab === 'COMMAND_CENTER' && (
            <div className="space-y-6">
              {/* Hero Banner */}
              <section className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 text-white rounded-3xl p-6 sm:p-8 border border-emerald-900/40 shadow-xl relative overflow-hidden">
                <div className="relative z-10 space-y-4 max-w-3xl">
                  <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-800/40 border border-emerald-600/30 text-emerald-300 text-xs font-bold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Real-Time Rural Commerce Mesh</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                    Your platform. One command center.
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Monitor live food orders, verify village kitchen partners, govern delivery runs across rural clusters, and inspect reconciled financial settlements.
                  </p>

                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <button
                      onClick={() => setActiveTab('LIVE_OPERATIONS')}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl transition flex items-center space-x-1.5 shadow-md shadow-emerald-600/30"
                    >
                      <Activity className="w-3.5 h-3.5" />
                      <span>Monitor Live Operations</span>
                    </button>
                    <button
                      onClick={() => setActiveTab('FINANCIALS')}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-black text-xs rounded-xl transition flex items-center space-x-1.5 border border-slate-700"
                    >
                      <IndianRupee className="w-3.5 h-3.5" />
                      <span>Financial Settlements</span>
                    </button>
                    <button
                      onClick={() => exportToCsv('gramsetu_orders_export', orders)}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-black text-xs rounded-xl transition flex items-center space-x-1.5 border border-slate-700"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export Orders (CSV)</span>
                    </button>
                  </div>
                </div>
              </section>

              {/* Core 8 KPI Cards Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">Gross GMV</span>
                    <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-xs">
                      ₹
                    </div>
                  </div>
                  <span className="text-xl sm:text-2xl font-black text-slate-900 block">
                    ₹{financialsTotals.grossGMV.toLocaleString()}
                  </span>
                  <div className="text-[11px] text-emerald-700 font-bold flex items-center space-x-1">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Completed Order Value</span>
                  </div>
                </div>

                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">Platform Commission</span>
                    <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-xs">
                      <IndianRupee className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <span className="text-xl sm:text-2xl font-black text-emerald-700 block">
                    ₹{financialsTotals.totalCommissions.toLocaleString()}
                  </span>
                  <p className="text-[11px] text-slate-500 font-medium">Reconciled Platform Net</p>
                </div>

                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">Total Orders</span>
                    <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-xs">
                      <ShoppingBag className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <span className="text-xl sm:text-2xl font-black text-slate-900 block">{orders.length}</span>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {orders.filter((o) => o.status === 'DELIVERED').length} delivered successfully
                  </p>
                </div>

                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">Active Operations</span>
                    <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center font-bold text-xs">
                      <Activity className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <span className="text-xl sm:text-2xl font-black text-amber-600 block">
                    {orders.filter((o) => ['PLACED', 'ACCEPTED', 'PREPARING', 'READY_FOR_PICKUP', 'PICKED_UP', 'OUT_FOR_DELIVERY'].includes(o.status)).length}
                  </span>
                  <p className="text-[11px] text-amber-700 font-bold">In-flight active deliveries</p>
                </div>

                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">Registered Kitchens</span>
                    <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center font-bold text-xs">
                      <Store className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <span className="text-xl sm:text-2xl font-black text-slate-900 block">{restaurants.length}</span>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {restaurants.filter((r) => r.isApproved).length} verified & approved
                  </p>
                </div>

                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">Rider Fleet</span>
                    <div className="w-7 h-7 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center font-bold text-xs">
                      <Bike className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <span className="text-xl sm:text-2xl font-black text-slate-900 block">{deliveryPartners.length}</span>
                  <p className="text-[11px] text-teal-700 font-bold">
                    {deliveryPartners.filter((d) => d.isOnline).length} riders online now
                  </p>
                </div>

                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">Total Customers</span>
                    <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-xs">
                      <Users className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <span className="text-xl sm:text-2xl font-black text-slate-900 block">{customers.length}</span>
                  <p className="text-[11px] text-slate-500 font-medium">Across {villages.length} rural villages</p>
                </div>

                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">Disputes & Support</span>
                    <div className="w-7 h-7 rounded-lg bg-red-50 text-red-700 flex items-center justify-center font-bold text-xs">
                      <LifeBuoy className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <span className="text-xl sm:text-2xl font-black text-red-600 block">
                    {complaints.filter((c) => c.status === 'OPEN').length}
                  </span>
                  <p className="text-[11px] text-slate-500 font-medium">{complaints.length} total recorded tickets</p>
                </div>
              </div>

              {/* Two Column Layout: Active Order Stream & Network Health */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Order Activity Feed */}
                <div className="lg:col-span-2 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm sm:text-base font-black text-slate-900">Recent Platform Operations</h3>
                      <p className="text-xs text-slate-500">Live order flow across villages & kitchens</p>
                    </div>
                    <button
                      onClick={() => setActiveTab('ORDERS')}
                      className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center space-x-1"
                    >
                      <span>View All</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    {orders.slice(0, 5).map((ord) => (
                      <div
                        key={ord.id}
                        className="p-3.5 bg-slate-50/80 hover:bg-slate-100/80 rounded-2xl border border-slate-200/60 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-black text-slate-900">#{ord.orderNumber}</span>
                            <span
                              className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${
                                ord.status === 'DELIVERED'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : ord.status === 'CANCELLED' || ord.status === 'REJECTED'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {ord.status.replace(/_/g, ' ')}
                            </span>
                            <span className="text-slate-400 text-[11px]">
                              {new Date(ord.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-slate-600">
                            <strong>{ord.customer?.customerProfile?.fullName || 'Customer'}</strong> ({ord.customer?.phoneNumber}) ➔ Village: <strong>{ord.deliveryAddress?.village?.name || 'Village'}</strong>
                          </p>
                          <p className="text-slate-500 text-[11px]">
                            Kitchen: <strong>{ord.restaurant?.name}</strong> • {ord.orderItems?.length || 1} items • {ord.paymentMethod}
                          </p>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end sm:text-right space-x-4">
                          <div>
                            <span className="text-[10px] uppercase font-bold text-slate-400 block">Total GMV</span>
                            <span className="text-sm font-black text-slate-900">₹{Number(ord.totalAmount)}</span>
                          </div>
                          <button
                            onClick={() => setSelectedOrder(ord)}
                            className="p-2 bg-white hover:bg-slate-200 text-slate-700 rounded-xl border border-slate-200 transition shadow-xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Village Mesh Clusters Widget */}
                <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm sm:text-base font-black text-slate-900">Rural Service Clusters</h3>
                      <p className="text-xs text-slate-500">{serviceAreas.length} active delivery zones</p>
                    </div>
                    <button
                      onClick={() => setActiveTab('SERVICE_AREAS')}
                      className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center space-x-1"
                    >
                      <span>Manage</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    {serviceAreas.slice(0, 4).map((area) => (
                      <div key={area.id} className="p-3 bg-emerald-50/50 rounded-2xl border border-emerald-100 text-xs space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-emerald-950">{area.name}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            {area.villages?.length || 0} Villages
                          </span>
                        </div>
                        <p className="text-slate-600 text-[11px] line-clamp-1">{area.description || 'Active cluster coverage'}</p>
                      </div>
                    ))}
                  </div>

                  {/* Financial Quick Split */}
                  <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                    <span className="text-[11px] font-black text-slate-400 uppercase">Payment Channel Breakdown</span>
                    <div className="flex justify-between items-center text-slate-700">
                      <span>Cash on Delivery (COD)</span>
                      <strong className="text-slate-900">₹{financialsTotals.codGMV.toLocaleString()}</strong>
                    </div>
                    <div className="flex justify-between items-center text-slate-700">
                      <span>UPI Online Gateway</span>
                      <strong className="text-emerald-700">₹{financialsTotals.upiGMV.toLocaleString()}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 2: LIVE OPERATIONS */}
          {/* ========================================================================= */}
          {activeTab === 'LIVE_OPERATIONS' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black text-slate-900">Live Order Operations Center</h2>
                  <p className="text-xs text-slate-500">Live monitoring of orders moving through kitchen prep and delivery runs</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-slate-500">Auto-Refreshes on demand</span>
                </div>
              </div>

              {/* Status Filter Chips */}
              <div className="flex items-center space-x-2 overflow-x-auto pb-2 text-xs">
                {[
                  { id: 'ALL', label: 'All Orders' },
                  { id: 'PLACED', label: 'Placed (New)' },
                  { id: 'ACCEPTED', label: 'Accepted' },
                  { id: 'PREPARING', label: 'In Kitchen Prep' },
                  { id: 'READY_FOR_PICKUP', label: 'Ready for Pickup' },
                  { id: 'OUT_FOR_DELIVERY', label: 'Out on Delivery' },
                  { id: 'DELIVERED', label: 'Delivered' },
                  { id: 'CANCELLED', label: 'Cancelled' },
                ].map((st) => (
                  <button
                    key={st.id}
                    onClick={() => setOrderStatusFilter(st.id)}
                    className={`px-3.5 py-1.5 font-bold rounded-xl whitespace-nowrap transition ${
                      orderStatusFilter === st.id
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {/* Orders Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredOrders.length === 0 ? (
                  <div className="col-span-full bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
                    <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                    <p className="text-sm font-bold text-slate-800">No orders match this operational filter</p>
                    <p className="text-xs text-slate-400">All live deliveries in this category are clear.</p>
                  </div>
                ) : (
                  filteredOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3 flex flex-col justify-between"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="font-black text-slate-900 text-sm">#{ord.orderNumber}</span>
                          <span
                            className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase ${
                              ord.status === 'DELIVERED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ord.status === 'CANCELLED' || ord.status === 'REJECTED'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-amber-100 text-amber-800 animate-pulse'
                            }`}
                          >
                            {ord.status.replace(/_/g, ' ')}
                          </span>
                        </div>

                        <div className="p-3 bg-slate-50 rounded-2xl space-y-1.5 text-xs text-slate-700">
                          <div className="flex items-center justify-between">
                            <span className="text-slate-400">Kitchen:</span>
                            <strong className="text-slate-900">{ord.restaurant?.name}</strong>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-400">Customer:</span>
                            <span>{ord.customer?.customerProfile?.fullName || 'Customer'} ({ord.customer?.phoneNumber})</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-400">Destination:</span>
                            <span className="font-bold text-emerald-800">{ord.deliveryAddress?.village?.name || 'Village'}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-400">Rider:</span>
                            <span>{ord.delivery?.deliveryPartner?.user?.phoneNumber || 'Unassigned / Waiting'}</span>
                          </div>
                        </div>

                        {ord.orderItems && ord.orderItems.length > 0 && (
                          <div className="text-xs text-slate-500 space-y-0.5">
                            {ord.orderItems.map((item: any, i: number) => (
                              <div key={i} className="flex justify-between">
                                <span>{item.quantity}x {item.itemName}</span>
                                <span className="font-semibold text-slate-800">₹{Number(item.subtotal)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-slate-400 block font-bold">Total Bill</span>
                          <span className="text-base font-black text-slate-900">₹{Number(ord.totalAmount)}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => setSelectedOrder(ord)}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition"
                          >
                            Inspect
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 3: ORDERS MANAGEMENT */}
          {/* ========================================================================= */}
          {activeTab === 'ORDERS' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black text-slate-900">Order Management & Intervention</h2>
                  <p className="text-xs text-slate-500">Comprehensive database log of all customer orders</p>
                </div>
                <button
                  onClick={() => exportToCsv('gramsetu_orders', orders)}
                  className="px-3.5 py-2 bg-slate-900 hover:bg-black text-white font-bold text-xs rounded-xl transition flex items-center space-x-1.5 self-start sm:self-auto"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>

              {/* Table of Orders */}
              <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-50 text-[11px] uppercase font-black text-slate-400 border-b border-slate-200">
                      <tr>
                        <th className="p-4">Order #</th>
                        <th className="p-4">Customer</th>
                        <th className="p-4">Kitchen</th>
                        <th className="p-4">Village</th>
                        <th className="p-4">Amount</th>
                        <th className="p-4">Payment</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredOrders.map((ord) => (
                        <tr key={ord.id} className="hover:bg-slate-50/80 transition">
                          <td className="p-4 font-black text-slate-900">#{ord.orderNumber}</td>
                          <td className="p-4">
                            <p className="font-bold text-slate-800">{ord.customer?.customerProfile?.fullName || 'Customer'}</p>
                            <p className="text-[11px] text-slate-400">{ord.customer?.phoneNumber}</p>
                          </td>
                          <td className="p-4 font-semibold text-slate-800">{ord.restaurant?.name}</td>
                          <td className="p-4">{ord.deliveryAddress?.village?.name || 'Village'}</td>
                          <td className="p-4 font-black text-slate-900">₹{Number(ord.totalAmount)}</td>
                          <td className="p-4">
                            <span className="font-bold text-slate-700 block">{ord.paymentMethod}</span>
                            <span className={`text-[10px] font-black ${ord.paymentStatus === 'COMPLETED' ? 'text-emerald-700' : 'text-amber-700'}`}>
                              {ord.paymentStatus}
                            </span>
                          </td>
                          <td className="p-4">
                            <span
                              className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase ${
                                ord.status === 'DELIVERED'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : ord.status === 'CANCELLED' || ord.status === 'REJECTED'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {ord.status.replace(/_/g, ' ')}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => setSelectedOrder(ord)}
                              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition"
                            >
                              Details
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 4: RESTAURANTS & KITCHENS */}
          {/* ========================================================================= */}
          {activeTab === 'RESTAURANTS' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black text-slate-900">Kitchen & Restaurant Management</h2>
                  <p className="text-xs text-slate-500">Verify local rural kitchens, edit commission rates, and govern operations</p>
                </div>
                <div className="flex items-center space-x-2">
                  <select
                    value={restaurantFilter}
                    onChange={(e) => setRestaurantFilter(e.target.value)}
                    className="p-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700"
                  >
                    <option value="ALL">All Kitchens</option>
                    <option value="APPROVED">Approved Only</option>
                    <option value="PENDING">Pending Approval</option>
                    <option value="OPEN">Open Now</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredRestaurants.map((r) => (
                  <div
                    key={r.id}
                    className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-black text-base text-slate-900">{r.name}</h3>
                          <p className="text-xs text-slate-500">
                            Owner: <strong>{r.owner?.customerProfile?.fullName || 'Suresh Patil'}</strong> ({r.owner?.phoneNumber})
                          </p>
                        </div>
                        <div className="flex flex-col items-end space-y-1">
                          <span
                            className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                              r.isApproved ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {r.isApproved ? 'APPROVED' : 'PENDING'}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              r.isOpen ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {r.isOpen ? 'OPEN' : 'CLOSED'}
                          </span>
                        </div>
                      </div>

                      <div className="p-3 bg-slate-50 rounded-2xl text-xs space-y-1 text-slate-600">
                        <p>Village: <strong>{r.village?.name}</strong> • Landmark: {r.landmarkAddress || 'Main Road'}</p>
                        <p>Commission: <strong>{r.commissionPercentage}%</strong> • Orders Handled: {r._count?.orders || 0}</p>
                        <p>Menu Items: <strong>{r._count?.menuItems || 0}</strong> • Rating: {Number(r.rating || 4.5).toFixed(1)} ★</p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-1.5">
                      <button
                        onClick={() => {
                          setCommissionModal({ id: r.id, name: r.name, current: Number(r.commissionPercentage) });
                          setNewCommissionVal(String(r.commissionPercentage));
                        }}
                        className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition text-center"
                      >
                        Comm ({r.commissionPercentage}%)
                      </button>
                      <button
                        onClick={() => handleToggleRestaurantOpen(r.id, r.isOpen)}
                        className={`flex-1 py-2 font-bold text-xs rounded-xl transition text-center ${
                          r.isOpen
                            ? 'bg-blue-50 text-blue-800 hover:bg-blue-100'
                            : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                        }`}
                      >
                        {r.isOpen ? 'Set Closed' : 'Set Open'}
                      </button>
                      <button
                        onClick={() => handleToggleRestaurantApproval(r.id, r.isApproved)}
                        className={`flex-1 py-2 font-black text-xs rounded-xl transition text-center ${
                          r.isApproved
                            ? 'bg-red-50 text-red-700 hover:bg-red-100'
                            : 'bg-emerald-700 text-white hover:bg-emerald-800'
                        }`}
                      >
                        {r.isApproved ? 'Suspend' : 'Approve'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 5: RIDERS (DELIVERY PARTNERS) */}
          {/* ========================================================================= */}
          {activeTab === 'RIDERS' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black text-slate-900">Delivery Partner Fleet</h2>
                  <p className="text-xs text-slate-500">Manage KYC verification, vehicle assignments, and real-time online availability</p>
                </div>
                <button
                  onClick={() => exportToCsv('gramsetu_riders', deliveryPartners)}
                  className="px-3.5 py-2 bg-slate-900 hover:bg-black text-white font-bold text-xs rounded-xl transition flex items-center space-x-1.5 self-start sm:self-auto"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Fleet CSV</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {deliveryPartners.map((d) => (
                  <div
                    key={d.id}
                    className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-black text-base text-slate-900">
                            {d.user?.customerProfile?.fullName || 'Delivery Partner'}
                          </h3>
                          <p className="text-xs text-slate-500">Phone: <strong>{d.user?.phoneNumber}</strong></p>
                        </div>
                        <div className="flex flex-col items-end space-y-1">
                          <span
                            className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                              d.isApproved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {d.isApproved ? 'KYC VERIFIED' : 'PENDING KYC'}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              d.isOnline ? 'bg-emerald-100 text-emerald-800 animate-pulse' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {d.isOnline ? 'ONLINE' : 'OFFLINE'}
                          </span>
                        </div>
                      </div>

                      <div className="p-3 bg-slate-50 rounded-2xl text-xs space-y-1 text-slate-600">
                        <p>Vehicle: <strong>{d.vehicleType || 'MOTORCYCLE'}</strong> ({d.vehicleNumber || 'MH-12'})</p>
                        <p>Assigned Cluster: <strong>{d.serviceArea?.name || 'Mulshi Valley Cluster'}</strong></p>
                        <p>Completed Trips: <strong>{d.totalDeliveries || d._count?.deliveries || 0}</strong> • Rating: {Number(d.rating || 4.9).toFixed(1)} ★</p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100">
                      <button
                        onClick={() => handleToggleRiderApproval(d.id, d.isApproved)}
                        className={`w-full py-2 font-black text-xs rounded-xl transition ${
                          d.isApproved
                            ? 'bg-red-50 text-red-700 hover:bg-red-100'
                            : 'bg-emerald-700 text-white hover:bg-emerald-800'
                        }`}
                      >
                        {d.isApproved ? 'Revoke KYC Approval' : 'Approve KYC & Onboard'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 6: CUSTOMER DIRECTORY */}
          {/* ========================================================================= */}
          {activeTab === 'CUSTOMERS' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black text-slate-900">Customer Directory</h2>
                  <p className="text-xs text-slate-500">Registered rural customers, order volume, and wallet balances</p>
                </div>
                <button
                  onClick={() => exportToCsv('gramsetu_customers', customers)}
                  className="px-3.5 py-2 bg-slate-900 hover:bg-black text-white font-bold text-xs rounded-xl transition flex items-center space-x-1.5 self-start sm:self-auto"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Customers</span>
                </button>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-50 text-[11px] uppercase font-black text-slate-400 border-b border-slate-200">
                      <tr>
                        <th className="p-4">Customer Name</th>
                        <th className="p-4">Phone Number</th>
                        <th className="p-4">Primary Village</th>
                        <th className="p-4">Total Orders</th>
                        <th className="p-4">Total Spent</th>
                        <th className="p-4">Wallet Balance</th>
                        <th className="p-4">Account Status</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {customers.map((c) => (
                        <tr key={c.id} className="hover:bg-slate-50/80 transition">
                          <td className="p-4 font-black text-slate-900">{c.fullName}</td>
                          <td className="p-4 font-semibold text-slate-600">{c.phoneNumber}</td>
                          <td className="p-4">{c.primaryVillage}</td>
                          <td className="p-4 font-bold text-slate-800">{c.totalOrdersCount || 0}</td>
                          <td className="p-4 font-black text-emerald-800">₹{c.totalSpent || 0}</td>
                          <td className="p-4 font-semibold text-slate-700">₹{c.walletBalance || 0}</td>
                          <td className="p-4">
                            <span
                              className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                                c.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {c.isActive ? 'ACTIVE' : 'SUSPENDED'}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => handleToggleCustomerActive(c.id, c.isActive)}
                              className={`px-3 py-1.5 font-bold rounded-xl transition ${
                                c.isActive ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'bg-emerald-700 text-white'
                              }`}
                            >
                              {c.isActive ? 'Suspend' : 'Reactivate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 7: FINANCIALS & PAYOUTS */}
          {/* ========================================================================= */}
          {activeTab === 'FINANCIALS' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black text-slate-900">Financial Reconciliation & Settlements</h2>
                  <p className="text-xs text-slate-500">Gross order value, platform commissions, kitchen payouts, and delivery fee splits</p>
                </div>
                <button
                  onClick={() => exportToCsv('gramsetu_payments', financials?.payments || [])}
                  className="px-3.5 py-2 bg-slate-900 hover:bg-black text-white font-bold text-xs rounded-xl transition flex items-center space-x-1.5 self-start sm:self-auto"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Financial Logs</span>
                </button>
              </div>

              {/* Financial 4 Core Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-1">
                  <span className="text-[11px] font-black text-slate-400 uppercase">Gross Platform GMV</span>
                  <span className="text-2xl font-black text-slate-900 block">₹{financialsTotals.grossGMV.toLocaleString()}</span>
                  <p className="text-[11px] text-slate-500">Across all completed orders</p>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-1">
                  <span className="text-[11px] font-black text-slate-400 uppercase">Platform Commission Net</span>
                  <span className="text-2xl font-black text-emerald-700 block">₹{financialsTotals.totalCommissions.toLocaleString()}</span>
                  <p className="text-[11px] text-emerald-700 font-bold">10% Default rural food fee</p>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-1">
                  <span className="text-[11px] font-black text-slate-400 uppercase">Kitchen Food Earnings</span>
                  <span className="text-2xl font-black text-purple-700 block">₹{financialsTotals.totalRestaurantEarnings.toLocaleString()}</span>
                  <p className="text-[11px] text-slate-500">Payable to restaurant owners</p>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-1">
                  <span className="text-[11px] font-black text-slate-400 uppercase">Rider Delivery Earnings</span>
                  <span className="text-2xl font-black text-teal-700 block">₹{financialsTotals.totalDeliveryFees.toLocaleString()}</span>
                  <p className="text-[11px] text-slate-500">Payable to delivery fleet</p>
                </div>
              </div>

              {/* Payments Transaction Stream */}
              <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden space-y-3 p-5">
                <h3 className="font-black text-base text-slate-900">Recent Payment Ledger Entries</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-50 text-[11px] uppercase font-black text-slate-400 border-b border-slate-200">
                      <tr>
                        <th className="p-3">Payment ID</th>
                        <th className="p-3">Order Number</th>
                        <th className="p-3">Customer</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Method</th>
                        <th className="p-3">Collector</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {financials?.payments && financials.payments.length > 0 ? (
                        financials.payments.map((p: any) => (
                          <tr key={p.id} className="hover:bg-slate-50/80 transition">
                            <td className="p-3 font-mono text-[11px] text-slate-500">#{p.id.slice(0, 8)}</td>
                            <td className="p-3 font-bold text-slate-900">#{p.order?.orderNumber}</td>
                            <td className="p-3">{p.order?.customer?.customerProfile?.fullName || 'Customer'}</td>
                            <td className="p-3 font-black text-slate-900">₹{Number(p.amount)}</td>
                            <td className="p-3 font-bold text-slate-700">{p.method}</td>
                            <td className="p-3 text-slate-500">{p.collectedBy || 'DELIVERY_PARTNER'}</td>
                            <td className="p-3">
                              <span
                                className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                                  p.status === 'COMPLETED'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {p.status}
                              </span>
                            </td>
                            <td className="p-3 text-slate-400">{new Date(p.createdAt).toLocaleDateString()}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={8} className="p-6 text-center text-slate-400">
                            No ledger transactions recorded yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 8: SUPPORT & DISPUTES */}
          {/* ========================================================================= */}
          {activeTab === 'SUPPORT' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black text-slate-900">Support Inquiries & Customer Disputes</h2>
                  <p className="text-xs text-slate-500">Handle customer complaints, delivery exceptions, and resolution notes</p>
                </div>
                <div className="flex items-center space-x-2">
                  <select
                    value={complaintFilter}
                    onChange={(e) => setComplaintFilter(e.target.value)}
                    className="p-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700"
                  >
                    <option value="ALL">All Cases</option>
                    <option value="OPEN">Open Only</option>
                    <option value="IN_REVIEW">In Review</option>
                    <option value="RESOLVED">Resolved Only</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                {complaints
                  .filter((c) => complaintFilter === 'ALL' || c.status === complaintFilter)
                  .map((c) => (
                    <div
                      key={c.id}
                      className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3 text-xs"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-black text-sm text-slate-900">Ticket #{c.id.slice(0, 8)}</span>
                            <span
                              className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                                c.status === 'RESOLVED'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : c.status === 'IN_REVIEW'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {c.status}
                            </span>
                            <span className="text-[10px] uppercase font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                              {c.category || 'FOOD_QUALITY'}
                            </span>
                          </div>
                          <p className="text-slate-500 text-[11px] mt-1">
                            Submitted by <strong>{c.user?.customerProfile?.fullName || 'Customer'}</strong> ({c.user?.phoneNumber}) • {new Date(c.createdAt).toLocaleString()}
                          </p>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedComplaint(c);
                            setComplaintStatus(c.status === 'OPEN' ? 'RESOLVED' : c.status);
                            setComplaintResolution(c.resolutionNotes || '');
                          }}
                          className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs transition"
                        >
                          Resolve Dispute
                        </button>
                      </div>

                      <div className="p-3.5 bg-slate-50 rounded-2xl space-y-1.5 border border-slate-100">
                        <p className="font-bold text-slate-900">Description:</p>
                        <p className="text-slate-600 leading-relaxed">{c.description}</p>
                        {c.resolutionNotes && (
                          <div className="pt-2 mt-2 border-t border-slate-200 text-emerald-900">
                            <strong>Admin Resolution:</strong> {c.resolutionNotes}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 9: REVIEWS & FEEDBACK */}
          {/* ========================================================================= */}
          {activeTab === 'REVIEWS' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-black text-slate-900">Customer & Delivery Ratings</h2>
                  <p className="text-xs text-slate-500">Real feedback on village kitchens and delivery partner courtesy</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reviews.map((rev) => (
                  <div key={rev.id} className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">
                        {rev.customer?.customerProfile?.fullName || 'Customer'} ({rev.customer?.phoneNumber})
                      </span>
                      <div className="flex items-center space-x-1 text-amber-500 font-black">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span>{rev.restaurantRating} / 5</span>
                      </div>
                    </div>

                    <p className="text-slate-500 text-[11px]">
                      Kitchen: <strong>{rev.restaurant?.name}</strong> • Order #{rev.order?.orderNumber}
                    </p>

                    <p className="text-slate-700 bg-slate-50 p-3 rounded-2xl italic">
                      "{rev.comment || 'Great authentic rural Maharashtrian taste & timely delivery!'}"
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 10: SERVICE AREAS & VILLAGES */}
          {/* ========================================================================= */}
          {activeTab === 'SERVICE_AREAS' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black text-slate-900">Rural Service Areas & Villages</h2>
                  <p className="text-xs text-slate-500">Configure village clusters, delivery zones, and geography metadata</p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setIsAddingVillage(true)}
                    className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl transition flex items-center space-x-1 shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Village</span>
                  </button>
                  <button
                    onClick={() => setIsAddingArea(true)}
                    className="px-3.5 py-2 bg-slate-900 hover:bg-black text-white font-bold text-xs rounded-xl transition flex items-center space-x-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Cluster</span>
                  </button>
                </div>
              </div>

              {/* Add Village Form */}
              {isAddingVillage && (
                <form onSubmit={handleCreateVillage} className="bg-emerald-50/70 p-5 rounded-3xl border border-emerald-200 space-y-3">
                  <h4 className="text-xs font-black text-emerald-950 uppercase tracking-wider">Register New Rural Service Village</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    <input
                      type="text"
                      placeholder="Village Name (e.g. Kasar Amboli)"
                      value={villageName}
                      onChange={(e) => setVillageName(e.target.value)}
                      className="p-2.5 bg-white border border-slate-200 rounded-xl"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Local Marathi Name (e.g. कासार आंबोली)"
                      value={villageLocalName}
                      onChange={(e) => setVillageLocalName(e.target.value)}
                      className="p-2.5 bg-white border border-slate-200 rounded-xl"
                    />
                    <input
                      type="text"
                      placeholder="Taluka (e.g. Mulshi)"
                      value={villageTaluka}
                      onChange={(e) => setVillageTaluka(e.target.value)}
                      className="p-2.5 bg-white border border-slate-200 rounded-xl"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <input
                      type="text"
                      placeholder="District (e.g. Pune)"
                      value={villageDistrict}
                      onChange={(e) => setVillageDistrict(e.target.value)}
                      className="p-2.5 bg-white border border-slate-200 rounded-xl"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Pincode (e.g. 412115)"
                      value={villagePincode}
                      onChange={(e) => setVillagePincode(e.target.value)}
                      className="p-2.5 bg-white border border-slate-200 rounded-xl"
                      required
                    />
                  </div>
                  <div className="flex justify-end space-x-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingVillage(false)}
                      className="px-4 py-2 text-xs font-bold text-slate-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-emerald-700 text-white font-black rounded-xl text-xs shadow-xs"
                    >
                      Save Village
                    </button>
                  </div>
                </form>
              )}

              {/* Add Cluster Form */}
              {isAddingArea && (
                <form onSubmit={handleCreateCluster} className="bg-slate-100 p-5 rounded-3xl border border-slate-300 space-y-3">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Create Cluster Service Zone</h4>
                  <div className="grid grid-cols-1 gap-2.5 text-xs">
                    <input
                      type="text"
                      placeholder="Cluster Name (e.g. Paud-Khadakwasla Corridor)"
                      value={areaName}
                      onChange={(e) => setAreaName(e.target.value)}
                      className="p-2.5 bg-white border border-slate-200 rounded-xl"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Description of coverage belt..."
                      value={areaDescription}
                      onChange={(e) => setAreaDescription(e.target.value)}
                      className="p-2.5 bg-white border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div className="flex justify-end space-x-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingArea(false)}
                      className="px-4 py-2 text-xs font-bold text-slate-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-slate-900 text-white font-black rounded-xl text-xs"
                    >
                      Create Zone
                    </button>
                  </div>
                </form>
              )}

              {/* Clusters and Villages Grids */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {villages.map((v) => (
                  <div key={v.id} className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-slate-900 text-sm">{v.name}</span>
                      <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-full">
                        {v.pincode}
                      </span>
                    </div>
                    {v.localName && <p className="text-slate-500 font-semibold">{v.localName}</p>}
                    <p className="text-slate-600">
                      Taluka: <strong>{v.taluka}</strong> • District: <strong>{v.district}</strong>
                    </p>
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] text-emerald-800 font-bold">
                        {v._count?.restaurants || 0} Kitchens
                      </span>
                      <button
                        onClick={() => handleToggleVillageActive(v.id, v.isActive)}
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                          v.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {v.isActive ? 'ACTIVE' : 'DISABLED'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 11: PLATFORM SETTINGS */}
          {/* ========================================================================= */}
          {activeTab === 'SETTINGS' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-black text-slate-900">Platform Operational Configurations</h2>
                <p className="text-xs text-slate-500">Live platform fee rules, commission rates, and operational thresholds</p>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden divide-y divide-slate-100 text-xs">
                {settings.map((s) => (
                  <div key={s.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <span className="font-mono font-bold text-slate-900">{s.key}</span>
                      <p className="text-slate-500 text-[11px]">{s.description || 'System operational parameter'}</p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="px-3 py-1.5 bg-slate-100 rounded-xl font-black text-slate-900 text-sm">
                        {s.value}
                      </span>
                      <button
                        onClick={() => setEditingSetting({ key: s.key, value: s.value, description: s.description })}
                        className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl transition"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 12: ANALYTICS & DEEP DIVE */}
          {/* ========================================================================= */}
          {activeTab === 'ANALYTICS' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-black text-slate-900">Platform Analytics & Intelligence</h2>
                  <p className="text-xs text-slate-500">Aggregated order distribution, village demand, and kitchen performance</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Village Demand Widget */}
                <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
                  <h3 className="font-black text-sm text-slate-900 uppercase">Orders by Village Destination</h3>
                  <div className="space-y-2 text-xs">
                    {analytics?.villageOrders && Object.entries(analytics.villageOrders).map(([v, count]: any) => (
                      <div key={v} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl">
                        <span className="font-bold text-slate-800">{v}</span>
                        <span className="font-black text-emerald-800">{count} orders</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Top Kitchens Ranking */}
                <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
                  <h3 className="font-black text-sm text-slate-900 uppercase">Top Performing Kitchens</h3>
                  <div className="space-y-2 text-xs">
                    {analytics?.topRestaurants && analytics.topRestaurants.map((k: any, i: number) => (
                      <div key={i} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl">
                        <div>
                          <span className="font-bold text-slate-900">{k.name}</span>
                          <span className="text-slate-400 text-[10px] block">{k.orders} orders handled</span>
                        </div>
                        <span className="font-black text-purple-800">₹{k.gmv.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ========================================================================= */}
      {/* MODALS */}
      {/* ========================================================================= */}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-black text-lg text-slate-900">Order #{selectedOrder.orderNumber}</h3>
                <p className="text-xs text-slate-500">
                  {new Date(selectedOrder.createdAt).toLocaleString()} • {selectedOrder.paymentMethod}
                </p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl text-xs space-y-2 text-slate-700">
              <p><strong>Customer:</strong> {selectedOrder.customer?.customerProfile?.fullName} ({selectedOrder.customer?.phoneNumber})</p>
              <p><strong>Kitchen:</strong> {selectedOrder.restaurant?.name}</p>
              <p><strong>Delivery Landmark:</strong> {selectedOrder.deliveryAddress?.landmark || 'Village center'}</p>
              <p><strong>Current Status:</strong> <span className="font-black text-emerald-800">{selectedOrder.status}</span></p>
            </div>

            {/* Financial Split in Order */}
            <div className="p-4 bg-emerald-50/60 border border-emerald-100 rounded-2xl text-xs space-y-1.5">
              <span className="font-black text-emerald-950 uppercase text-[10px]">Financial Split</span>
              <div className="flex justify-between">
                <span>Food Item Subtotal:</span>
                <strong>₹{Number(selectedOrder.itemTotal)}</strong>
              </div>
              <div className="flex justify-between">
                <span>Platform Commission:</span>
                <strong className="text-emerald-700">₹{Number(selectedOrder.platformCommission)}</strong>
              </div>
              <div className="flex justify-between">
                <span>Kitchen Net Payout:</span>
                <strong>₹{Number(selectedOrder.restaurantEarning)}</strong>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee:</span>
                <strong>₹{Number(selectedOrder.deliveryFee)}</strong>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-emerald-200 text-sm">
                <span className="font-bold">Total Customer Bill:</span>
                <span className="font-black text-slate-900">₹{Number(selectedOrder.totalAmount)}</span>
              </div>
            </div>

            {/* Admin Intervention Controls */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="block text-[11px] uppercase font-black text-slate-400">Admin Status Override</label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  onClick={() => handleUpdateOrderStatus(selectedOrder.id, 'DELIVERED')}
                  className="py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-black rounded-xl transition"
                >
                  Mark Delivered
                </button>
                <button
                  onClick={() => handleUpdateOrderStatus(selectedOrder.id, 'CANCELLED')}
                  className="py-2.5 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl transition"
                >
                  Cancel Order
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Commission Edit Modal */}
      {commissionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <h4 className="font-black text-slate-900 text-base">Edit Platform Commission</h4>
            <p className="text-xs text-slate-500">
              Set custom commission percentage for <strong>{commissionModal.name}</strong>.
            </p>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Commission Rate (%)</label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="50"
                value={newCommissionVal}
                onChange={(e) => setNewCommissionVal(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold"
              />
            </div>
            <div className="flex space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setCommissionModal(null)}
                className="flex-1 py-2.5 border border-slate-300 text-slate-700 font-bold rounded-xl text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveCommission}
                className="flex-1 py-2.5 bg-emerald-700 text-white font-black rounded-xl text-xs"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Setting Edit Modal */}
      {editingSetting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <form onSubmit={handleSaveSetting} className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <h4 className="font-black text-slate-900 text-base">Edit Configuration</h4>
            <p className="text-xs font-mono font-bold text-emerald-800">{editingSetting.key}</p>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Value</label>
              <input
                type="text"
                value={editingSetting.value}
                onChange={(e) => setEditingSetting({ ...editingSetting, value: e.target.value })}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold"
                required
              />
            </div>
            <div className="flex space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingSetting(null)}
                className="flex-1 py-2.5 border border-slate-300 text-slate-700 font-bold rounded-xl text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-emerald-700 text-white font-black rounded-xl text-xs"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Complaint Resolution Modal */}
      {selectedComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <form onSubmit={handleResolveComplaint} className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <h4 className="font-black text-slate-900 text-base">Resolve Support Dispute</h4>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
              <select
                value={complaintStatus}
                onChange={(e) => setComplaintStatus(e.target.value as any)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
              >
                <option value="RESOLVED">RESOLVED</option>
                <option value="IN_REVIEW">IN_REVIEW</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Resolution Notes</label>
              <textarea
                rows={3}
                placeholder="Resolution details or outcome notes..."
                value={complaintResolution}
                onChange={(e) => setComplaintResolution(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
            <div className="flex space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedComplaint(null)}
                className="flex-1 py-2.5 border border-slate-300 text-slate-700 font-bold rounded-xl text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-emerald-700 text-white font-black rounded-xl text-xs"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
