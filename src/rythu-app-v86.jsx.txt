import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Search, ShoppingCart, Plus, Home, ClipboardList, User, MapPin,
  Phone, MessageSquare, Sprout, Store, Truck, ShieldCheck, ChevronRight,
  ArrowLeft, CheckCircle2, Wallet, Sparkles, Bell, Globe,
  LocateFixed, LogOut, Warehouse, ChevronDown, Briefcase, Grid, Check,
  Tag, Edit3, HelpCircle, Navigation, Camera, Landmark, Volume2,
  VolumeX, Trash2, Heart, RefreshCw
} from 'lucide-react';

const MASTER_ADMIN_MOBILES = ['8328261103'];
const MASTER_ADMIN_EMAILS = ['madhavam.com@gmail.com', 'madhavareddy2516@gmail.com'];

const FARMER_HERO_IMG = 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=600&q=80';
const WHOLESALE_HERO_IMG = 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80';
const RETAIL_HERO_IMG = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80';
const DELIVERY_HERO_IMG = 'https://images.unsplash.com/photo-1617347454431-f49d7ff5c3b1?auto=format&fit=crop&w=600&q=80';

const DEFAULT_CATEGORIES = [
  { id: 'Vegetables', labelEn: 'Vegetables', labelTe: 'కూరగాయలు', isDailyEssential: true, img: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=200&q=80' },
  { id: 'Fruits', labelEn: 'Fruits', labelTe: 'పండ్లు', isDailyEssential: true, img: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=200&q=80' },
  { id: 'Leafy Greens', labelEn: 'Leafy Greens', labelTe: 'ఆకుకూరలు', isDailyEssential: false, img: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=200&q=80' },
  { id: 'Dairy products', labelEn: 'Dairy products', labelTe: 'పాల ఉత్పత్తులు', isDailyEssential: true, img: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=200&q=80' },
  { id: 'Atta, rice, Oils and dals', labelEn: 'Atta, rice, Oils and dals', labelTe: 'పిండి, బియ్యం, నూనెలు & పప్పులు', isDailyEssential: true, img: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=200&q=80' },
  { id: 'Masala and Dry fruits', labelEn: 'Masala and Dry fruits', labelTe: 'మసాలా & డ్రై ఫ్రూట్స్', isDailyEssential: false, img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=200&q=80' },
];

const INITIAL_PRODUCTS = [
  { id: 'p1', postedByRole: 'farmer', farmerName: 'Ramaiah Farm • Kovur, Nellore', nameEn: 'Fresh Tomato', nameTe: 'టమాటా', cat: 'Vegetables', quality: 'Grade A', unit: 'Kg', packLabel: '1 Kg', mrp: 48, retailPrice: 36, farmerDirectPrice: 24, wholesalePrice: 28, minWholesaleQty: 25, stockKg: 500, inStock: true, img: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=500&q=80' },
  { id: 'p2', postedByRole: 'farmer', farmerName: 'Subba Rao Farm • Buchi, Nellore', nameEn: 'Red Onion', nameTe: 'ఉల్లిపాయలు', cat: 'Vegetables', quality: 'Grade A', unit: 'Kg', packLabel: '1 Kg', mrp: 44, retailPrice: 34, farmerDirectPrice: 22, wholesalePrice: 26, minWholesaleQty: 50, stockKg: 800, inStock: true, img: 'https://images.unsplash.com/photo-1508747705729-e0613307ab6e?auto=format&fit=crop&w=500&q=80' },
  { id: 'p3', postedByRole: 'farmer', farmerName: 'Rapur Orchards • Nellore', nameEn: 'Banganapalli Mango', nameTe: 'మామిడిపండు', cat: 'Fruits', quality: 'Grade A', unit: 'Kg', packLabel: '1 Kg', mrp: 140, retailPrice: 110, farmerDirectPrice: 85, wholesalePrice: 95, minWholesaleQty: 20, stockKg: 300, inStock: true, img: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=500&q=80' },
  { id: 'p4', postedByRole: 'retail', farmerName: 'Sri Lakshmi Fresh Mart • Nellore', nameEn: 'Fresh Spinach (Palakura)', nameTe: 'పాలకూర', cat: 'Leafy Greens', quality: 'Organic', unit: 'Grams', packLabel: '500 Grams', mrp: 28, retailPrice: 20, farmerDirectPrice: 14, wholesalePrice: 16, minWholesaleQty: 15, stockKg: 150, inStock: true, img: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=500&q=80' },
  { id: 'p5', postedByRole: 'wholesale', farmerName: 'Nellore Heritage Rice Mills', nameEn: 'Nellore Sona Masuri Rice', nameTe: 'సోనా మసూరి బియ్యం', cat: 'Atta, rice, Oils and dals', quality: 'Grade A', unit: 'Kg', packLabel: '5 Kg', mrp: 340, retailPrice: 285, farmerDirectPrice: 250, wholesalePrice: 265, minWholesaleQty: 10, stockKg: 1200, inStock: true, img: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=500&q=80' },
];

const INITIAL_MANDI_RATES = [
  { id: 'mr1', cropEn: 'Tomato', cropTe: 'టమాటా', minKg: 18, modalKg: 24, maxKg: 28, mandi: 'Nellore APMC Yard' },
  { id: 'mr2', cropEn: 'Red Onion', cropTe: 'ఉల్లిపాయలు', minKg: 24, modalKg: 30, maxKg: 35, mandi: 'Nellore APMC Yard' },
  { id: 'mr3', cropEn: 'Banganapalli Mango', cropTe: 'మామిడిపండు', minKg: 75, modalKg: 88, maxKg: 100, mandi: 'Nellore APMC Yard' },
  { id: 'mr4', cropEn: 'Sona Masoori Paddy', cropTe: 'సోనా మసూరి ధాన్యం', minKg: 24, modalKg: 27, maxKg: 30, mandi: 'Nellore APMC Yard' },
];

export default function App() {
  const [lang, setLang] = useState('te');
  const [selectedRole, setSelectedRole] = useState(() => {
    try {
      const saved = localStorage.getItem('rythu_v86_session');
      return saved ? JSON.parse(saved)?.role || null : null;
    } catch {
      return null;
    }
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('rythu_v86_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('rythu_v86_session', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('rythu_v86_session');
      }
    } catch {}
  }, [currentUser]);

  const [loginInput, setLoginInput] = useState('');
  const [loginName, setLoginName] = useState('');
  const [loginAddress, setLoginAddress] = useState('Nellore, Andhra Pradesh');
  const [authError, setAuthError] = useState('');
  const [toast, setToast] = useState('');

  const [activeTab, setActiveTab] = useState('home');
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState([
    {
      id: 'RB102401',
      buyerName: 'Ramesh Babu',
      buyerMobile: '9848011223',
      buyerAddress: 'Vedayapalem, Nellore',
      items: [{ id: 'p1', name: 'Fresh Tomato', qty: 3, unit: 'Kg', price: 36 }],
      total: 108,
      status: 'Order Placed',
      distanceKm: 3.2,
      date: 'Today, 09:30 AM',
    },
  ]);

  const [cart, setCart] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isListeningVoice, setIsListeningVoice] = useState(false);

  // Seller listing form state
  const [newItemNameEn, setNewItemNameEn] = useState('Fresh Tomato');
  const [newItemNameTe, setNewItemNameTe] = useState('టమాటా');
  const [newItemCat, setNewItemCat] = useState('Vegetables');
  const [newItemQty, setNewItemQty] = useState('100');
  const [newItemUnit, setNewItemUnit] = useState('Kg');
  const [newItemPrice, setNewItemPrice] = useState('25');

  const voiceTimerRef = useRef(null);

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }, []);

  const triggerVoiceSearch = useCallback(
    (onSpoken) => {
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRec) {
        notify('Voice search is not supported in this browser.');
        return;
      }
      try {
        const rec = new SpeechRec();
        rec.lang = lang === 'te' ? 'te-IN' : 'en-IN';
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        setIsListeningVoice(true);
        if (voiceTimerRef.current) clearTimeout(voiceTimerRef.current);
        voiceTimerRef.current = setTimeout(() => setIsListeningVoice(false), 7000);

        rec.onresult = (ev) => {
          const spoken = ev.results?.[0]?.[0]?.transcript || '';
          setIsListeningVoice(false);
          if (spoken.trim()) {
            if (typeof onSpoken === 'function') {
              onSpoken(spoken.trim());
            } else {
              setSearchQuery(spoken.trim());
              notify(`Voice Search: "${spoken.trim()}"`);
            }
          }
        };
        rec.onerror = () => {
          setIsListeningVoice(false);
          notify('Could not capture voice. Try typing instead.');
        };
        rec.onend = () => {
          setIsListeningVoice(false);
        };
        rec.start();
      } catch {
        setIsListeningVoice(false);
        notify('Microphone permission is required for voice search.');
      }
    },
    [lang, notify]
  );

  const fontStyle = { fontFamily: "'Plus Jakarta Sans', 'Noto Sans Telugu', sans-serif" };

  // =========================================================================
  // 1. ROLE ENTRY SCREEN
  // =========================================================================
  if (!selectedRole) {
    const roles = [
      { id: 'customer', te: 'వినియోగదారులు', en: 'Customer Storefront', icon: ShoppingCart, box: 'bg-emerald-50 border-emerald-200 text-[#15803D]' },
      { id: 'farmer', te: 'రైతు విభాగం', en: 'Farmer Portal', icon: Sprout, box: 'bg-amber-50 border-amber-200 text-amber-700' },
      { id: 'retail', te: 'రిటైల్ షాపులు', en: 'Retail Shop Portal', icon: Store, box: 'bg-orange-50 border-orange-200 text-orange-700' },
      { id: 'wholesale', te: 'హోల్‌సేల్ మండీ', en: 'Wholesale Market', icon: Warehouse, box: 'bg-blue-50 border-blue-200 text-blue-700' },
      { id: 'delivery', te: 'డెలివరీ & ట్రాకింగ్', en: 'Delivery Partner', icon: Truck, box: 'bg-purple-50 border-purple-200 text-purple-700' },
      { id: 'admin', te: 'అడ్మిన్ (Admin)', en: 'Admin HQ', icon: ShieldCheck, box: 'bg-teal-50 border-teal-200 text-teal-700' },
    ];

    return (
      <div style={fontStyle} className="min-h-screen bg-[#F5F7F5] max-w-md mx-auto text-slate-800 shadow-2xl pb-20">
        <div className="bg-gradient-to-b from-[#0E5A2B] to-[#15803D] text-white rounded-b-[32px] p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-extrabold">రైతు బాస్కెట్ • Rythu Basket</h1>
              <p className="text-xs text-emerald-100">Nellore District Farm-to-Home Marketplace</p>
            </div>
            <button
              type="button"
              onClick={() => setLang(lang === 'te' ? 'en' : 'te')}
              className="bg-white text-[#15803D] px-3 py-1.5 rounded-full text-xs font-extrabold flex items-center space-x-1 shadow"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{lang === 'te' ? 'తెలుగు' : 'English'}</span>
            </button>
          </div>

          <div className="bg-white text-slate-900 rounded-2xl p-3.5 flex items-center justify-between shadow">
            <div>
              <p className="text-xs font-extrabold text-[#15803D]">Direct Farm & Local Produce</p>
              <p className="text-sm font-extrabold mt-0.5">Freshness Delivered Across Nellore</p>
            </div>
            <img
              src={FARMER_HERO_IMG}
              alt="Farmer"
              className="h-16 w-16 rounded-xl object-cover border border-emerald-200"
            />
          </div>
        </div>

        <div className="p-4 grid grid-cols-2 gap-3">
          {roles.map((r) => {
            const Icon = r.icon;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setSelectedRole(r.id);
                  setAuthError('');
                  setLoginName('');
                  setLoginInput('');
                  if (r.id === 'farmer') setLoginAddress('Kovur, Nellore, Andhra Pradesh');
                  else if (r.id === 'wholesale') setLoginAddress('Stonehousepet Wholesale, Nellore');
                  else if (r.id === 'retail') setLoginAddress('Magunta Layout, Nellore');
                  else if (r.id === 'delivery') setLoginAddress('Dargamitta, Nellore');
                  else if (r.id === 'admin') setLoginAddress('Nellore Admin HQ');
                  else setLoginAddress('Vedayapalem, Nellore, Andhra Pradesh');
                }}
                className={`${r.box} border rounded-2xl p-3.5 flex items-center justify-between text-left shadow-sm hover:shadow transition`}
              >
                <div className="space-y-1 min-w-0">
                  <Icon className="h-5 w-5" />
                  <p className="text-xs font-extrabold text-slate-900 truncate">{r.te}</p>
                  <p className="text-[10px] font-semibold text-slate-600 truncate">{r.en}</p>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-500 flex-shrink-0" />
              </button>
            );
          })}
        </div>

        <div className="px-4">
          <div className="bg-[#0F5132] text-white rounded-2xl p-3.5 flex items-center justify-between shadow">
            <div>
              <p className="text-xs font-extrabold">24/7 Nellore Support</p>
              <p className="text-[10px] text-emerald-100">Helpline: 8328261103</p>
            </div>
            <a
              href="tel:8328261103"
              className="bg-[#FEF9C3] text-[#0F5132] font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center space-x-1"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>Call Us</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. ROLE LOGIN / QUICK ENTRY SCREEN
  // =========================================================================
  if (!currentUser) {
    const handleRoleLogin = (e) => {
      e.preventDefault();
      const cleanId = loginInput.trim();
      const digitsOnly = cleanId.replace(/\D/g, '');
      const lowerEmail = cleanId.toLowerCase();

      if (selectedRole === 'admin') {
        const isAllowedAdmin =
          (digitsOnly.length === 10 && MASTER_ADMIN_MOBILES.includes(digitsOnly)) ||
          MASTER_ADMIN_EMAILS.some((em) => em.toLowerCase() === lowerEmail);
        if (!isAllowedAdmin) {
          setAuthError('Enter an authorized Admin mobile (8328261103) or email.');
          return;
        }
      }

      const displayName =
        loginName.trim() ||
        (selectedRole === 'admin'
          ? 'Master Admin'
          : selectedRole === 'farmer'
          ? 'Nellore Farmer'
          : selectedRole === 'wholesale'
          ? 'Nellore Wholesale Hub'
          : selectedRole === 'retail'
          ? 'Nellore Retail Store'
          : selectedRole === 'delivery'
          ? 'Nellore Delivery Partner'
          : 'Nellore Customer');

      const userObj = {
        id: `u_${selectedRole}_${Date.now()}`,
        role: selectedRole,
        name: displayName,
        mobile: digitsOnly.length === 10 ? digitsOnly : '8328261103',
        email: lowerEmail.includes('@') ? lowerEmail : 'member@rythubasket.in',
        address: loginAddress.trim() || 'Nellore, Andhra Pradesh',
        wallet: 100,
      };
      setAuthError('');
      setActiveTab('home');
      setCurrentUser(userObj);
      notify(`Logged in as ${displayName} (${selectedRole.toUpperCase()})`);
    };

    return (
      <div style={fontStyle} className="min-h-screen bg-[#F4F8F4] max-w-md mx-auto text-slate-800 shadow-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSelectedRole(null)}
            className="p-2 rounded-full bg-white shadow text-slate-700"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <span className="bg-emerald-100 text-[#15803D] text-xs font-extrabold px-3 py-1 rounded-full uppercase">
            {selectedRole} Portal
          </span>
        </div>

        <div className="bg-white rounded-3xl p-5 shadow space-y-3.5 text-xs">
          <h2 className="text-lg font-extrabold text-slate-900">
            {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)} Login
          </h2>
          <p className="text-slate-500">
            Enter your name, mobile/email, and Nellore area to open the {selectedRole} dashboard.
          </p>

          <form onSubmit={handleRoleLogin} className="space-y-3">
            <input
              type="text"
              value={loginName}
              onChange={(e) => setLoginName(e.target.value)}
              placeholder="Your Name / Shop / Farm Name"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-bold"
            />
            <input
              type="text"
              value={loginInput}
              onChange={(e) => {
                setLoginInput(e.target.value);
                setAuthError('');
              }}
              placeholder="Mobile Number or Email ID"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-bold"
            />
            <input
              type="text"
              value={loginAddress}
              onChange={(e) => setLoginAddress(e.target.value)}
              placeholder="Location / Area (e.g., Nellore)"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-bold"
            />

            {authError && (
              <p className="text-rose-700 bg-rose-50 border border-rose-200 p-2.5 rounded-xl font-bold">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-[#15803D] hover:bg-[#0F5132] text-white font-extrabold py-3.5 rounded-2xl shadow text-sm"
            >
              Open {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)} Dashboard →
            </button>
          </form>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SHARED PROFILE VIEW FOR ALL ROLES
  // =========================================================================
  const renderProfileView = () => (
    <main className="p-4 space-y-3.5 text-xs">
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-1.5">
        <span className="bg-emerald-50 text-[#15803D] text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase">
          {currentUser.role}
        </span>
        <h2 className="text-base font-extrabold text-slate-900">{currentUser.name}</h2>
        <p className="text-slate-600 font-semibold">+91 {currentUser.mobile} • {currentUser.email}</p>
        <p className="text-slate-500">{currentUser.address}</p>
        <p className="text-sm font-extrabold text-[#15803D] pt-1">Wallet / Balance: ₹{currentUser.wallet || 0}</p>
      </div>

      <button
        type="button"
        onClick={() => {
          setCurrentUser(null);
          setSelectedRole(null);
          setActiveTab('home');
        }}
        className="w-full bg-slate-900 text-white font-extrabold py-3.5 rounded-2xl shadow flex items-center justify-center space-x-2"
      >
        <LogOut className="h-4 w-4" />
        <span>Logout & Switch Role</span>
      </button>
    </main>
  );

  // =========================================================================
  // 3. CUSTOMER PORTAL
  // =========================================================================
  if (currentUser.role === 'customer') {
    const filteredCustomerProducts = products.filter((p) => {
      const catMatch = selectedCategory === 'All' || p.cat === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const searchMatch =
        !q ||
        p.nameEn.toLowerCase().includes(q) ||
        p.nameTe.includes(searchQuery.trim()) ||
        p.cat.toLowerCase().includes(q);
      return catMatch && searchMatch;
    });

    const cartTotal = Object.entries(cart).reduce((sum, [pid, qty]) => {
      const prod = products.find((x) => x.id === pid);
      return sum + (prod ? prod.retailPrice * qty : 0);
    }, 0);

    return (
      <div style={fontStyle} className="min-h-screen bg-[#F8FAFC] max-w-md mx-auto pb-24 text-slate-800 shadow-2xl text-xs">
        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#0F5132] text-white text-xs font-extrabold px-4 py-2 rounded-full shadow-lg">
            {toast}
          </div>
        )}

        <header className="bg-white px-4 py-3 flex items-center justify-between border-b border-slate-100 sticky top-0 z-30">
          <div className="flex items-center space-x-2 min-w-0">
            <MapPin className="h-4 w-4 text-[#15803D] flex-shrink-0" />
            <span className="font-extrabold text-slate-900 truncate">{currentUser.address}</span>
          </div>
          <span className="bg-emerald-50 text-[#15803D] font-extrabold px-3 py-1 rounded-full">
            ₹{currentUser.wallet || 0}
          </span>
        </header>

        {activeTab === 'home' && (
          <main className="p-4 space-y-3.5">
            <div className="bg-white border border-emerald-200 rounded-2xl px-3 py-2 flex items-center space-x-2 shadow-sm">
              <Search className="h-4 w-4 text-[#15803D]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Tomato, Mango, Rice, Spinach..."
                className="w-full bg-transparent font-bold focus:outline-none"
              />
              <button
                type="button"
                onClick={() => triggerVoiceSearch((sp) => setSearchQuery(sp))}
                className="h-8 w-8 rounded-full bg-emerald-50 text-[#15803D] flex items-center justify-center border border-emerald-200"
              >
                {isListeningVoice ? <Volume2 className="h-4 w-4 text-rose-600" /> : <VolumeX className="h-4 w-4" />}
              </button>
            </div>

            <div className="flex space-x-2 overflow-x-auto pb-1">
              {['All', ...DEFAULT_CATEGORIES.map((c) => c.labelEn)].map((catName) => (
                <button
                  key={catName}
                  type="button"
                  onClick={() => setSelectedCategory(catName)}
                  className={`px-3 py-1.5 rounded-full font-extrabold whitespace-nowrap ${
                    selectedCategory === catName ? 'bg-[#15803D] text-white' : 'bg-white text-slate-700 border'
                  }`}
                >
                  {catName}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              {filteredCustomerProducts.map((p) => {
                const qty = cart[p.id] || 0;
                return (
                  <div key={p.id} className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center space-x-3 min-w-0">
                      <img src={p.img} alt={p.nameEn} className="h-14 w-14 rounded-xl object-cover flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="font-extrabold text-slate-900 truncate">{p.nameEn} ({p.nameTe})</p>
                        <p className="text-[10px] text-slate-500 truncate">{p.farmerName}</p>
                        <p className="text-xs font-extrabold text-[#15803D] mt-0.5">₹{p.retailPrice} / {p.packLabel}</p>
                      </div>
                    </div>
                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => setCart({ ...cart, [p.id]: 1 })}
                        className="bg-[#15803D] text-white font-extrabold px-3.5 py-2 rounded-xl"
                      >
                        Add +
                      </button>
                    ) : (
                      <div className="flex items-center bg-[#15803D] text-white rounded-xl px-2.5 py-1.5 space-x-2 font-extrabold">
                        <button
                          type="button"
                          onClick={() =>
                            setCart((prev) => {
                              const next = { ...prev };
                              if (next[p.id] <= 1) delete next[p.id];
                              else next[p.id] -= 1;
                              return next;
                            })
                          }
                        >
                          -
                        </button>
                        <span>{qty}</span>
                        <button type="button" onClick={() => setCart({ ...cart, [p.id]: qty + 1 })}>+</button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </main>
        )}

        {activeTab === 'cart' && (
          <main className="p-4 space-y-3">
            <h2 className="text-base font-extrabold text-slate-900">Your Cart (₹{cartTotal})</h2>
            {Object.keys(cart).length === 0 ? (
              <div className="bg-white rounded-2xl p-6 text-center text-slate-400 font-bold">Cart is empty.</div>
            ) : (
              <>
                {Object.entries(cart).map(([pid, qty]) => {
                  const prod = products.find((x) => x.id === pid);
                  if (!prod) return null;
                  return (
                    <div key={pid} className="bg-white rounded-2xl p-3 border flex items-center justify-between">
                      <div>
                        <p className="font-extrabold">{prod.nameEn}</p>
                        <p className="text-[10px] text-slate-500">{qty} × ₹{prod.retailPrice}</p>
                      </div>
                      <span className="font-extrabold text-[#15803D]">₹{qty * prod.retailPrice}</span>
                    </div>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    const itemsList = Object.entries(cart)
                      .map(([pid, qty]) => {
                        const prod = products.find((x) => x.id === pid);
                        return prod ? { id: prod.id, name: prod.nameEn, qty, unit: prod.unit, price: prod.retailPrice } : null;
                      })
                      .filter(Boolean);
                    const newOrder = {
                      id: `RB${Math.floor(100000 + Math.random() * 900000)}`,
                      buyerName: currentUser.name,
                      buyerMobile: currentUser.mobile,
                      buyerAddress: currentUser.address,
                      items: itemsList,
                      total: cartTotal,
                      status: 'Order Placed',
                      distanceKm: 2.8,
                      date: 'Today, Just now',
                    };
                    setOrders((prev) => [newOrder, ...prev]);
                    setCart({});
                    setActiveTab('orders');
                    notify(`Order #${newOrder.id} placed!`);
                  }}
                  className="w-full bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow text-sm"
                >
                  Place Order • ₹{cartTotal}
                </button>
              </>
            )}
          </main>
        )}

        {activeTab === 'orders' && (
          <main className="p-4 space-y-3">
            <h2 className="text-base font-extrabold text-slate-900">My Orders ({orders.length})</h2>
            {orders.map((ord) => (
              <div key={ord.id} className="bg-white rounded-2xl p-3.5 border space-y-1 shadow-sm">
                <div className="flex justify-between font-extrabold">
                  <span>#{ord.id}</span>
                  <span className="text-[#15803D]">{ord.status}</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  {(ord.items || []).map((i) => `${i.qty} ${i.unit || 'Kg'} ${i.name}`).join(', ')}
                </p>
                <p className="font-extrabold text-slate-900">Total: ₹{ord.total}</p>
              </div>
            ))}
          </main>
        )}

        {activeTab === 'profile' && renderProfileView()}

        <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t px-6 py-2 flex justify-between items-center z-40">
          {[
            { id: 'home', icon: Home, label: 'Home' },
            { id: 'cart', icon: ShoppingCart, label: `Cart (${Object.values(cart).reduce((a, b) => a + b, 0)})` },
            { id: 'orders', icon: ClipboardList, label: 'Orders' },
            { id: 'profile', icon: User, label: 'Profile' },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`flex flex-col items-center text-[10px] font-extrabold ${
                  activeTab === t.id ? 'text-[#15803D]' : 'text-slate-400'
                }`}
              >
                <Icon className="h-5 w-5 mb-0.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    );
  }

  // =========================================================================
  // 4. FARMER PORTAL
  // =========================================================================
  if (currentUser.role === 'farmer') {
    const handlePublishFarmerItem = (e) => {
      e.preventDefault();
      if (!newItemNameEn.trim() || !newItemPrice) return;
      const rate = Number(newItemPrice);
      const created = {
        id: `p_f_${Date.now()}`,
        postedByRole: 'farmer',
        farmerName: `${currentUser.name} • ${currentUser.address}`,
        nameEn: newItemNameEn.trim(),
        nameTe: newItemNameTe.trim() || newItemNameEn.trim(),
        cat: newItemCat,
        quality: 'Grade A',
        unit: newItemUnit,
        packLabel: `1 ${newItemUnit}`,
        mrp: rate + 10,
        retailPrice: rate + 6,
        farmerDirectPrice: rate,
        wholesalePrice: rate + 3,
        minWholesaleQty: 20,
        stockKg: Number(newItemQty) || 50,
        inStock: true,
        img: FARMER_HERO_IMG,
      };
      setProducts((prev) => [created, ...prev]);
      notify(`Published ${created.nameEn} to marketplace!`);
    };

    return (
      <div style={fontStyle} className="min-h-screen bg-[#F5F7F5] max-w-md mx-auto pb-24 text-slate-800 shadow-2xl text-xs">
        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#0F5132] text-white text-xs font-extrabold px-4 py-2 rounded-full shadow-lg">
            {toast}
          </div>
        )}

        <header className="bg-white px-4 py-3 flex items-center justify-between border-b sticky top-0 z-30">
          <div className="flex items-center space-x-2 min-w-0">
            <Sprout className="h-4 w-4 text-[#15803D]" />
            <span className="font-extrabold truncate">{currentUser.name} • {currentUser.address}</span>
          </div>
          <span className="bg-emerald-50 text-[#15803D] font-extrabold px-3 py-1 rounded-full">
            ₹{currentUser.wallet || 0}
          </span>
        </header>

        {activeTab === 'home' && (
          <main className="p-4 space-y-3.5">
            <div className="bg-gradient-to-r from-[#0F5132] to-[#16A34A] text-white rounded-3xl p-4 flex items-center justify-between shadow">
              <div>
                <p className="text-emerald-100 font-bold">Farmer Produce Hub</p>
                <h2 className="text-base font-extrabold mt-0.5">Sell Direct to Buyers</h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('listProduce')}
                className="bg-[#FEF9C3] text-[#0F5132] font-extrabold px-3.5 py-2 rounded-xl"
              >
                + List Produce
              </button>
            </div>

            <div className="bg-white rounded-2xl p-3.5 border space-y-2">
              <h3 className="font-extrabold text-slate-900">Today&apos;s Nellore APMC Market Rates</h3>
              {INITIAL_MANDI_RATES.map((mr) => (
                <div key={mr.id} className="flex justify-between items-center border-t pt-2">
                  <div>
                    <p className="font-extrabold">{mr.cropEn} ({mr.cropTe})</p>
                    <p className="text-[10px] text-slate-500">{mr.mandi}</p>
                  </div>
                  <span className="font-extrabold text-[#15803D]">₹{mr.modalKg}/Kg</span>
                </div>
              ))}
            </div>
          </main>
        )}

        {activeTab === 'listProduce' && (
          <main className="p-4">
            <form onSubmit={handlePublishFarmerItem} className="bg-white rounded-3xl p-4 border space-y-3 shadow-sm">
              <h2 className="text-base font-extrabold text-slate-900">List Fresh Produce</h2>
              <input
                type="text"
                required
                value={newItemNameEn}
                onChange={(e) => setNewItemNameEn(e.target.value)}
                placeholder="Crop Name (English)"
                className="w-full bg-slate-50 border rounded-xl px-3 py-2.5 font-bold"
              />
              <input
                type="text"
                value={newItemNameTe}
                onChange={(e) => setNewItemNameTe(e.target.value)}
                placeholder="పంట పేరు (తెలుగులో)"
                className="w-full bg-slate-50 border rounded-xl px-3 py-2.5 font-bold text-[#15803D]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  required
                  value={newItemQty}
                  onChange={(e) => setNewItemQty(e.target.value)}
                  placeholder="Quantity"
                  className="bg-slate-50 border rounded-xl px-3 py-2.5 font-bold"
                />
                <input
                  type="number"
                  required
                  value={newItemPrice}
                  onChange={(e) => setNewItemPrice(e.target.value)}
                  placeholder="Rate (₹)"
                  className="bg-slate-50 border rounded-xl px-3 py-2.5 font-bold text-[#15803D]"
                />
              </div>
              <button type="submit" className="w-full bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow text-sm">
                Publish Produce →
              </button>
            </form>
          </main>
        )}

        {activeTab === 'orders' && (
          <main className="p-4 space-y-3">
            <h2 className="text-base font-extrabold text-slate-900">Orders ({orders.length})</h2>
            {orders.map((ord) => (
              <div key={ord.id} className="bg-white rounded-2xl p-3.5 border flex items-center justify-between">
                <div>
                  <p className="font-extrabold">#{ord.id} • {ord.buyerName}</p>
                  <p className="text-[10px] text-slate-500">{ord.status} • ₹{ord.total}</p>
                </div>
                {ord.status !== 'Delivered' && (
                  <button
                    type="button"
                    onClick={() => {
                      setOrders((prev) => prev.map((x) => (x.id === ord.id ? { ...x, status: 'Order Accepted' } : x)));
                      notify(`Accepted order #${ord.id}`);
                    }}
                    className="bg-[#15803D] text-white font-extrabold px-3 py-1.5 rounded-xl text-[10px]"
                  >
                    Accept
                  </button>
                )}
              </div>
            ))}
          </main>
        )}

        {activeTab === 'profile' && renderProfileView()}

        <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t px-6 py-2 flex justify-between items-center z-40">
          {[
            { id: 'home', icon: Home, label: 'Home' },
            { id: 'listProduce', icon: Sprout, label: 'Sell' },
            { id: 'orders', icon: ClipboardList, label: 'Orders' },
            { id: 'profile', icon: User, label: 'Profile' },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`flex flex-col items-center text-[10px] font-extrabold ${
                  activeTab === t.id ? 'text-[#15803D]' : 'text-slate-400'
                }`}
              >
                <Icon className="h-5 w-5 mb-0.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    );
  }

  // =========================================================================
  // 5. WHOLESALE & RETAIL PORTALS
  // =========================================================================
  if (currentUser.role === 'wholesale' || currentUser.role === 'retail') {
    const isRetail = currentUser.role === 'retail';

    return (
      <div style={fontStyle} className="min-h-screen bg-[#F5F7F5] max-w-md mx-auto pb-24 text-slate-800 shadow-2xl text-xs">
        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#0F5132] text-white text-xs font-extrabold px-4 py-2 rounded-full shadow-lg">
            {toast}
          </div>
        )}

        <header className="bg-white px-4 py-3 flex items-center justify-between border-b sticky top-0 z-30">
          <div className="flex items-center space-x-2 min-w-0">
            <Store className="h-4 w-4 text-[#15803D]" />
            <span className="font-extrabold truncate">{currentUser.name} • {currentUser.address}</span>
          </div>
          <span className="bg-emerald-50 text-[#15803D] font-extrabold px-3 py-1 rounded-full">
            ₹{currentUser.wallet || 0}
          </span>
        </header>

        {activeTab === 'home' && (
          <main className="p-4 space-y-3.5">
            <div className="bg-gradient-to-r from-[#0F5132] to-[#16A34A] text-white rounded-3xl p-4 flex items-center justify-between shadow">
              <div>
                <p className="text-emerald-100 font-bold">{isRetail ? 'Retail Shop Hub' : 'Wholesale Mandi Hub'}</p>
                <h2 className="text-base font-extrabold mt-0.5">Bulk & Store Operations</h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('sellStock')}
                className="bg-[#FEF9C3] text-[#0F5132] font-extrabold px-3.5 py-2 rounded-xl"
              >
                + Sell Stock
              </button>
            </div>

            <div className="space-y-2">
              {products.map((p) => (
                <div key={p.id} className="bg-white rounded-2xl p-3 border flex items-center justify-between">
                  <div>
                    <p className="font-extrabold">{p.nameEn} ({p.nameTe})</p>
                    <p className="text-[10px] text-slate-500">
                      Min Qty: {p.minWholesaleQty || 10} {p.unit} • Rate: ₹{isRetail ? p.retailPrice : p.wholesalePrice}/{p.unit}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const newBulkOrd = {
                        id: `B2B${Math.floor(10000 + Math.random() * 90000)}`,
                        buyerName: currentUser.name,
                        buyerMobile: currentUser.mobile,
                        buyerAddress: currentUser.address,
                        items: [{ id: p.id, name: p.nameEn, qty: p.minWholesaleQty || 10, unit: p.unit, price: p.wholesalePrice || p.retailPrice }],
                        total: (p.minWholesaleQty || 10) * (p.wholesalePrice || p.retailPrice),
                        status: 'Order Placed',
                        distanceKm: 4.5,
                        date: 'Today, Just now',
                      };
                      setOrders((prev) => [newBulkOrd, ...prev]);
                      notify(`Bulk order #${newBulkOrd.id} placed for ${p.nameEn}!`);
                    }}
                    className="bg-[#15803D] text-white font-extrabold px-3 py-1.5 rounded-xl text-[10px]"
                  >
                    Order Bulk
                  </button>
                </div>
              ))}
            </div>
          </main>
        )}

        {activeTab === 'sellStock' && (
          <main className="p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const rate = Number(newItemPrice) || 25;
                const item = {
                  id: `p_b2b_${Date.now()}`,
                  postedByRole: currentUser.role,
                  farmerName: `${currentUser.name} • ${currentUser.address}`,
                  nameEn: newItemNameEn.trim() || 'Stock Item',
                  nameTe: newItemNameTe.trim() || 'స్టాక్ ఐటమ్',
                  cat: newItemCat,
                  quality: 'Grade A',
                  unit: newItemUnit,
                  packLabel: `1 ${newItemUnit}`,
                  mrp: rate + 10,
                  retailPrice: rate + 5,
                  farmerDirectPrice: rate,
                  wholesalePrice: rate,
                  minWholesaleQty: 15,
                  stockKg: Number(newItemQty) || 100,
                  inStock: true,
                  img: isRetail ? RETAIL_HERO_IMG : WHOLESALE_HERO_IMG,
                };
                setProducts((prev) => [item, ...prev]);
                notify(`Listed ${item.nameEn} for sale!`);
                setActiveTab('home');
              }}
              className="bg-white rounded-3xl p-4 border space-y-3 shadow-sm"
            >
              <h2 className="text-base font-extrabold text-slate-900">
                List {isRetail ? 'Retail' : 'Wholesale'} Stock
              </h2>
              <input
                type="text"
                required
                value={newItemNameEn}
                onChange={(e) => setNewItemNameEn(e.target.value)}
                placeholder="Product Name"
                className="w-full bg-slate-50 border rounded-xl px-3 py-2.5 font-bold"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  required
                  value={newItemQty}
                  onChange={(e) => setNewItemQty(e.target.value)}
                  placeholder="Stock Qty"
                  className="bg-slate-50 border rounded-xl px-3 py-2.5 font-bold"
                />
                <input
                  type="number"
                  required
                  value={newItemPrice}
                  onChange={(e) => setNewItemPrice(e.target.value)}
                  placeholder="Price (₹)"
                  className="bg-slate-50 border rounded-xl px-3 py-2.5 font-bold text-[#15803D]"
                />
              </div>
              <button type="submit" className="w-full bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow text-sm">
                Publish Stock →
              </button>
            </form>
          </main>
        )}

        {activeTab === 'orders' && (
          <main className="p-4 space-y-3">
            <h2 className="text-base font-extrabold text-slate-900">Orders ({orders.length})</h2>
            {orders.map((ord) => (
              <div key={ord.id} className="bg-white rounded-2xl p-3.5 border space-y-1">
                <div className="flex justify-between font-extrabold">
                  <span>#{ord.id}</span>
                  <span className="text-[#15803D]">{ord.status}</span>
                </div>
                <p className="text-[11px] text-slate-600">{ord.buyerName} • ₹{ord.total}</p>
              </div>
            ))}
          </main>
        )}

        {activeTab === 'profile' && renderProfileView()}

        <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t px-6 py-2 flex justify-between items-center z-40">
          {[
            { id: 'home', icon: Home, label: 'Home' },
            { id: 'sellStock', icon: Plus, label: 'Sell' },
            { id: 'orders', icon: ClipboardList, label: 'Orders' },
            { id: 'profile', icon: User, label: 'Profile' },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`flex flex-col items-center text-[10px] font-extrabold ${
                  activeTab === t.id ? 'text-[#15803D]' : 'text-slate-400'
                }`}
              >
                <Icon className="h-5 w-5 mb-0.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    );
  }

  // =========================================================================
  // 6. DELIVERY PARTNER PORTAL
  // =========================================================================
  if (currentUser.role === 'delivery') {
    return (
      <div style={fontStyle} className="min-h-screen bg-[#F5F7F5] max-w-md mx-auto pb-24 text-slate-800 shadow-2xl text-xs">
        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#0F5132] text-white text-xs font-extrabold px-4 py-2 rounded-full shadow-lg">
            {toast}
          </div>
        )}

        <header className="bg-white px-4 py-3 flex items-center justify-between border-b sticky top-0 z-30">
          <div className="flex items-center space-x-2 min-w-0">
            <Truck className="h-4 w-4 text-[#15803D]" />
            <span className="font-extrabold truncate">{currentUser.name} • Nellore Fleet</span>
          </div>
          <span className="bg-emerald-50 text-[#15803D] font-extrabold px-3 py-1 rounded-full">
            ₹{currentUser.wallet || 0}
          </span>
        </header>

        {activeTab === 'profile' ? (
          renderProfileView()
        ) : (
          <main className="p-4 space-y-3">
            <h2 className="text-base font-extrabold text-slate-900">Delivery Tasks ({orders.length})</h2>
            {orders.map((ord) => (
              <div key={ord.id} className="bg-white rounded-2xl p-3.5 border space-y-2 shadow-sm">
                <div className="flex justify-between items-center">
                  <span className="font-extrabold">#{ord.id} • {ord.buyerName}</span>
                  <span className="bg-emerald-50 text-[#15803D] font-extrabold px-2.5 py-0.5 rounded-full text-[10px]">
                    {ord.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600">{ord.buyerAddress} ({ord.distanceKm || 2.4} km)</p>
                {ord.status !== 'Delivered' && (
                  <div className="flex space-x-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setOrders((prev) => prev.map((x) => (x.id === ord.id ? { ...x, status: 'Out for Delivery' } : x)));
                        notify(`Order #${ord.id} marked Out for Delivery!`);
                      }}
                      className="flex-1 bg-amber-500 text-white font-extrabold py-2 rounded-xl text-[10px]"
                    >
                      Start Delivery
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOrders((prev) => prev.map((x) => (x.id === ord.id ? { ...x, status: 'Delivered' } : x)));
                        setCurrentUser((prev) => (prev ? { ...prev, wallet: (prev.wallet || 0) + 30 } : prev));
                        notify(`Order #${ord.id} Delivered! +₹30 earned`);
                      }}
                      className="flex-1 bg-[#15803D] text-white font-extrabold py-2 rounded-xl text-[10px]"
                    >
                      Mark Delivered
                    </button>
                  </div>
                )}
              </div>
            ))}
          </main>
        )}

        <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t px-12 py-2.5 flex justify-between items-center z-40">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center text-[10px] font-extrabold ${
              activeTab === 'home' ? 'text-[#15803D]' : 'text-slate-400'
            }`}
          >
            <Truck className="h-5 w-5 mb-0.5" />
            <span>Deliveries</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center text-[10px] font-extrabold ${
              activeTab === 'profile' ? 'text-[#15803D]' : 'text-slate-400'
            }`}
          >
            <User className="h-5 w-5 mb-0.5" />
            <span>Profile</span>
          </button>
        </nav>
      </div>
    );
  }

  // =========================================================================
  // 7. ADMIN HQ PORTAL
  // =========================================================================
  return (
    <div style={fontStyle} className="min-h-screen bg-[#F5F7F5] max-w-md mx-auto pb-24 text-slate-800 shadow-2xl text-xs">
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#0F5132] text-white text-xs font-extrabold px-4 py-2 rounded-full shadow-lg">
          {toast}
        </div>
      )}

      <header className="bg-[#0F5132] text-white px-4 py-3.5 flex items-center justify-between sticky top-0 z-30">
        <div>
          <h1 className="text-sm font-extrabold">Rythu Basket • Admin HQ</h1>
          <p className="text-[10px] text-emerald-200">{currentUser.name}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCurrentUser(null);
            setSelectedRole(null);
            setActiveTab('home');
          }}
          className="bg-white/15 text-white font-extrabold px-3 py-1.5 rounded-xl text-[10px]"
        >
          Logout
        </button>
      </header>

      {activeTab === 'profile' ? (
        renderProfileView()
      ) : (
        <main className="p-4 space-y-3">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-white p-3 rounded-2xl border shadow-sm">
              <span className="text-[10px] text-slate-400 font-bold block">Products</span>
              <strong className="text-base font-extrabold text-[#15803D]">{products.length}</strong>
            </div>
            <div className="bg-white p-3 rounded-2xl border shadow-sm">
              <span className="text-[10px] text-slate-400 font-bold block">Orders</span>
              <strong className="text-base font-extrabold text-amber-700">{orders.length}</strong>
            </div>
            <div className="bg-white p-3 rounded-2xl border shadow-sm">
              <span className="text-[10px] text-slate-400 font-bold block">Revenue</span>
              <strong className="text-base font-extrabold text-slate-900">
                ₹{orders.reduce((s, o) => s + Number(o.total || 0), 0)}
              </strong>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-3.5 border shadow-sm space-y-2">
            <h2 className="font-extrabold text-slate-900">All Orders ({orders.length})</h2>
            {orders.map((ord) => (
              <div key={ord.id} className="flex items-center justify-between border-t pt-2">
                <div>
                  <p className="font-extrabold">#{ord.id} • {ord.buyerName}</p>
                  <p className="text-[10px] text-slate-500">{ord.status} • {ord.buyerAddress}</p>
                </div>
                <span className="font-extrabold text-[#15803D]">₹{ord.total}</span>
              </div>
            ))}
          </div>
        </main>
      )}

      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t px-12 py-2.5 flex justify-between items-center z-40">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center text-[10px] font-extrabold ${
            activeTab === 'home' ? 'text-[#15803D]' : 'text-slate-400'
          }`}
        >
          <ShieldCheck className="h-5 w-5 mb-0.5" />
          <span>Admin HQ</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center text-[10px] font-extrabold ${
            activeTab === 'profile' ? 'text-[#15803D]' : 'text-slate-400'
          }`}
        >
          <User className="h-5 w-5 mb-0.5" />
          <span>Profile</span>
        </button>
      </nav>
    </div>
  );
}
