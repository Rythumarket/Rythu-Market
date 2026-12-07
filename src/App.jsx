import React, { useState, useEffect, useCallback, useRef } from 'react';
import { db, requestFcmDeviceToken } from './firebase';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

import {
  Search, ShoppingCart, Plus, Home, ClipboardList, User, MapPin,
  Phone, MessageSquare, Sprout, Store, Truck, ShieldCheck, ChevronRight,
  ArrowLeft, CheckCircle2, Wallet, Sparkles, Bell, Globe,
  LocateFixed, LogOut, Printer, Warehouse, ChevronDown,
  Briefcase, Grid, Check, Tag, Edit3,
  TrendingUp, Package, HelpCircle, Navigation, Camera, Landmark, Volume2, VolumeX, Trash2, Image,
  Heart, UserPlus, RefreshCw
} from 'lucide-react';
import { collection, doc, setDoc, updateDoc, deleteDoc, onSnapshot } from 'firebase/firestore';

// EmailJS Credentials
const EMAILJS_SERVICE_ID = 'service_auf6gch';
const EMAILJS_TEMPLATE_ID = 'template_z42k41l';
const EMAILJS_INVOICE_TEMPLATE_ID = 'template_fhx6p4e';
const EMAILJS_PUBLIC_KEY = 'Y1UQmUcSoEzEtFR1m';

// MASTER ADMINS
const MASTER_ADMIN_MOBILES = ['8328261103'];
const MASTER_ADMIN_EMAILS = ['madhavam.com@gmail.com', 'madhavareddy2516@gmail.com'];

// Role Hero Images
const FARMER_HERO_IMG = 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=600&q=80';
const WHOLESALE_HERO_IMG = 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80';
const RETAIL_HERO_IMG = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80';
const DELIVERY_HERO_IMG = 'https://images.unsplash.com/photo-1617347454431-f49d7ff5c3b1?auto=format&fit=crop&w=600&q=80';

const WHOLESALE_TYPES = [
  'Vegetable Wholesaler',
  'Fruit Wholesaler',
  'Grocery Wholesaler',
  'Rice & Dal Wholesaler',
  'General Wholesale',
  'Distributor',
  'Other',
];

const RETAIL_SHOP_TYPES = [
  'Vegetable Shop',
  'Fruit Shop',
  'Grocery Store',
  'Supermarket',
  'Kirana Store',
  'Dairy Store',
  'General Store',
  'Other',
];

const DELIVERY_VEHICLE_TYPES = [
  'Bicycle',
  'Two Wheeler',
  'Three Wheeler',
  'Mini Truck',
  'Pickup Van',
  'Truck',
];

const EN_TO_TE = {
  tomato: 'టమాటా',
  onion: 'ఉల్లిపాయలు',
  potato: 'బంగాళాదుంప',
  spinach: 'పాలకూర',
  mango: 'మామిడిపండు',
  banana: 'అరటిపండు',
  brinjal: 'వంకాయ',
  okra: 'బెండకాయ',
  carrot: 'క్యారెట్',
  chillies: 'పచ్చిమిర్చి',
  rice: 'సోనా మసూరి బియ్యం',
  milk: 'చిక్కటి పాలు',
  curd: 'పెరుగు',
  ghee: 'నెయ్యి',
  atta: 'గోధుమ పిండి',
  oil: 'వంట నూనె',
  dal: 'కందిపప్పు',
  masala: 'మసాలా దినుసులు',
  cashew: 'జీడిపప్పు',
  tea: 'టీ పొడి',
  coffee: 'కాఫీ పొడి',
  icecream: 'ఐస్ క్రీమ్',
  juice: 'పండ్ల రసం',
};

const TE_TO_EN = Object.fromEntries(
  Object.entries(EN_TO_TE).map(([en, te]) => [te, en.charAt(0).toUpperCase() + en.slice(1)])
);

const DEFAULT_CATEGORIES = [
  { id: 'Vegetables', labelEn: 'Vegetables', labelTe: 'కూరగాయలు', isDailyEssential: true, img: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=200&q=80' },
  { id: 'Fruits', labelEn: 'Fruits', labelTe: 'పండ్లు', isDailyEssential: true, img: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=200&q=80' },
  { id: 'Leafy Greens', labelEn: 'Leafy Greens', labelTe: 'ఆకుకూరలు', isDailyEssential: false, img: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=200&q=80' },
  { id: 'Dairy products', labelEn: 'Dairy products', labelTe: 'పాల ఉత్పత్తులు', isDailyEssential: true, img: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=200&q=80' },
  { id: 'Atta, rice, Oils and dals', labelEn: 'Atta, rice, Oils and dals', labelTe: 'పిండి, బియ్యం, నూనెలు & పప్పులు', isDailyEssential: true, img: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=200&q=80' },
  { id: 'Masala and Dry fruits', labelEn: 'Masala and Dry fruits', labelTe: 'మసాలా & డ్రై ఫ్రూట్స్', isDailyEssential: false, img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=200&q=80' },
  { id: 'Packaged food', labelEn: 'Packaged food', labelTe: 'ప్యాకేజ్డ్ ఫుడ్', isDailyEssential: false, img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=200&q=80' },
  { id: 'Tea, Coffee and more', labelEn: 'Tea, Coffee and more', labelTe: 'టీ, కాఫీ & మరిన్ని', isDailyEssential: false, img: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=200&q=80' },
  { id: 'Icecreams and more', labelEn: 'Icecreams and more', labelTe: 'ఐస్ క్రీమ్స్ & మరిన్ని', isDailyEssential: false, img: 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?auto=format&fit=crop&w=200&q=80' },
  { id: 'Cold drinks and Juices', labelEn: 'Cold drinks and Juices', labelTe: 'కూల్ డ్రింక్స్ & జ్యూస్‌లు', isDailyEssential: false, img: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=200&q=80' },
];

const DEFAULT_COUPONS = [
  { id: 'cp_1', code: 'RYTHU30', title: 'Flat ₹30 OFF on Fresh Orders', subtitle: 'Valid on orders above ₹149', discount: 30, minOrder: 149, active: true, badge: 'POPULAR' },
  { id: 'cp_2', code: 'FARM50', title: 'Flat ₹50 OFF Direct Farm Basket', subtitle: 'Valid on orders above ₹299', discount: 50, minOrder: 299, active: true, badge: 'MEGA SAVER' },
  { id: 'cp_3', code: 'DAIRY20', title: '₹20 Cashback on Morning Milk & Dairy', subtitle: 'Valid on orders above ₹99', discount: 20, minOrder: 99, active: true, badge: 'MORNING' },
];

const QUALITY_GRADES = ['Grade A (Export)', 'Grade A', 'Grade B', 'Organic'];

const DEFAULT_MASTER_CATALOG = [
  { id: 'cat_tomato', nameEn: 'Fresh Tomato', nameTe: 'టమాటా', cat: 'Vegetables', defaultUnit: 'Kg', img: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_onion', nameEn: 'Red Onion', nameTe: 'ఉల్లిపాయలు', cat: 'Vegetables', defaultUnit: 'Kg', img: 'https://images.unsplash.com/photo-1508747705729-e0613307ab6e?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_mango', nameEn: 'Banganapalli Mango', nameTe: 'మామిడిపండు', cat: 'Fruits', defaultUnit: 'Kg', img: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_spinach', nameEn: 'Fresh Spinach (Palakura)', nameTe: 'పాలకూర', cat: 'Leafy Greens', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_milk', nameEn: 'Fresh Farm Buffalo Milk', nameTe: 'చిక్కటి గేదె పాలు', cat: 'Dairy products', defaultUnit: 'Litres', img: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_rice', nameEn: 'Nellore Sona Masuri Rice', nameTe: 'సోనా మసూరి బియ్యం', cat: 'Atta, rice, Oils and dals', defaultUnit: 'Kg', img: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_masala', nameEn: 'Guntur Chilli & Cashew Pack', nameTe: 'మసాలా & జీడిపప్పు', cat: 'Masala and Dry fruits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_packaged', nameEn: 'Crispy Mixture & Snacks', nameTe: 'ప్యాకేజ్డ్ స్నాక్స్', cat: 'Packaged food', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_tea', nameEn: 'Assam Gold Tea & Filter Coffee', nameTe: 'టీ & ఫిల్టర్ కాఫీ', cat: 'Tea, Coffee and more', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_icecream', nameEn: 'Vanilla & Mango Family Pack Ice Cream', nameTe: 'ఐస్ క్రీమ్ ఫ్యామిలీ ప్యాక్', cat: 'Icecreams and more', defaultUnit: 'Litres', img: 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_juice', nameEn: 'Fresh Mango Juice & Cold Drink', nameTe: 'మామిడి జ్యూస్ & కూల్ డ్రింక్', cat: 'Cold drinks and Juices', defaultUnit: 'Litres', img: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=400&q=80' },
];

const AVAILABILITY_SLOTS = [
  'Available Now',
  'After 1 Hour',
  'After 3 Hours',
  'Today Evening 6:00 PM',
  'Tomorrow Morning 6:00 AM',
  'Tomorrow Morning 9:00 AM',
];

const INITIAL_NELLORE_MANDI_RATES = [
  { id: 'mr_1', cropEn: 'Tomato (Hybrid)', cropTe: 'టమాటా', minKg: 18, modalKg: 24, maxKg: 28, mandi: 'Nellore APMC Yard' },
  { id: 'mr_2', cropEn: 'Red Onion', cropTe: 'ఉల్లిపాయలు', minKg: 24, modalKg: 30, maxKg: 35, mandi: 'Nellore APMC Yard' },
  { id: 'mr_3', cropEn: 'Banganapalli Mango', cropTe: 'మామిడిపండు', minKg: 75, modalKg: 88, maxKg: 100, mandi: 'Nellore APMC Yard' },
  { id: 'mr_4', cropEn: 'Green Chillies', cropTe: 'పచ్చిమిర్చి', minKg: 38, modalKg: 46, maxKg: 52, mandi: 'Nellore APMC Yard' },
  { id: 'mr_5', cropEn: 'Nellore Sona Masoori Paddy', cropTe: 'సోనా మసూరి ధాన్యం', minKg: 24, modalKg: 27, maxKg: 30, mandi: 'Nellore APMC Yard' },
];

const INITIAL_PRODUCTS = [
  { id: 'p1', postedByRole: 'farmer', farmerId: 'u_farm_1', farmerName: 'Ramaiah Farm • Kovur, Nellore', sellerLat: 14.4920, sellerLng: 79.9850, distanceKm: 12, nameEn: 'Fresh Tomato', nameTe: 'టమాటా', cat: 'Vegetables', quality: 'Grade A', unit: 'Kg', packLabel: '1 Kg', mrp: 48, retailPrice: 36, farmerDirectPrice: 24, wholesalePrice: 28, minWholesaleQty: 25, stockKg: 500, inStock: true, desc: 'Fresh and juicy country tomatoes harvested this morning from Kovur farms, Nellore.', availableFrom: 'Available Now', img: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=500&q=80' },
  { id: 'p2', postedByRole: 'farmer', farmerId: 'u_farm_2', farmerName: 'Subba Rao Farm • Buchi, Nellore', sellerLat: 14.5360, sellerLng: 79.8820, distanceKm: 18, nameEn: 'Red Onion', nameTe: 'ఉల్లిపాయలు', cat: 'Vegetables', quality: 'Grade A', unit: 'Kg', packLabel: '1 Kg', mrp: 44, retailPrice: 34, farmerDirectPrice: 22, wholesalePrice: 26, minWholesaleQty: 50, stockKg: 800, inStock: true, desc: 'Farm-cured crisp red onions sourced directly from Buchireddypalem growers.', availableFrom: 'Tomorrow Morning 6:00 AM', img: 'https://images.unsplash.com/photo-1508747705729-e0613307ab6e?auto=format&fit=crop&w=500&q=80' },
  { id: 'p3', postedByRole: 'farmer', farmerId: 'u_farm_3', farmerName: 'Rapur Orchards • Nellore', sellerLat: 14.1980, sellerLng: 79.5380, distanceKm: 32, nameEn: 'Banganapalli Mango', nameTe: 'మామిడిపండు', cat: 'Fruits', quality: 'Grade A (Export)', unit: 'Kg', packLabel: '1 Kg', mrp: 140, retailPrice: 110, farmerDirectPrice: 85, wholesalePrice: 95, minWholesaleQty: 20, stockKg: 300, inStock: true, desc: 'Naturally ripened carbide-free Banganapalli mangoes from Rapur orchards.', availableFrom: 'Available Now', img: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=500&q=80' },
  { id: 'p4', postedByRole: 'retail', farmerId: 'u_ret_1', farmerName: 'Sri Lakshmi Fresh Mart • Magunta Layout, Nellore', sellerLat: 14.4426, sellerLng: 79.9865, distanceKm: 6, nameEn: 'Fresh Spinach (Palakura)', nameTe: 'పాలకూర', cat: 'Leafy Greens', quality: 'Organic', unit: 'Grams', packLabel: '500 Grams', mrp: 28, retailPrice: 20, farmerDirectPrice: 14, wholesalePrice: 16, minWholesaleQty: 15, stockKg: 150, inStock: true, desc: 'Pesticide-free tender green spinach bundles harvested at dawn.', availableFrom: 'After 1 Hour', img: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=500&q=80' },
  { id: 'p_dairy_1', postedByRole: 'farmer', farmerId: 'u_farm_4', farmerName: 'Gokulam Dairy Farm • Nellore', sellerLat: 14.4480, sellerLng: 79.9820, distanceKm: 5, nameEn: 'Pure Farm Buffalo Milk', nameTe: 'చిక్కటి గేదె పాలు', cat: 'Dairy products', quality: 'Organic', unit: 'Litres', packLabel: '1 Litre', mrp: 80, retailPrice: 68, farmerDirectPrice: 56, wholesalePrice: 60, minWholesaleQty: 20, stockKg: 200, inStock: true, desc: 'Unadulterated fresh morning buffalo milk from Nellore dairy farms.', availableFrom: 'Available Now', img: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=500&q=80' },
  { id: 'p5', postedByRole: 'wholesale', farmerId: 'u_ws_1', farmerName: 'Nellore Heritage Wholesale Mills • Stonehousepet', sellerLat: 14.4510, sellerLng: 79.9910, distanceKm: 8, nameEn: 'Nellore Sona Masuri Rice', nameTe: 'సోనా మసూరి బియ్యం', cat: 'Atta, rice, Oils and dals', quality: 'Grade A', unit: 'Kg', packLabel: '5 Kg', mrp: 340, retailPrice: 285, farmerDirectPrice: 250, wholesalePrice: 265, minWholesaleQty: 10, stockKg: 1200, inStock: true, desc: 'Authentic aged Nellore Sona Masuri steam rice direct from local rice mills.', availableFrom: 'Available Now', img: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=500&q=80' },
  { id: 'p_masala_1', postedByRole: 'wholesale', farmerId: 'u_ws_1', farmerName: 'Nellore Spice & Dry Fruit Traders', sellerLat: 14.4510, sellerLng: 79.9910, distanceKm: 7, nameEn: 'Premium Cashew & Garam Masala Pack', nameTe: 'జీడిపప్పు & గరం మసాలా', cat: 'Masala and Dry fruits', quality: 'Grade A (Export)', unit: 'Grams', packLabel: '250 Grams', mrp: 240, retailPrice: 195, farmerDirectPrice: 165, wholesalePrice: 175, minWholesaleQty: 10, stockKg: 300, inStock: true, desc: 'Whole W240 cashews and aromatic home-ground spices.', availableFrom: 'Available Now', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=500&q=80' },
  { id: 'p_pkg_1', postedByRole: 'retail', farmerId: 'u_ret_1', farmerName: 'Sri Lakshmi Fresh Mart • Magunta Layout, Nellore', sellerLat: 14.4426, sellerLng: 79.9865, distanceKm: 4, nameEn: 'Nellore Karam Mixture & Biscuits', nameTe: 'కారం మిక్చర్ & బిస్కెట్లు', cat: 'Packaged food', quality: 'Grade A', unit: 'Grams', packLabel: '500 Grams', mrp: 120, retailPrice: 95, farmerDirectPrice: 80, wholesalePrice: 85, minWholesaleQty: 15, stockKg: 250, inStock: true, desc: 'Freshly packed crunchy savory mixture and bakery biscuits.', availableFrom: 'Available Now', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=500&q=80' },
  { id: 'p_tea_1', postedByRole: 'retail', farmerId: 'u_ret_1', farmerName: 'Sri Lakshmi Fresh Mart • Magunta Layout, Nellore', sellerLat: 14.4426, sellerLng: 79.9865, distanceKm: 4, nameEn: 'Strong Dust Tea & Filter Coffee Powder', nameTe: 'టీ పొడి & ఫిల్టర్ కాఫీ', cat: 'Tea, Coffee and more', quality: 'Grade A', unit: 'Grams', packLabel: '250 Grams', mrp: 150, retailPrice: 125, farmerDirectPrice: 105, wholesalePrice: 112, minWholesaleQty: 12, stockKg: 180, inStock: true, desc: 'Rich aroma Assam tea dust and Chikmagalur filter coffee blend.', availableFrom: 'Available Now', img: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=500&q=80' },
  { id: 'p_ice_1', postedByRole: 'retail', farmerId: 'u_ret_1', farmerName: 'Sri Lakshmi Fresh Mart • Magunta Layout, Nellore', sellerLat: 14.4426, sellerLng: 79.9865, distanceKm: 4, nameEn: 'Alphonso Mango & Vanilla Ice Cream Tub', nameTe: 'మామిడి & వెనీలా ఐస్ క్రీమ్', cat: 'Icecreams and more', quality: 'Grade A', unit: 'Litres', packLabel: '1 Litre', mrp: 220, retailPrice: 185, farmerDirectPrice: 155, wholesalePrice: 165, minWholesaleQty: 10, stockKg: 90, inStock: true, desc: 'Creamy real-milk Alphonso mango and vanilla family tub.', availableFrom: 'Available Now', img: 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?auto=format&fit=crop&w=500&q=80' },
  { id: 'p_juice_1', postedByRole: 'retail', farmerId: 'u_ret_1', farmerName: 'Sri Lakshmi Fresh Mart • Magunta Layout, Nellore', sellerLat: 14.4426, sellerLng: 79.9865, distanceKm: 4, nameEn: 'Chilled Mango Pulp Juice & Cola Pack', nameTe: 'మామిడి జ్యూస్ & కూల్ డ్రింక్', cat: 'Cold drinks and Juices', quality: 'Grade A', unit: 'Litres', packLabel: '1 Litre', mrp: 90, retailPrice: 75, farmerDirectPrice: 60, wholesalePrice: 65, minWholesaleQty: 20, stockKg: 300, inStock: true, desc: 'Refreshing chilled fruit juice and carbonated cold drinks.', availableFrom: 'Available Now', img: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=500&q=80' },
];

// Accurate Haversine Distance + Nellore Traffic ETA Helper
function formatOrderDateLabel(ord) {
  const ts = Number(ord?.deliveredAt || ord?.createdAt || 0);
  if (!ts || Number.isNaN(ts)) {
    const raw = String(ord?.date || '');
    return raw.replace(/^Today,\s*/i, '').trim() || 'Recent';
  }
  const d = new Date(ts);
  const now = new Date();
  const timePart = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  const isToday =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    d.getFullYear() === yesterday.getFullYear() &&
    d.getMonth() === yesterday.getMonth() &&
    d.getDate() === yesterday.getDate();

  if (isToday) return `Today, ${timePart}`;
  if (isYesterday) return `Yesterday, ${timePart}`;
  const datePart = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  return `${datePart}, ${timePart}`;
}

function calculateAccurateDistanceKm(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 2.4;
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.max(0.4, Number((R * c).toFixed(1)));
}

function calculateRiderDistanceFee(distanceKm) {
  const dist = Math.max(0.4, Number(distanceKm) || 2.4);
  if (dist <= 3) return 25;
  return Math.round(dist * 5);
}

function getSellerCommissionRateByRole(role, fallbackPct = 5) {
  const r = String(role || '').toLowerCase();
  if (r === 'farmer') return 3;
  if (r === 'retail') return 4;
  if (r === 'wholesale') return 5;
  return Number(fallbackPct) || 5;
}

function getTrafficAndDeliveryEta(distanceKm, status = 'Order Placed') {
  const hr = new Date().getHours();
  const isPeakTraffic = (hr >= 8 && hr <= 11) || (hr >= 17 && hr <= 21);
  const trafficLabel = isPeakTraffic ? 'Moderate Traffic' : 'Smooth Traffic';
  const speedMinPerKm = isPeakTraffic ? 3.8 : 2.5;
  const prepMins = status === 'Order Placed' ? 8 : status === 'Order Partially Accepted' || status === 'Order Fully Accepted' ? 5 : status === 'Partner Assigned' ? 3 : 0;
  const travelMins = Math.max(4, Math.round((distanceKm || 2.4) * speedMinPerKm));
  if (status === 'Delivered') return { etaMinutes: 0, trafficLabel, distanceKm: distanceKm || 2.4 };
  return { etaMinutes: prepMins + travelMins, trafficLabel, distanceKm: distanceKm || 2.4 };
}

function buildRoleAwareGoogleMapsUrl(ord, userRole, currentLat, currentLng, phaseOverride = null) {
  const riderLat = currentLat || ord?.driverLat || 14.4380;
  const riderLng = currentLng || ord?.driverLng || 79.9810;
  const acceptedStop = (ord?.pickupStops || []).find((s) => s.stopStatus === 'Accepted' && !s.pickedUp) || (ord?.pickupStops || [])[0];
  const shopLat = acceptedStop?.sellerLat || ord?.sellerLat || 14.4498;
  const shopLng = acceptedStop?.sellerLng || ord?.sellerLng || 79.9882;
  const custLat = ord?.buyerLat || 14.4345;
  const custLng = ord?.buyerLng || 79.9781;

  const isPickupPhase =
    phaseOverride === 'pickup' ||
    (phaseOverride !== 'delivery' &&
      userRole === 'delivery' &&
      ['Order Placed', 'Order Partially Accepted', 'Order Fully Accepted', 'Partner Assigned'].includes(ord?.status) &&
      !acceptedStop?.pickedUp);

  if (isPickupPhase) {
    return `https://www.google.com/maps/dir/?api=1&origin=${riderLat},${riderLng}&destination=${shopLat},${shopLng}&travelmode=driving`;
  }
  return `https://www.google.com/maps/dir/?api=1&origin=${riderLat},${riderLng}&destination=${custLat},${custLng}&travelmode=driving`;
}

function getDynamicRouteGeometry(ord, liveLatOverride = null, liveLngOverride = null, headingToPickup = false) {
  const acceptedStop = (ord?.pickupStops || []).find((s) => s.stopStatus === 'Accepted' && !s.pickedUp) || (ord?.pickupStops || [])[0];
  const pLat = Number(acceptedStop?.sellerLat || ord?.sellerLat) || 14.4498;
  const pLng = Number(acceptedStop?.sellerLng || ord?.sellerLng) || 79.9882;
  const cLat = Number(ord?.buyerLat) || 14.4345;
  const cLng = Number(ord?.buyerLng) || 79.9781;

  const rawRLat = liveLatOverride ?? ord?.driverLat;
  const rawRLng = liveLngOverride ?? ord?.driverLng;
  const hasLiveRider = rawRLat !== undefined && rawRLat !== null && rawRLng !== undefined && rawRLng !== null;
  const rLat = hasLiveRider ? Number(rawRLat) : pLat;
  const rLng = hasLiveRider ? Number(rawRLng) : pLng;

  const destLat = headingToPickup ? pLat : cLat;
  const destLng = headingToPickup ? pLng : cLng;

  const spanLat = Math.max(0.004, Math.abs(destLat - rLat) * 1.6);
  const spanLng = Math.max(0.004, Math.abs(destLng - rLng) * 1.6);

  const deltaLat = rLat - destLat;
  const deltaLng = rLng - destLng;

  const normX = Math.max(-1, Math.min(1, deltaLng / spanLng));
  const normY = Math.max(-1, Math.min(1, -deltaLat / spanLat));

  const endX = Math.round(160 + (normX >= 0 ? -68 : 68));
  const endY = Math.round(112 + (normY >= 0 ? -48 : 48));

  const riderX = Math.round(endX + normX * 82);
  const riderY = Math.round(endY + normY * 62);

  const bendX = riderX;
  const bendY = endY;
  const livePathD = `M ${riderX} ${riderY} L ${bendX} ${bendY} L ${endX} ${endY}`;

  const originX = Math.round(riderX + normX * 28);
  const originY = Math.round(riderY + normY * 22);
  const trailPathD = `M ${originX} ${originY} L ${riderX} ${riderY}`;

  return {
    startX: originX,
    startY: originY,
    endX,
    endY,
    riderX,
    riderY,
    livePathD,
    trailPathD,
  };
}

const sendPushNotificationToTokens = async (tokens, title, body) => {
  const cleanTokens = [...new Set((tokens || []).filter(Boolean))];
  if (cleanTokens.length === 0) return;
  try {
    await fetch('/api/send-push', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tokens: cleanTokens, title, body }),
    });
  } catch {}
};

const compressImageFileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSide = 360;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

// Real On-Device AI Vision + Color/Damage Inspector for Concern Photo Verification
const analyzeProduceImageVisually = (dataUrl, orderedItemName, issueType) =>
  new Promise((resolve) => {
    const imgEl = new window.Image();
    imgEl.crossOrigin = 'anonymous';
    imgEl.onload = async () => {
      try {
        // 1. Pixel & Color Distribution Analysis (detects phone screenshots, blank/document images, or produce colors & dark rot spots)
        const canvas = document.createElement('canvas');
        const w = 96;
        const h = 96;
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(imgEl, 0, 0, w, h);
        const { data } = ctx.getImageData(0, 0, w, h);

        let totalPixels = w * h;
        let nearWhiteOrGray = 0;
        let darkRotSpots = 0;
        let redOrangePixels = 0;
        let greenPixels = 0;
        let yellowPixels = 0;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;

          if (sat < 0.14 && maxC > 215) nearWhiteOrGray++;
          if (maxC < 65) darkRotSpots++;
          if (r > 135 && r > g * 1.35 && r > b * 1.45) redOrangePixels++;
          if (g > 110 && g > r * 1.15 && g > b * 1.2) greenPixels++;
          if (r > 165 && g > 145 && b < 95) yellowPixels++;
        }

        const whiteRatio = nearWhiteOrGray / totalPixels;
        const darkRatio = darkRotSpots / totalPixels;
        const redRatio = redOrangePixels / totalPixels;
        const greenRatio = greenPixels / totalPixels;
        const yellowRatio = yellowPixels / totalPixels;

        // 2. Run MobileNet Neural Network Vision Classifier if loaded
        let predictions = [];
        try {
          if (!window.__rythuMobileNetPromise && window.mobilenet) {
            window.__rythuMobileNetPromise = window.mobilenet.load({ version: 2, alpha: 0.5 });
          }
          if (window.__rythuMobileNetPromise) {
            const model = await Promise.race([
              window.__rythuMobileNetPromise,
              new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 4500)),
            ]);
            predictions = await model.classify(imgEl, 5);
          }
        } catch {}

        const topLabels = predictions.map((p) => (p.className || '').toLowerCase());
        const topLabelReadable = predictions[0]?.className ? predictions[0].className.split(',')[0] : '';

        // Non-produce / fake photo categories
        const nonProduceKeywords = [
          'screen', 'monitor', 'web site', 'menu', 'envelope', 'book', 'comic', 'packet', 'carton',
          'laptop', 'cellular telephone', 'mobile', 'keyboard', 'mouse', 'shoe', 'sandal', 'shirt',
          'jersey', 'suit', 'person', 'face', 'selfie', 'car', 'wheel', 'wall', 'floor', 'pillow',
          'television', 'remote', 'bottle', 'cup', 'mug', 'plate', 'chair', 'table', 'bed', 'clock',
          'watch', 'glasses', 'sunglasses', 'hand', 'finger', 'dog', 'cat', 'bird', 'toy'
        ];

        const produceSynonyms = {
          pomegranate: ['pomegranate', 'fig', 'custard apple', 'strawberry', 'apple', 'red'],
          tomato: ['tomato', 'pomegranate', 'bell pepper', 'persimmon', 'apple'],
          onion: ['onion', 'garlic', 'shallot', 'turnip', 'potato'],
          potato: ['potato', 'yam', 'ginger', 'mushroom', 'brown'],
          mango: ['mango', 'papaya', 'peach', 'orange', 'lemon', 'banana', 'squash'],
          banana: ['banana', 'plantain', 'cucumber', 'zucchini', 'corn'],
          spinach: ['spinach', 'cabbage', 'broccoli', 'lettuce', 'kale', 'cucumber', 'zucchini', 'artichoke', 'cardoon', 'herb'],
          palakura: ['spinach', 'cabbage', 'broccoli', 'lettuce', 'kale', 'cucumber', 'herb'],
          brinjal: ['eggplant', 'aubergine', 'zucchini', 'cucumber', 'fig'],
          okra: ['okra', 'zucchini', 'cucumber', 'green bean', 'pepper'],
          chilli: ['chili', 'chilli', 'pepper', 'jalapeno', 'cayenne', 'cucumber'],
          carrot: ['carrot', 'sweet potato', 'squash', 'pumpkin', 'orange'],
          milk: ['milk', 'carton', 'jug', 'pitcher', 'bottle', 'packet', 'dairy'],
          rice: ['rice', 'grain', 'sack', 'bag', 'flour', 'cereal'],
        };

        const itemLower = (orderedItemName || '').toLowerCase();
        const isDairyOrPackaged = ['milk', 'curd', 'ghee', 'rice', 'atta', 'oil', 'dal', 'masala', 'cashew', 'tea', 'coffee', 'mixture', 'biscuit', 'ice cream', 'juice', 'cola'].some((k) => itemLower.includes(k));

        // Detect screenshot / UI image (high white/uniform UI ratio & non-packaged produce)
        if (!isDairyOrPackaged && whiteRatio > 0.58 && redRatio < 0.08 && greenRatio < 0.08 && yellowRatio < 0.08) {
          resolve({
            isMatch: false,
            statusBadge: '❌ Fake / Screenshot Detected',
            reply: `⚠️ Fake / Mismatch Photo Detected: మీరు అప్‌లోడ్ చేసినది "${orderedItemName}" యొక్క అసలు ఫోటో కాదు (ఇది ఫోన్ స్క్రీన్‌షాట్ లేదా వేరే డాక్యుమెంట్/బ్యాక్‌గ్రౌండ్ చిత్రంలా ఉంది). దయచేసి "${orderedItemName}" ఐటమ్ యొక్క నిజమైన లైవ్ ఫోటో తీసి మళ్లీ అప్‌లోడ్ చేయండి.`,
          });
          return;
        }

        if (predictions.length > 0) {
          const detectedNonProduce = !isDairyOrPackaged && topLabels.some((lbl) =>
            nonProduceKeywords.some((bad) => lbl.includes(bad))
          );

          // Find matching synonym list for ordered item
          let expectedKeys = [];
          Object.entries(produceSynonyms).forEach(([prodKey, syns]) => {
            if (itemLower.includes(prodKey)) expectedKeys.push(...syns);
          });
          if (expectedKeys.length === 0) {
            expectedKeys = itemLower.split(/[^a-z]+/).filter((w) => w.length >= 3);
          }

          const labelMatchesItem = topLabels.some((lbl) =>
            expectedKeys.some((syn) => lbl.includes(syn))
          );

          // Check if AI clearly sees a DIFFERENT fruit/vegetable
          const otherProduceList = ['banana', 'orange', 'lemon', 'pineapple', 'strawberry', 'watermelon', 'cabbage', 'broccoli', 'cauliflower', 'corn', 'mushroom', 'cucumber', 'carrot', 'potato', 'bell pepper', 'apple', 'pomegranate', 'mango'];
          const detectedOtherProduce = otherProduceList.find(
            (op) => !expectedKeys.includes(op) && topLabels.some((lbl) => lbl.includes(op))
          );

          if (detectedNonProduce || detectedOtherProduce || (!labelMatchesItem && predictions[0].probability > 0.28)) {
            const seenDesc = topLabelReadable ? ` (${topLabelReadable})` : '';
            resolve({
              isMatch: false,
              statusBadge: '❌ Product Mismatch Detected',
              reply: `⚠️ Product Mismatch: మీరు ఆర్డర్ చేసిన ఐటమ్ "${orderedItemName}", కానీ మీరు అప్‌లోడ్ చేసిన ఫోటోలో వేరే వస్తువు/పదార్థం${seenDesc} కనిపిస్తోంది! ఇది "${orderedItemName}" అసలు ఫోటో కాదు. దయచేసి "${orderedItemName}" యొక్క స్పష్టమైన ఫోటోను మళ్లీ అప్‌లోడ్ చేయండి.`,
            });
            return;
          }
        }

        // Color sanity check for fresh fruits/vegetables
        if (!isDairyOrPackaged && redRatio < 0.03 && greenRatio < 0.03 && yellowRatio < 0.03 && darkRatio < 0.12) {
          resolve({
            isMatch: false,
            statusBadge: '❌ Unclear / Mismatch Photo',
            reply: `⚠️ ఫోటో స్పష్టంగా లేదు లేదా "${orderedItemName}" రంగు/ఆకారం సరిపోలడం లేదు. దయచేసి మంచి వెలుతురులో "${orderedItemName}" యొక్క స్పష్టమైన ఫోటో తీసి మళ్లీ అప్‌లోడ్ చేయండి.`,
          });
          return;
        }

        // Matched item — now assess visible damage/spoilage cues!
        const hasVisibleRotOrDamage = darkRatio >= 0.09;
        const damageNote = hasVisibleRotOrDamage
          ? `ఫోటోలో "${orderedItemName}" పై నల్లటి/పాడైన మచ్చలు (${Math.round(darkRatio * 100)}% dark/damaged area) స్పష్టంగా కనిపిస్తున్నాయి. మీ "${issueType}" క్లెయిమ్ సరైనదిగా నిర్ధారించబడింది.`
          : `ఫోటోలో "${orderedItemName}" ఐటమ్ గుర్తించబడింది. "${issueType}" సమస్యకు సంబంధించి తక్షణ పరిష్కారం లేదా Admin Second Verification ద్వారా Refund / Replacement పొందవచ్చు.`;

        resolve({
          isMatch: true,
          statusBadge: `✓ AI Verified: ${orderedItemName}`,
          reply: `✓ AI Verification: ${damageNote}`,
        });
      } catch {
        resolve({
          isMatch: true,
          statusBadge: `✓ Photo Attached (${orderedItemName})`,
          reply: `ఫోటో అప్‌లోడ్ అయింది. "${orderedItemName}" పై "${issueType}" సమస్యను Admin Second Verification కు పంపి Refund లేదా Replacement పొందవచ్చు.`,
        });
      }
    };
    imgEl.onerror = () =>
      resolve({
        isMatch: false,
        statusBadge: '❌ Invalid Image File',
        reply: 'ఫోటో లోడ్ కాలేదు. దయచేసి సరైన ఫోటోను మళ్లీ అప్‌లోడ్ చేయండి.',
      });
    imgEl.src = dataUrl;
  });

const PaymentBadge = ({ type }) => {
  if (type === 'phonepe') return <span className="h-8 w-8 rounded-xl bg-[#5F259F] text-white font-black text-xs flex items-center justify-center shadow-sm">पे</span>;
  if (type === 'gpay') return <span className="h-8 w-8 rounded-xl bg-white border border-gray-200 text-[#1A73E8] font-black text-xs flex items-center justify-center shadow-sm">G</span>;
  if (type === 'paytm') return <span className="h-8 w-8 rounded-xl bg-[#00BAF2] text-[#002970] font-black text-[9px] flex items-center justify-center shadow-sm">Paytm</span>;
  if (type === 'cred') return <span className="h-8 w-8 rounded-xl bg-slate-900 text-amber-300 font-black text-[9px] flex items-center justify-center shadow-sm">CRED</span>;
  if (type === 'card') return <span className="h-8 w-8 rounded-xl bg-slate-800 text-white font-black text-[9px] flex items-center justify-center shadow-sm">CARD</span>;
  return (
    <span className="h-8 w-8 rounded-xl bg-emerald-100 text-[#15803D] flex items-center justify-center shadow-sm">
      <Wallet className="h-4 w-4" />
    </span>
  );
};

// Real-Road Live Tracking Map:
// 1. Seller / Shop / Farmer Pickup Tracking (`trackingMode === 'seller_pickup'`):
//    - Enabled as soon as the seller accepts the order (when status is NOT 'Delivered' and stop is NOT yet picked up).
//    - Shows Delivery Partner current live location (`🛵`) -> Shop/Farm (`🏪`) route & remaining distance/ETA.
//    - Automatically stops (`!st.pickedUp` / `ord.status !== 'Delivered'`) as soon as the order is picked up!
// 2. Delivery Partner Active Tracking (`trackingMode === 'delivery_active'`):
//    - Before pickup (`isHeadingToPickup === true`): shows live route from Delivery Partner (`🛵`) to Pickup location (`🏪`).
//    - After pickup (`isHeadingToPickup === false`): shows live route from Delivery Partner (`🛵`) to Buyer/Customer delivery location (`🏠`).
// 3. Buyer / Customer Delivery Tracking (`trackingMode === 'buyer_delivery'`):
//    - Enabled ONLY when status === 'Out for Delivery', drawing remaining route from `🛵` to `🏠`.
const LiveScooterMap = ({
  lat,
  lng,
  title,
  height = 215,
  badgeText,
  routeUrl,
  orderObj,
  isHeadingToPickup = false,
  showRouteAction = false,
  trackingMode = 'buyer_delivery',
}) => {
  const mapDivRef = useRef(null);
  const leafletMapRef = useRef(null);
  const layersRef = useRef({ riderMarker: null, homeMarker: null, pickupMarker: null, routeLine: null });
  const [roadStats, setRoadStats] = useState(null);

  const isSellerPickupMode = trackingMode === 'seller_pickup';
  const isDeliveryPartnerMode = trackingMode === 'delivery_active';

  const isTrackingActive = isDeliveryPartnerMode
    ? orderObj?.status !== 'Delivered'
    : isSellerPickupMode
    ? !isHeadingToPickup && orderObj?.status !== 'Delivered'
    : orderObj?.status === 'Out for Delivery';

  const acceptedStop =
    (orderObj?.pickupStops || []).find((s) => s.stopStatus === 'Accepted' && !s.pickedUp) ||
    (orderObj?.pickupStops || []).find((s) => s.stopStatus === 'Accepted') ||
    (orderObj?.pickupStops || [])[0];
  const pickupLat = Number(acceptedStop?.sellerLat || orderObj?.sellerLat) || 14.4498;
  const pickupLng = Number(acceptedStop?.sellerLng || orderObj?.sellerLng) || 79.9882;
  const dropLat = Number(orderObj?.buyerLat) || 14.4345;
  const dropLng = Number(orderObj?.buyerLng) || 79.9781;

  const riderLat = Number(orderObj?.driverLat ?? lat) || pickupLat;
  const riderLng = Number(orderObj?.driverLng ?? lng) || pickupLng;

  const headingToPickupNow = isDeliveryPartnerMode ? Boolean(isHeadingToPickup) : false;
  const targetLat = headingToPickupNow ? pickupLat : isSellerPickupMode ? pickupLat : dropLat;
  const targetLng = headingToPickupNow ? pickupLng : isSellerPickupMode ? pickupLng : dropLng;

  useEffect(() => {
    if (!isTrackingActive) return;
    let cancelled = false;

    const initOrUpdateMap = () => {
      const L = window.L;
      if (!L || !mapDivRef.current) return false;

      if (!leafletMapRef.current) {
        const map = L.map(mapDivRef.current, {
          zoomControl: false,
          attributionControl: false,
        }).setView([riderLat, riderLng], 15);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
        }).addTo(map);

        leafletMapRef.current = map;
      }

      const map = leafletMapRef.current;
      const routeColor = '#15803D';

      const riderIcon = L.divIcon({
        className: 'rythu-rider-pin',
        html: `<div style="width:34px;height:34px;border-radius:50%;background:#ffffff;border:3px solid ${routeColor};box-shadow:0 3px 10px rgba(0,0,0,0.28);display:flex;align-items:center;justify-content:center;font-size:17px;">🛵</div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      });

      const homeIcon = L.divIcon({
        className: 'rythu-home-pin',
        html: `<div style="width:32px;height:32px;border-radius:50%;background:#ffffff;border:2.5px solid #0F5132;box-shadow:0 3px 8px rgba(0,0,0,0.25);display:flex;align-items:center;justify-content:center;font-size:16px;">🏠</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const pickupIcon = L.divIcon({
        className: 'rythu-pickup-pin',
        html: `<div style="width:30px;height:30px;border-radius:50%;background:#FFF7ED;border:2.5px solid #EA580C;box-shadow:0 3px 8px rgba(0,0,0,0.24);display:flex;align-items:center;justify-content:center;font-size:15px;">🏪</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

      if (layersRef.current.riderMarker) {
        layersRef.current.riderMarker.setLatLng([riderLat, riderLng]);
        layersRef.current.riderMarker.setIcon(riderIcon);
      } else {
        layersRef.current.riderMarker = L.marker([riderLat, riderLng], { icon: riderIcon, zIndexOffset: 1000 }).addTo(map);
      }

      if (headingToPickupNow || isSellerPickupMode) {
        if (layersRef.current.pickupMarker) {
          layersRef.current.pickupMarker.setLatLng([pickupLat, pickupLng]);
          layersRef.current.pickupMarker.setIcon(pickupIcon);
        } else {
          layersRef.current.pickupMarker = L.marker([pickupLat, pickupLng], { icon: pickupIcon }).addTo(map);
        }
      } else {
        if (layersRef.current.homeMarker) {
          layersRef.current.homeMarker.setLatLng([dropLat, dropLng]);
          layersRef.current.homeMarker.setIcon(homeIcon);
        } else {
          layersRef.current.homeMarker = L.marker([dropLat, dropLng], { icon: homeIcon }).addTo(map);
        }
        if (layersRef.current.pickupMarker) {
          layersRef.current.pickupMarker.setLatLng([pickupLat, pickupLng]);
          layersRef.current.pickupMarker.setIcon(pickupIcon);
        } else {
          layersRef.current.pickupMarker = L.marker([pickupLat, pickupLng], { icon: pickupIcon }).addTo(map);
        }
      }

      const routeUrlApi = `https://router.project-osrm.org/route/v1/driving/${riderLng},${riderLat};${targetLng},${targetLat}?overview=full&geometries=geojson`;

      fetch(routeUrlApi)
        .then((r) => r.json())
        .then((data) => {
          if (cancelled || !leafletMapRef.current) return;
          const route = data?.routes?.[0];
          const coords = route?.geometry?.coordinates;
          const remainingLatLngs =
            Array.isArray(coords) && coords.length > 1
              ? coords.map(([lo, la]) => [la, lo])
              : [
                  [riderLat, riderLng],
                  [targetLat, targetLng],
                ];

          if (route?.distance !== undefined) {
            setRoadStats({
              distM: Math.round(route.distance),
              mins: Math.max(1, Math.round((route.duration || 120) / 60)),
            });
          }

          if (layersRef.current.routeLine) {
            layersRef.current.routeLine.setLatLngs(remainingLatLngs);
            layersRef.current.routeLine.setStyle({ color: routeColor, dashArray: null });
          } else {
            layersRef.current.routeLine = L.polyline(remainingLatLngs, {
              color: routeColor,
              weight: 5,
              opacity: 0.92,
            }).addTo(map);
          }

          map.fitBounds(
            L.latLngBounds([
              [riderLat, riderLng],
              [targetLat, targetLng],
            ]),
            { padding: [34, 34], maxZoom: 16 }
          );
        })
        .catch(() => {
          if (cancelled || !leafletMapRef.current) return;
          const fallbackRemaining = [
            [riderLat, riderLng],
            [targetLat, targetLng],
          ];
          if (layersRef.current.routeLine) {
            layersRef.current.routeLine.setLatLngs(fallbackRemaining);
          } else {
            layersRef.current.routeLine = L.polyline(fallbackRemaining, {
              color: routeColor,
              weight: 5,
            }).addTo(map);
          }
          map.fitBounds(L.latLngBounds(fallbackRemaining), { padding: [34, 34], maxZoom: 16 });
        });

      return true;
    };

    if (!initOrUpdateMap()) {
      const retryTimer = setInterval(() => {
        if (initOrUpdateMap()) clearInterval(retryTimer);
      }, 250);
      return () => {
        cancelled = true;
        clearInterval(retryTimer);
      };
    }

    return () => {
      cancelled = true;
    };
  }, [isTrackingActive, isSellerPickupMode, headingToPickupNow, riderLat, riderLng, pickupLat, pickupLng, dropLat, dropLng, targetLat, targetLng, showRouteAction]);

  useEffect(() => {
    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
        layersRef.current = { riderMarker: null, homeMarker: null, pickupMarker: null, routeLine: null };
      }
    };
  }, []);

  if (!isTrackingActive) {
    if (isSellerPickupMode && isHeadingToPickup) {
      return (
        <div className="bg-emerald-50/90 border border-emerald-200 rounded-xl p-2.5 text-center">
          <p className="text-[11px] font-extrabold text-[#15803D]">✓ Order Picked Up — Live pickup tracking stopped</p>
        </div>
      );
    }
    return (
      <div className="bg-emerald-50/90 border border-emerald-200 rounded-2xl p-3.5 text-center space-y-1">
        <p className="text-xs font-extrabold text-[#0F5132]">Status: {orderObj?.status || 'Order Placed'}</p>
        <p className="text-[10px] font-bold text-slate-600">
          Live GPS tracking activates once the order is Out for Delivery from Shop/Farm to Home.
        </p>
      </div>
    );
  }

  const liveBadge = roadStats
    ? `${headingToPickupNow || isSellerPickupMode ? '🛵 To Pickup' : '🛵 To Delivery'}: ${roadStats.distM < 1000 ? `${roadStats.distM} m` : `${(roadStats.distM / 1000).toFixed(1)} km`} • ~${roadStats.mins} min`
    : badgeText;

  return (
    <div className="relative w-full rounded-3xl overflow-hidden border-2 border-[#15803D] shadow-md bg-[#EEF2F6]" style={{ height }}>
      <div ref={mapDivRef} title={title} style={{ width: '100%', height: '100%', zIndex: 1 }} />
      {showRouteAction && routeUrl && (
        <a
          href={routeUrl}
          target="_blank"
          rel="noreferrer"
          style={{ zIndex: 500 }}
          className="absolute top-2.5 right-2.5 bg-white/95 text-[#15803D] border border-emerald-200 text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow flex items-center space-x-1"
        >
          <Navigation className="h-3 w-3" />
          <span>{headingToPickupNow ? 'Route to Pick up' : 'Route to Delivery'}</span>
        </a>
      )}
      {liveBadge && (
        <span
          style={{ zIndex: 500 }}
          className="absolute bottom-2 left-2 bg-slate-900/90 text-white text-[10px] font-extrabold px-3 py-1 rounded-full"
        >
          {liveBadge}
        </span>
      )}
    </div>
  );
};

const isValidIndianMobile = (num) => /^[6-9]\d{9}$/.test(num);
const isValidEmail = (em) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.trim());

const buildPaymentLaunchUrl = (mode, upiId, amount) => {
  const pa = encodeURIComponent(upiId);
  const pn = encodeURIComponent('Rythu Basket Nellore');
  const am = Number(amount || 1).toFixed(2);
  const query = `pa=${pa}&pn=${pn}&am=${am}&cu=INR`;

  if (mode === 'phonepe') return `phonepe://pay?${query}`;
  if (mode === 'gpay') return `tez://upi/pay?${query}`;
  if (mode === 'paytm') return `paytmmp://pay?${query}`;
  return `upi://pay?${query}`;
};

const buildPickupStopsFromItems = (itemsArr) => {
  const stopMap = new Map();
  itemsArr.forEach((item) => {
    const sellerKey = `${item.postedByRole || 'farmer'}__${item.sellerName || 'Rythu Hub'}`;
    if (!stopMap.has(sellerKey)) {
      stopMap.set(sellerKey, {
        stopId: 'stop_' + (stopMap.size + 1),
        sellerId: item.sellerId || null,
        sellerName: item.sellerName || 'Rythu Basket Hub, Nellore',
        sellerRole: item.postedByRole || 'farmer',
        sellerLat: item.sellerLat || 14.4450,
        sellerLng: item.sellerLng || 79.9850,
        itemsSummary: [`${item.qty} ${item.unit || 'Kg'} ${item.name}`],
        stopSubtotal: item.price * item.qty,
        stopStatus: 'Pending',
        acceptedByUserId: null,
        acceptedByUserName: null,
        pickedUp: false,
      });
    } else {
      const existing = stopMap.get(sellerKey);
      existing.itemsSummary.push(`${item.qty} ${item.unit || 'Kg'} ${item.name}`);
      existing.stopSubtotal += item.price * item.qty;
    }
  });
  return Array.from(stopMap.values());
};

const computeOrderAcceptanceStatus = (stops, currentStatus) => {
  if (['Partner Assigned', 'Out for Delivery', 'Delivered'].includes(currentStatus)) {
    return currentStatus;
  }
  const activeStops = stops.filter((s) => s.stopStatus !== 'Declined');
  if (activeStops.length === 0) return 'Order Placed';
  const acceptedCount = activeStops.filter((s) => s.stopStatus === 'Accepted').length;
  if (acceptedCount === 0) return 'Order Placed';
  if (acceptedCount < activeStops.length) return 'Order Partially Accepted';
  return 'Order Fully Accepted';
};

export default function App() {
  useEffect(() => {
    const animStyleId = 'rythu-global-role-animations';
    if (!document.getElementById(animStyleId)) {
      const styleEl = document.createElement('style');
      styleEl.id = animStyleId;
      styleEl.textContent = `\n        @keyframes rbFadeSlideUp {\n          from { opacity: 0; transform: translateY(14px) scale(0.985); }\n          to { opacity: 1; transform: translateY(0) scale(1); }}\n        @keyframes rbSoftFloat {\n          0%, 100% { transform: translateY(0px); }\n          50% { transform: translateY(-4px); }}\n        @keyframes rbCardPop {\n          from { opacity: 0; transform: scale(0.96); }\n          to { opacity: 1; transform: scale(1); }}\n        main { animation: rbFadeSlideUp 0.34s cubic-bezier(0.22, 1, 0.36, 1) both; }\n        main > div, main > section, main > form { animation: rbFadeSlideUp 0.38s cubic-bezier(0.22, 1, 0.36, 1) both; }\n        main > div:nth-child(2), main > section:nth-child(2) { animation-delay: 0.04s; }\n        main > div:nth-child(3), main > section:nth-child(3) { animation-delay: 0.08s; }\n        main > div:nth-child(4), main > section:nth-child(4) { animation-delay: 0.12s; }\n        main .grid > button, main .grid > div { animation: rbCardPop 0.35s ease-out both; }\n        main .grid > button:nth-child(2n), main .grid > div:nth-child(2n) { animation-delay: 0.04s; }\n        main .grid > button:nth-child(3n), main .grid > div:nth-child(3n) { animation-delay: 0.08s; }\n        button { transition: transform 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease; }\n        button:active { transform: scale(0.96); }\n        img { transition: transform 0.35s ease; }\n      `;
      document.head.appendChild(styleEl);
    }

    const id = 'rythu-google-fonts';
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+Telugu:wght@500;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap';
      document.head.appendChild(link);
    }
    if (!document.getElementById('leaflet-css')) {
      const lCss = document.createElement('link');
      lCss.id = 'leaflet-css';
      lCss.rel = 'stylesheet';
      lCss.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(lCss);
    }
    if (!document.getElementById('leaflet-js')) {
      const lJs = document.createElement('script');
      lJs.id = 'leaflet-js';
      lJs.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      lJs.async = true;
      document.head.appendChild(lJs);
    }
    if (!document.getElementById('exceljs-cdn')) {
      const eJs = document.createElement('script');
      eJs.id = 'exceljs-cdn';
      eJs.src = 'https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js';
      eJs.async = true;
      document.head.appendChild(eJs);
    }
    if (!document.getElementById('tfjs-cdn')) {
      const tfJs = document.createElement('script');
      tfJs.id = 'tfjs-cdn';
      tfJs.src = 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.20.0/dist/tf.min.js';
      tfJs.async = true;
      tfJs.onload = () => {
        if (!document.getElementById('mobilenet-cdn')) {
          const mnJs = document.createElement('script');
          mnJs.id = 'mobilenet-cdn';
          mnJs.src = 'https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js';
          mnJs.async = true;
          mnJs.onload = () => {
            if (window.mobilenet && !window.__rythuMobileNetPromise) {
              window.__rythuMobileNetPromise = window.mobilenet.load({ version: 2, alpha: 0.5 });
            }
          };
          document.head.appendChild(mnJs);
        }
      };
      document.head.appendChild(tfJs);
    }
  }, []);

  const [sharedInvoiceData, setSharedInvoiceData] = useState(null);
  const [sharedSellerStatementData, setSharedSellerStatementData] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const rawStmt = params.get('sellerStatement');
    if (rawStmt) {
      try {
        const parsedStmt = JSON.parse(decodeURIComponent(rawStmt));
        setSharedSellerStatementData(parsedStmt);
        setTimeout(() => window.print(), 800);
      } catch {}
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('invoiceData');
    if (raw) {
      try {
        const parsed = JSON.parse(decodeURIComponent(raw));
        setSharedInvoiceData(parsed);
        setTimeout(() => window.print(), 800);
      } catch {}
    }
  }, []);

  const [showPermissionPrompt, setShowPermissionPrompt] = useState(() => {
    try {
      return localStorage.getItem('rythu_permissions_granted') !== 'true';
    } catch {
      return true;
    }
  });

// PERSISTENT SESSION
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('rythu_active_session_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [selectedRole, setSelectedRole] = useState(() => {
    try {
      const saved = localStorage.getItem('rythu_active_session_user');
      return saved ? JSON.parse(saved)?.role || null : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('rythu_active_session_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('rythu_active_session_user');
      }
    } catch {}
  }, [currentUser]);

  // Save Device FCM Push Token to Firestore when user logs in
  useEffect(() => {
    if (!currentUser?.id) return;
    requestFcmDeviceToken().then((fcmToken) => {
      if (fcmToken && fcmToken !== currentUser.fcmToken) {
        setCurrentUser((prev) => (prev ? { ...prev, fcmToken } : prev));
        updateDoc(doc(db, 'users', currentUser.id), { fcmToken }).catch(() => {});
      }
    });
  }, [currentUser?.id]);

  const [lang, setLang] = useState('te');
  const [users, setUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('rythu_registered_users');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [subAdmins, setSubAdmins] = useState(() => {
    try {
      const saved = localStorage.getItem('rythu_sub_admins');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try { localStorage.setItem('rythu_sub_admins', JSON.stringify(subAdmins)); } catch {}
  }, [subAdmins]);

  const isAuthorizedAdminOrSubAdmin = useCallback(
    (mobileStr = '', emailStr = '') => {
      const cleanM = mobileStr.replace(/\D/g, '');
      const cleanE = emailStr.trim().toLowerCase();
      const isMasterM = cleanM.length === 10 && MASTER_ADMIN_MOBILES.includes(cleanM);
      const isMasterE = cleanE !== '' && MASTER_ADMIN_EMAILS.some((em) => em.toLowerCase() === cleanE);
      const isSub = subAdmins.some(
        (sa) =>
          sa.active !== false &&
          ((cleanM.length === 10 && sa.mobile === cleanM) ||
            (cleanE !== '' && (sa.email || '').toLowerCase() === cleanE))
      );
      return isMasterM || isMasterE || isSub;
    },
    [subAdmins]
  );

  const isCurrentUserMasterAdmin =
    currentUser?.role === 'admin' &&
    (MASTER_ADMIN_MOBILES.includes(currentUser.mobile) ||
      MASTER_ADMIN_EMAILS.some((e) => e.toLowerCase() === (currentUser.email || '').toLowerCase()));

  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [marketRates, setMarketRates] = useState(INITIAL_NELLORE_MANDI_RATES);

// Role-Specific GIF Banners
  const [heroGifBanners, setHeroGifBanners] = useState([]);
  const [gifBannerTargetRole, setGifBannerTargetRole] = useState('all');
const [editingBannerId, setEditingBannerId] = useState(null);
  const [gifBannerTitle, setGifBannerTitle] = useState('');
  const [gifBannerSubtitle, setGifBannerSubtitle] = useState('');
  const [gifBannerTag, setGifBannerTag] = useState('SPECIAL OFFER');
  const [gifBannerPreview, setGifBannerPreview] = useState('');
  const [gifBannerUrl, setGifBannerUrl] = useState('');

  const [categoriesList, setCategoriesList] = useState(() => {
    try {
      const saved = localStorage.getItem('rythu_managed_categories');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const savedMap = new Map(parsed.map((c) => [c.id, c]));
          const merged = DEFAULT_CATEGORIES.map((def) => savedMap.get(def.id) || def);
          parsed.forEach((p) => {
            if (!merged.some((m) => m.id === p.id)) merged.unshift(p);
          });
          return merged;
        }
      }
      return DEFAULT_CATEGORIES;
    } catch {
      return DEFAULT_CATEGORIES;
    }
  });

  const [masterCatalog, setMasterCatalog] = useState(() => {
    try {
      const saved = localStorage.getItem('rythu_master_catalog');
      return saved ? JSON.parse(saved) : DEFAULT_MASTER_CATALOG;
    } catch {
      return DEFAULT_MASTER_CATALOG;
    }
  });

  const [couponsList, setCouponsList] = useState(() => {
    try {
      const saved = localStorage.getItem('rythu_managed_coupons');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const savedMap = new Map(parsed.map((c) => [c.id, c]));
          const merged = DEFAULT_COUPONS.map((def) => savedMap.get(def.id) || def);
          parsed.forEach((p) => {
            if (!merged.some((m) => m.id === p.id)) merged.unshift(p);
          });
          return merged;
        }
      }
      return DEFAULT_COUPONS;
    } catch {
      return DEFAULT_COUPONS;
    }
  });

  useEffect(() => {
    try { localStorage.setItem('rythu_managed_categories', JSON.stringify(categoriesList)); } catch {}
  }, [categoriesList]);

  useEffect(() => {
    try { localStorage.setItem('rythu_master_catalog', JSON.stringify(masterCatalog)); } catch {}
  }, [masterCatalog]);

  useEffect(() => {
    try { localStorage.setItem('rythu_managed_coupons', JSON.stringify(couponsList)); } catch {}
  }, [couponsList]);

  useEffect(() => {
    try { localStorage.setItem('rythu_registered_users', JSON.stringify(users)); } catch {}
  }, [users]);

// Auth States
  const [authScreen, setAuthScreen] = useState('login');
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [generatedEmailOtp, setGeneratedEmailOtp] = useState('');
  const [emailOtpExpiry, setEmailOtpExpiry] = useState(0);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [googleVerifiedEmail, setGoogleVerifiedEmail] = useState('');
  const [googleAuthUid, setGoogleAuthUid] = useState('');
  const [authMsg, setAuthMsg] = useState('');

  // Role Registration & Profile Fields
  const [regProfilePhoto, setRegProfilePhoto] = useState('');
  const [regName, setRegName] = useState('');
  const [regOwnerName, setRegOwnerName] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regAltMobile, setRegAltMobile] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regGender, setRegGender] = useState('Male');
  const [regDob, setRegDob] = useState('');
  const [regHouseNo, setRegHouseNo] = useState('');
  const [regStreetArea, setRegStreetArea] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regVillage, setRegVillage] = useState('');
  const [regMandal, setRegMandal] = useState('');
  const [regDistrict, setRegDistrict] = useState('Nellore');
  const [regState, setRegState] = useState('Andhra Pradesh');
  const [regPinCode, setRegPinCode] = useState('524001');
  const [regPrefLang, setRegPrefLang] = useState('Telugu');
  const [regStoreType, setRegStoreType] = useState('Vegetable Wholesaler');
  const [regOperatingHours, setRegOperatingHours] = useState('6:00 AM - 9:00 PM');
  const [regOpeningTime, setRegOpeningTime] = useState('06:00 AM');
  const [regClosingTime, setRegClosingTime] = useState('10:00 PM');
  const [regMajorCrops, setRegMajorCrops] = useState('Tomato, Paddy, Chillies');
  const [regVehicleType, setRegVehicleType] = useState('Two Wheeler');
  const [regDrivingLicence, setRegDrivingLicence] = useState('');
  const [regVehicleNumber, setRegVehicleNumber] = useState('');
  const [regRcDocName, setRegRcDocName] = useState('');
  const [regInsuranceDocName, setRegInsuranceDocName] = useState('');
  const [regEmergencyContact, setRegEmergencyContact] = useState('');
  const [regBankAccount, setRegBankAccount] = useState('');
  const [regIfscCode, setRegIfscCode] = useState('');
  const [regUpiId, setRegUpiId] = useState('');
  const [regTermsAccepted, setRegTermsAccepted] = useState(true);
  const [regReferralCode, setRegReferralCode] = useState('');
  const [regOtpSent, setRegOtpSent] = useState(false);
  const [regOtpInput, setRegOtpInput] = useState('');
  const [showWelcomeSmile, setShowWelcomeSmile] = useState(false);

  // Profile Edit & Extra Section Drawer
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileSubView, setProfileSubView] = useState(null);
  const [wishlistIds, setWishlistIds] = useState(['p1', 'p3']);
  const [isRiderOnline, setIsRiderOnline] = useState(true);

  // Navigation & Screens
  const [activeTab, setActiveTab] = useState('home');
  const [detailProduct, setDetailProduct] = useState(null);
  const [detailQty, setDetailQty] = useState(1);
  const [lastPlacedOrder, setLastPlacedOrder] = useState(null);
  const [trackingOrder, setTrackingOrder] = useState(null);
  const [concernModal, setConcernModal] = useState(null); // { orderId, itemName, itemQty, itemUnit, itemPrice }
  const [concernIssueType, setConcernIssueType] = useState('Damaged Item');
  const [concernCallLang, setConcernCallLang] = useState('Telugu');
  const [concernPhotoPreview, setConcernPhotoPreview] = useState('');
  const [concernAiStep, setConcernAiStep] = useState('ai_response'); // 'ai_response' | 'escalate_care'
  const [concernAiReply, setConcernAiReply] = useState('');
  const [concernAiVerifiedStatus, setConcernAiVerifiedStatus] = useState('Pending Photo / Issue Analysis');
  const [concernAiLoading, setConcernAiLoading] = useState(false);
  const [concernStep, setConcernStep] = useState(1); // 1: Category & Sub-Reason, 2: Resolution & Photo/AI, 3: AI Verdict & Escalation
  const [concernSubReason, setConcernSubReason] = useState('Damaged / Spoiled during transit');
  const [concernAffectedQty, setConcernAffectedQty] = useState(1);
  const [concernResolutionPref, setConcernResolutionPref] = useState('Wallet Refund'); // 'Wallet Refund' | 'Original Payment Refund' | 'Replacement Item'
  const [concernPhotoIsMismatch, setConcernPhotoIsMismatch] = useState(false);
  const [showAiAssistantModal, setShowAiAssistantModal] = useState(false);
  const [aiSelectedLang, setAiSelectedLang] = useState(null); // null | 'Telugu' | 'English' | 'Hindi'
  const [aiQueryInput, setAiQueryInput] = useState('');
  const [aiIsLoading, setAiIsLoading] = useState(false);
  const [aiMessages, setAiMessages] = useState([]);
  const [showSellerAiModal, setShowSellerAiModal] = useState(false);
  const [sellerAiLang, setSellerAiLang] = useState(null);
  const [sellerAiQuery, setSellerAiQuery] = useState('');
  const [sellerAiLoading, setSellerAiLoading] = useState(false);
  const [sellerAiMessages, setSellerAiMessages] = useState([]);
  const [orderConcerns, setOrderConcerns] = useState([]);
  const [adminConcernFilter, setAdminConcernFilter] = useState('all'); // 'all' | 'pending' | 'refunded'
  const [refundModal, setRefundModal] = useState(null);
  const [adminVerifyStep, setAdminVerifyStep] = useState('call_confirm'); // 'call_confirm' | 'resolution_choice'
  const [rejectModalConcern, setRejectModalConcern] = useState(null);
  const [rejectReasonInput, setRejectReasonInput] = useState('');
  const [refundMethodChoice, setRefundMethodChoice] = useState('wallet'); // 'wallet' | 'direct_payment'
  const [refundAmountInput, setRefundAmountInput] = useState('');
  const [b2bConcernModal, setB2bConcernModal] = useState(null); // { orderId, itemName, itemQty, itemUnit, itemPrice, sellerName }
  const [b2bConcernIssue, setB2bConcernIssue] = useState('Damaged Stock');
  const [b2bConcernPhoto, setB2bConcernPhoto] = useState('');
  const [b2bConcernAiStep, setB2bConcernAiStep] = useState('ai_response'); // 'ai_response' | 'escalate_care'
  const [b2bConcernCallLang, setB2bConcernCallLang] = useState('Telugu');
  const [b2bConcernAiReply, setB2bConcernAiReply] = useState('');
  const [b2bConcernAiStatus, setB2bConcernAiStatus] = useState('Upload Photo for AI Match');
  const [b2bConcernLoading, setB2bConcernLoading] = useState(false);
  const [reportPeriod, setReportPeriod] = useState('day'); // 'day' | 'week' | 'month' | 'custom'
  const [reportStartDate, setReportStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [reportEndDate, setReportEndDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);
  const [deleteReason, setDeleteReason] = useState('No longer using the app');
  const [deleteCustomReason, setDeleteCustomReason] = useState('');
  const [deleteOtpSent, setDeleteOtpSent] = useState(false);
  const [deleteOtpInput, setDeleteOtpInput] = useState('');
  const [deleteErrorMsg, setDeleteErrorMsg] = useState('');
  const [deliverySlot] = useState('Today, 6:00 PM – 8:00 PM');

  const [toast, setToast] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');
  const [selectedCatSource, setSelectedCatSource] = useState(null);
  const [search, setSearch] = useState('');

  // Location & Map Pin States (Persisted Saved Addresses + Live Current GPS Location)
  const [savedAddresses, setSavedAddresses] = useState(() => {
    try {
      const saved = localStorage.getItem('rythu_saved_addresses');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return [
      { id: 'addr1', tag: 'Home', title: 'Vedayapalem Main Road', full: 'Vedayapalem, Nellore, Andhra Pradesh - 524004', distance: '57 m', lat: 14.4285, lng: 79.9692 },
      { id: 'addr2', tag: 'Office', title: 'Magunta Layout, Nellore', full: 'Magunta Layout Main Road, Dargamitta, Nellore - 524003', distance: '2.5 kms', lat: 14.4426, lng: 79.9865 },
    ];
  });
  const [activeAddrId, setActiveAddrId] = useState(() => {
    try {
      return localStorage.getItem('rythu_active_addr_id') || 'live_gps';
    } catch {
      return 'live_gps';
    }
  });
  const [liveGpsLocation, setLiveGpsLocation] = useState(null);
  const [locSearch, setLocSearch] = useState('');
  const [mapPinCoords, setMapPinCoords] = useState({ lat: 14.4426, lng: 79.9865 });
  const [mapPinTitle, setMapPinTitle] = useState('Vedayapalem, Nellore');
  const [mapPinFullAddress, setMapPinFullAddress] = useState('Vedayapalem, Nellore, Andhra Pradesh, 524004');
  const [mapPinTag] = useState('Home');
  const [isEditingPinText, setIsEditingPinText] = useState(false);
  const [isLocatingGps, setIsLocatingGps] = useState(false);

  // Cart starts empty ({})
  const [cart, setCart] = useState({});
  const [useWalletBalance, setUseWalletBalance] = useState(true);
  const [promoInput, setPromoInput] = useState('');
  const [appliedCouponObj, setAppliedCouponObj] = useState(null);
  const [payMode, setPayMode] = useState('phonepe');
  const [cardNo, setCardNo] = useState('');
  const [cardExp, setCardExp] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardError, setCardError] = useState('');
  const [merchantUpiId] = useState('madhavam.com@ybl');

  // B2B States
  const [b2bDeliveryMode, setB2bDeliveryMode] = useState('pickup');
  const [b2bCart, setB2bCart] = useState({});
  const [b2bDetailProduct, setB2bDetailProduct] = useState(null);
  const [b2bDetailQty, setB2bDetailQty] = useState(25);
  const [b2bTrackingOrder, setB2bTrackingOrder] = useState(null);
  const [b2bOrdersSubTab, setB2bOrdersSubTab] = useState('sales');

  // Scratch Card & Orders
  const [scratchCard, setScratchCard] = useState(null);
  const [orders, setOrders] = useState([]);

// Broadcast Offer Notifications
  const [broadcastOffers, setBroadcastOffers] = useState([]);
  const [promoMsgText, setPromoMsgText] = useState('');
  const [promoOfferTag, setPromoOfferTag] = useState('SPECIAL OFFER');

  // Admin Wallet Credit + Push Alert
  const [walletUserId, setWalletUserId] = useState('');
  const [walletCreditAmt, setWalletCreditAmt] = useState('50');
  const [walletReason, setWalletReason] = useState('Festive Cashback Gift from Rythu Basket');

  // Seller Post Product States
  const [sellerCatalogFilter, setSellerCatalogFilter] = useState('All');
  const [sellerCatalogSearch, setSellerCatalogSearch] = useState('');
  const [selectedCatalogId, setSelectedCatalogId] = useState('cat_tomato');
  const [fNameEn, setFNameEn] = useState('Fresh Tomato');
  const [fNameTe, setFNameTe] = useState('టమాటా');
  const [fCat, setFCat] = useState('Vegetables');
  const [fQuality, setFQuality] = useState('Grade A');
  const [fQty, setFQty] = useState('100');
  const [fUnit, setFUnit] = useState('Kg');
  const [fPrice, setFPrice] = useState('22');
  const [fImg, setFImg] = useState('https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80');
  const [fAvailTime, setFAvailTime] = useState('Available Now');

  // Admin Management Tabs & Form States
  const [adminTab, setAdminTab] = useState('catalogue');
  const [catNameEn, setCatNameEn] = useState('');
  const [catNameTe, setCatNameTe] = useState('');
  const [catCategory, setCatCategory] = useState('Vegetables');
  const [catUnit, setCatUnit] = useState('Kg');
  const [catImgPreview, setCatImgPreview] = useState('');
  const [catImgUrl, setCatImgUrl] = useState('');

  const [editingCatId, setEditingCatId] = useState(null);
  const [newCatEn, setNewCatEn] = useState('');
  const [newCatTe, setNewCatTe] = useState('');
  const [newCatDaily, setNewCatDaily] = useState(true);
  const [newCatImgPreview, setNewCatImgPreview] = useState('');
  const [newCatImgUrl, setNewCatImgUrl] = useState('');

  const [editingCouponId, setEditingCouponId] = useState(null);
  const [cpCode, setCpCode] = useState('');
  const [cpTitle, setCpTitle] = useState('');
  const [cpDiscount, setCpDiscount] = useState('30');
  const [cpMinOrder, setCpMinOrder] = useState('149');
  const [cpBadge, setCpBadge] = useState('OFFER');

  const [subName, setSubName] = useState('');
  const [subMobile, setSubMobile] = useState('');
  const [subEmail, setSubEmail] = useState('');
  const [subPermissions, setSubPermissions] = useState('Catalogue, Categories, Coupons & Approvals');

  const [delivFilter, setDelivFilter] = useState('available');
  const [confirmedOrderIds, setConfirmedOrderIds] = useState([]);
  const [riderOtpInputs, setRiderOtpInputs] = useState({});
  const [selectedPayoutSellerId, setSelectedPayoutSellerId] = useState('ALL');
  const [ledgerFilter, setLedgerFilter] = useState('all'); // 'all' | 'settled' | 'orders'
  const [ledgerSearch, setLedgerSearch] = useState('');

  const openOrderInvoiceReceipt = (ord) => {
    if (!ord) return;
    setSharedInvoiceData({
      id: ord.id,
      date: formatOrderDateLabel(ord),
      name: ord.buyerName || 'Customer',
      mobile: ord.buyerMobile || '',
      address: ord.buyerAddress || 'Nellore, Andhra Pradesh',
      total: Number(ord.total || 0),
      items: ord.items || [],
    });
  };
  const [adminCommissionPct, setAdminCommissionPct] = useState('5');
  const [payoutRecords, setPayoutRecords] = useState([]);
  const [scratchMin] = useState(4);
  const [scratchMax] = useState(25);
  const [offersEnabled] = useState(true);

// 15-Second Ringtone Alert Controller
  const [isRinging, setIsRinging] = useState(false);
  const lastRungKeyRef = useRef(null);
  const ringTimerRef = useRef(null);

  const stopAlertRingtone = useCallback(() => {
    if (ringTimerRef.current) {
      clearInterval(ringTimerRef.current);
      ringTimerRef.current = null;
    }
    setIsRinging(false);
  }, []);

  const play15SecondAlertTone = useCallback(() => {
    stopAlertRingtone();
    setIsRinging(true);

    const playSingleChime = () => {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.setValueAtTime(1174.66, ctx.currentTime + 0.18);
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.46);
      } catch {}
    };

    playSingleChime();
    let elapsed = 0;
    ringTimerRef.current = setInterval(() => {
      elapsed += 1;
      if (elapsed >= 15) {
        stopAlertRingtone();
      } else {
        playSingleChime();
      }
    }, 1000);
  }, [stopAlertRingtone]);

  const getPendingStopsForSeller = useCallback(
    (ord) => {
      if (!currentUser || !['farmer', 'wholesale', 'retail'].includes(currentUser.role)) return [];
      if (ord.buyerId === currentUser.id || ord.status === 'Delivered') return [];
      const stops = ord.pickupStops || buildPickupStopsFromItems(ord.items || []);
      return stops.filter(
        (st) =>
          st.sellerRole === currentUser.role &&
          st.stopStatus === 'Pending' &&
          !(ord.declinedBy || []).includes(`${currentUser.id}_${st.stopId}`)
      );
    },
    [currentUser]
  );

useEffect(() => {
    if (!currentUser || !['farmer', 'wholesale', 'retail'].includes(currentUser.role)) {
      stopAlertRingtone();
      return;
    }
    const ordersWithMyPendingStops = orders.filter((o) => getPendingStopsForSeller(o).length > 0);
    if (ordersWithMyPendingStops.length > 0) {
      const newest = ordersWithMyPendingStops[0];
      const ringKey = `${newest.id}_${currentUser.role}`;
      if (lastRungKeyRef.current !== ringKey) {
        lastRungKeyRef.current = ringKey;
        play15SecondAlertTone();
      }
    } else {
      stopAlertRingtone();
    }
  }, [currentUser, orders, getPendingStopsForSeller, play15SecondAlertTone, stopAlertRingtone]);

  const notify = useCallback((m) => {
    setToast(m);
    setTimeout(() => setToast(''), 3500);
  }, []);

  // Real-time APMC Nellore Mandi Rates Fetcher (Data.gov.in / Agmarknet)
  const refreshLiveNelloreMandiRates = useCallback(async () => {
    try {
      const res = await fetch(
        'https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b&format=json&filters[state]=Andhra%20Pradesh&filters[district]=Nellore&limit=12'
      );
      const data = await res.json();
      if (data?.records?.length) {
        const mapped = data.records.slice(0, 8).map((rec, idx) => ({
          id: 'agm_' + idx,
          cropEn: rec.commodity || 'Crop',
          cropTe: EN_TO_TE[(rec.commodity || '').toLowerCase()] || rec.commodity || 'పంట',
          minKg: Math.max(10, Math.round(Number(rec.min_price || 1800) / 100)),
          modalKg: Math.max(12, Math.round(Number(rec.modal_price || 2400) / 100)),
          maxKg: Math.max(15, Math.round(Number(rec.max_price || 2800) / 100)),
          mandi: `${rec.market || 'Nellore'} APMC (Agmarknet)`,
        }));
        setMarketRates(mapped);
        notify('Synced Live Agmarknet Nellore APMC Rates!');
      } else {
        notify('Showing Latest Nellore APMC Mandi Rates');
      }
    } catch {
      notify('Showing Latest Nellore APMC Mandi Rates');
    }
  }, [notify]);

  // Hardware Back Button Handler
  const handleHardwareBack = useCallback(() => {
    if (sharedInvoiceData) {
      window.history.replaceState({}, '', '/');
      setSharedInvoiceData(null);
      return;
    }
    if (currentUser) {
      if (profileSubView) {
        setProfileSubView(null);
        window.history.pushState({ rythuNav: true }, '');
        return;
      }
      if (isEditingProfile) {
        setIsEditingProfile(false);
        window.history.pushState({ rythuNav: true }, '');
        return;
      }
      if (activeTab === 'categories' && selectedCat !== 'All') {
        setSelectedCat('All');
        window.history.pushState({ rythuNav: true }, '');
        return;
      }
      if (activeTab !== 'home') {
        setActiveTab('home');
        window.history.pushState({ rythuNav: true }, '');
        return;
      }
      window.history.pushState({ rythuNav: true }, '');
      return;
    }
    if (selectedRole) {
      if (authScreen === 'register') {
        setAuthScreen('login');
        window.history.pushState({ rythuNav: true }, '');
        return;
      }
      setSelectedRole(null);
      window.history.pushState({ rythuNav: true }, '');
    }
  }, [sharedInvoiceData, currentUser, profileSubView, isEditingProfile, activeTab, selectedCat, selectedRole, authScreen]);

useEffect(() => {
    window.history.pushState({ rythuNav: true }, '');
    const onPopState = () => {
      handleHardwareBack();
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [handleHardwareBack]);

  const handleGrantDevicePermissions = () => {
    try { localStorage.setItem('rythu_permissions_granted', 'true'); } catch {}
    setShowPermissionPrompt(false);

    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = Number(pos.coords.latitude.toFixed(5));
          const lng = Number(pos.coords.longitude.toFixed(5));
          setMapPinCoords({ lat, lng });
          await fetchAddressFromCoords(lat, lng);
          notify('Location, Message & Phone permissions enabled!');
        },
        () => notify('Permissions saved!'),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }
  };

  // Real-Time Cloud Firestore Sync
  useEffect(() => {
    const unsubOrders = onSnapshot(
      collection(db, 'orders'),
      (snapshot) => {
        const liveOrders = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        liveOrders.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setOrders(liveOrders);
        setTrackingOrder((prev) => (prev ? liveOrders.find((o) => o.id === prev.id) || prev : null));
        setB2bTrackingOrder((prev) => (prev ? liveOrders.find((o) => o.id === prev.id) || prev : null));
      },
      () => {}
    );

    const unsubProducts = onSnapshot(
      collection(db, 'products'),
      (snapshot) => {
        if (!snapshot.empty) {
          const liveProds = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          setProducts((prev) => {
            const ids = new Set(liveProds.map((p) => p.id));
            return [...liveProds, ...prev.filter((p) => !ids.has(p.id))];
          });
        }
      },
      () => {}
    );

    const unsubCatalog = onSnapshot(
      collection(db, 'masterCatalog'),
      (snapshot) => {
        if (!snapshot.empty) {
          const liveCat = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          setMasterCatalog((prev) => {
            const ids = new Set(liveCat.map((c) => c.id));
            return [...liveCat, ...prev.filter((c) => !ids.has(c.id))];
          });
        }
      },
      () => {}
    );

    const unsubCategories = onSnapshot(
      collection(db, 'categories'),
      (snapshot) => {
        if (!snapshot.empty) {
          const liveCategories = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          setCategoriesList((prev) => {
            const baseList = prev.length >= DEFAULT_CATEGORIES.length ? prev : DEFAULT_CATEGORIES;
            const liveMap = new Map(liveCategories.map((c) => [c.id, c]));
            const merged = baseList.map((c) => liveMap.get(c.id) || c);
            liveCategories.forEach((lc) => {
              if (!merged.some((m) => m.id === lc.id)) merged.unshift(lc);
            });
            return merged;
          });
        }
      },
      () => {}
    );

 const unsubCoupons = onSnapshot(
      collection(db, 'coupons'),
      (snapshot) => {
        if (!snapshot.empty) {
          const liveCoupons = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          setCouponsList((prev) => {
            const baseList = prev.length >= DEFAULT_COUPONS.length ? prev : DEFAULT_COUPONS;
            const liveMap = new Map(liveCoupons.map((c) => [c.id, c]));
            const merged = baseList.map((c) => liveMap.get(c.id) || c);
            liveCoupons.forEach((lc) => {
              if (!merged.some((m) => m.id === lc.id)) merged.unshift(lc);
            });
            return merged;
          });
        }
      },
      () => {}
    );

    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snapshot) => {
        if (!snapshot.empty) {
          const liveUsers = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          setUsers((prev) => {
            const ids = new Set(liveUsers.map((u) => u.id));
            return [...liveUsers, ...prev.filter((u) => !ids.has(u.id))];
          });
          setCurrentUser((prev) => {
            if (!prev) return null;
            const updatedMe = liveUsers.find((u) => u.id === prev.id);
            return updatedMe ? { ...prev, ...updatedMe } : prev;
          });
        }
      },
      () => {}
    );

    const unsubSubAdmins = onSnapshot(
      collection(db, 'subAdmins'),
      (snapshot) => {
        const liveSubs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setSubAdmins(liveSubs);
      },
      () => {}
    );

    const unsubGifBanners = onSnapshot(
      collection(db, 'heroGifBanners'),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setHeroGifBanners(list);
      },
      () => {}
    );

    let isFirstBroadcastLoad = true;
    const unsubBroadcasts = onSnapshot(
      collection(db, 'broadcastOffers'),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setBroadcastOffers(list);

        if (!isFirstBroadcastLoad && list.length > 0) {
          const latest = list[0];
          const isForMe = !latest.targetUserId || latest.targetUserId === currentUser?.id;
          if (isForMe) {
            setToast(`🔔 ${latest.tag}: ${latest.message}`);
            setTimeout(() => setToast(''), 4500);
            if ('Notification' in window && Notification.permission === 'granted') {
              if ('serviceWorker' in navigator) {
                navigator.serviceWorker.ready
                  .then((reg) => {
                    reg.showNotification(`Rythu Basket • ${latest.tag}`, {
                      body: latest.message,
                      icon: '/icon-512.png',
                      badge: '/icon-192.png',
                      vibrate: [200, 100, 200],
                      tag: latest.id,
                    });
                  })
                  .catch(() => {
                    try {
                      new Notification(`Rythu Basket • ${latest.tag}`, { body: latest.message, icon: '/icon-512.png' });
                    } catch {}
                  });
              } else {
                try {
                  new Notification(`Rythu Basket • ${latest.tag}`, { body: latest.message, icon: '/icon-512.png' });
                } catch {}
              }
            }
          }
        }
        isFirstBroadcastLoad = false;
      },
      () => {}
    );

    const unsubPayouts = onSnapshot(
      collection(db, 'sellerPayouts'),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.paidAt || 0) - (a.paidAt || 0));
        setPayoutRecords(list);
      },
      () => {}
    );

    const unsubConcerns = onSnapshot(
      collection(db, 'orderConcerns'),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setOrderConcerns(list);
      },
      () => {}
    );

return () => {
      unsubOrders();
      unsubProducts();
      unsubCatalog();
      unsubCategories();
      unsubCoupons();
      unsubUsers();
      unsubSubAdmins();
      unsubGifBanners();
      unsubBroadcasts();
      unsubPayouts();
      unsubConcerns();
    };
  }, [currentUser?.id]);

  useEffect(() => {
    try { localStorage.setItem('rythu_saved_addresses', JSON.stringify(savedAddresses)); } catch {}
  }, [savedAddresses]);

  useEffect(() => {
    try { localStorage.setItem('rythu_active_addr_id', activeAddrId); } catch {}
  }, [activeAddrId]);

  // Automatic High-Accuracy Current Location Fetch on App Open (Customer & Delivery Partner)
  useEffect(() => {
    if (!navigator.geolocation) return;
    if (currentUser && !['customer', 'delivery'].includes(currentUser.role)) return;

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        setMapPinCoords({ lat, lng });

        let areaTitle = `Current GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
        let fullAddr = `Lat ${lat.toFixed(5)}, Lng ${lng.toFixed(5)}, Nellore, Andhra Pradesh`;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
          );
          const data = await res.json();
          if (data && data.display_name) {
            const parts = data.display_name.split(',').map((s) => s.trim());
            areaTitle = parts.slice(0, 2).join(', ') || areaTitle;
            fullAddr = data.display_name;
          }
        } catch {}

        setMapPinTitle(areaTitle);
        setMapPinFullAddress(fullAddr);

        const liveEntry = {
          id: 'live_gps',
          tag: 'Current GPS (Live)',
          title: areaTitle,
          full: fullAddr,
          distance: 'Auto GPS',
          lat,
          lng,
          isLiveCurrent: true,
        };
        setLiveGpsLocation(liveEntry);

        if (currentUser?.id) {
          updateDoc(doc(db, 'users', currentUser.id), {
            lat,
            lng,
            ...(currentUser.role === 'delivery' ? { address: areaTitle } : {}),
          }).catch(() => {});
        }
      },
      () => {},
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  }, [currentUser?.id, currentUser?.role]);

  // Continuous High-Accuracy Live GPS Broadcast + Screen WakeLock while Delivery Partner is Active
  useEffect(() => {
    if (!currentUser || currentUser.role !== 'delivery' || !navigator.geolocation) return;
    const activeAssigned = orders.filter(
      (o) =>
        o.driverMobile === currentUser.mobile &&
        (o.status === 'Partner Assigned' || o.status === 'Out for Delivery')
    );
    if (activeAssigned.length === 0) return;

    let wakeLockObj = null;
    if ('wakeLock' in navigator) {
      navigator.wakeLock.request('screen').then((wl) => { wakeLockObj = wl; }).catch(() => {});
    }

    const pushCoords = (pos) => {
      const lat = Number(pos.coords.latitude.toFixed(6));
      const lng = Number(pos.coords.longitude.toFixed(6));
      setLiveGpsLocation((prev) => (prev ? { ...prev, lat, lng } : prev));
      activeAssigned.forEach((ord) => {
        updateDoc(doc(db, 'orders', ord.id), {
          driverLat: lat,
          driverLng: lng,
          driverCoords: `${lat}, ${lng}`,
          driverUpdatedAt: Date.now(),
        }).catch(() => {});
      });
    };

    const watchId = navigator.geolocation.watchPosition(
      pushCoords,
      () => {},
      { enableHighAccuracy: true, maximumAge: 0, timeout: 8000 }
    );
    return () => {
      navigator.geolocation.clearWatch(watchId);
      if (wakeLockObj) wakeLockObj.release().catch(() => {});
    };
  }, [currentUser, orders]);

  // Automatic 100m Screen Push Notification ("Order Arrived") when Delivery Partner is within 100m
  const notified100mOrderIdsRef = useRef(new Set());
  useEffect(() => {
    if (!currentUser || currentUser.role !== 'customer') return;
    const activeOrders = orders.filter(
      (o) =>
        o.buyerId === currentUser.id &&
        o.status === 'Out for Delivery' &&
        o.driverLat &&
        o.driverLng
    );

    activeOrders.forEach((ord) => {
      const custLat = Number(ord.buyerLat) || mapPinCoords.lat;
      const custLng = Number(ord.buyerLng) || mapPinCoords.lng;
      const dLat = ((custLat - Number(ord.driverLat)) * Math.PI) / 180;
      const dLon = ((custLng - Number(ord.driverLng)) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((Number(ord.driverLat) * Math.PI) / 180) *
          Math.cos((custLat * Math.PI) / 180) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);
      const distMeters = Math.round(6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));

      if (distMeters <= 100 && !notified100mOrderIdsRef.current.has(ord.id)) {
        notified100mOrderIdsRef.current.add(ord.id);
        const notifTitle = 'Order Arrived';
        const notifBody = `Your Rythu Basket order #${ord.id} delivery partner is within 100m (${distMeters}m). Order Arrived!`;

        if ('Notification' in window) {
          const showScreenNotif = () => {
            if ('serviceWorker' in navigator) {
              navigator.serviceWorker.ready
                .then((reg) => {
                  reg.showNotification(notifTitle, {
                    body: notifBody,
                    icon: '/icon-512.png',
                    badge: '/icon-192.png',
                    vibrate: [200, 100, 200],
                    tag: `order_arrived_${ord.id}`,
                  });
                })
                .catch(() => {
                  try {
                    new Notification(notifTitle, { body: notifBody, icon: '/icon-512.png' });
                  } catch {}
                });
            } else {
              try {
                new Notification(notifTitle, { body: notifBody, icon: '/icon-512.png' });
              } catch {}
            }
          };

          if (Notification.permission === 'granted') {
            showScreenNotif();
          } else if (Notification.permission === 'default') {
            Notification.requestPermission().then((perm) => {
              if (perm === 'granted') showScreenNotif();
            }).catch(() => {});
          }
        }

        if (currentUser.fcmToken) {
          sendPushNotificationToTokens([currentUser.fcmToken], notifTitle, notifBody);
        }
      }
    });
  }, [currentUser, orders, mapPinCoords.lat, mapPinCoords.lng]);

  // Helper to Push Order Stage Alert to Customer (Screen Notification + Push Only — NOT stored in Offers/Bell Inbox)
  const notifyCustomerOrderStage = async (ord, stageTitle, stageBody) => {
    const alertObj = {
      id: 'ord_alert_' + Date.now(),
      category: 'order_status',
      tag: stageTitle.toUpperCase(),
      targetUserId: ord.buyerId,
      message: stageBody,
      createdAt: Date.now(),
      date: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
    };
    setBroadcastOffers((prev) => [alertObj, ...prev]);
    await setDoc(doc(db, 'broadcastOffers', alertObj.id), alertObj).catch(() => {});

    const buyerObj = users.find((u) => u.id === ord.buyerId);
    const tokens = [ord.buyerFcmToken, buyerObj?.fcmToken].filter(Boolean);
    if (tokens.length > 0) {
      await sendPushNotificationToTokens(tokens, `Rythu Basket • ${stageTitle}`, stageBody);
    }
  };

  // Silent Backend Stage Alert to Accepted / Involved Sellers (Farmer / Wholesale / Retail) — No screen popup
  const notifySellersOrderStage = async (ord, stageTitle, stageBody) => {
    const stops = ord.pickupStops || [];
    const sellerIds = [...new Set(stops.map((s) => s.acceptedByUserId || s.sellerId).filter(Boolean))];
    if (sellerIds.length === 0) return;
    const tokens = [];
    for (const sid of sellerIds) {
      const alertObj = {
        id: 'sell_alert_' + sid + '_' + Date.now(),
        category: 'order_status',
        tag: stageTitle.toUpperCase(),
        targetUserId: sid,
        message: stageBody,
        createdAt: Date.now(),
        date: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
      };
      setBroadcastOffers((prev) => [alertObj, ...prev]);
      await setDoc(doc(db, 'broadcastOffers', alertObj.id), alertObj).catch(() => {});
      const sObj = users.find((u) => u.id === sid);
      if (sObj?.fcmToken) tokens.push(sObj.fcmToken);
    }
    if (tokens.length > 0) {
      await sendPushNotificationToTokens(tokens, `Rythu Basket • ${stageTitle}`, stageBody);
    }
  };

  // Role-Specific Animated GIF Banner Renderer
  const renderRoleGifBanner = () => {
    const matching = heroGifBanners.filter(
      (g) => g.active !== false && (!g.targetRole || g.targetRole === 'all' || g.targetRole === currentUser?.role)
    );
    if (matching.length === 0) return null;
    return (
      <div className="space-y-2">
        {matching.map((gb) => (
          <div key={gb.id} className="relative rounded-3xl overflow-hidden shadow-md border border-emerald-200 bg-[#0F5132]">
            <img src={gb.gifSrc} alt={gb.title || 'Offer'} className="w-full h-32 object-cover" />
            {(gb.tag || gb.title || gb.subtitle) && (
              <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent p-3.5 flex flex-col justify-center text-white">
                {gb.tag && (
                  <span className="bg-[#FDE047] text-slate-900 text-[9px] font-extrabold px-2 py-0.5 rounded-full w-fit uppercase">
                    {gb.tag}
                  </span>
                )}
                {gb.title && <h3 className="text-sm font-extrabold mt-1 leading-tight">{gb.title}</h3>}
                {gb.subtitle && <p className="text-[10px] text-emerald-200 font-bold mt-0.5">{gb.subtitle}</p>}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

const triggerEmailOtp = async (targetEmail, userName) => {
    setSendingEmail(true);
    setAuthMsg('');
    const code = String(Math.floor(100000 + Math.random() * 900000));
    try {
      const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: EMAILJS_SERVICE_ID,
          template_id: EMAILJS_TEMPLATE_ID,
          user_id: EMAILJS_PUBLIC_KEY,
          template_params: {
            to_email: targetEmail.trim(),
            to_name: userName || 'Rythu Basket Member',
            otp_code: code,
          },
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText || 'Failed to send email');
      }

      setGeneratedEmailOtp(code);
      setEmailOtpExpiry(Date.now() + 5 * 60 * 1000);
      notify(`6-Digit OTP sent to ${targetEmail}! Check your Inbox/Spam.`);
      return true;
    } catch (err) {
      setAuthMsg(`Email OTP Error: ${err.message}`);
      return false;
    } finally {
      setSendingEmail(false);
    }
  };

  const sendAutomaticInvoiceEmail = async (ord) => {
    const recipientEmail = ord.buyerEmail || currentUser?.email;
    if (!recipientEmail) return;

    const invoiceDate = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const rowsHtml = ord.items
      .map(
        (i, idx) => `\n        <tr>\n          <td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">${idx + 1}</td>\n          <td style="border:1px solid #cbd5e1;padding:6px;">${i.name}</td>\n          <td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">${i.qty}</td>\n          <td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">${i.unit || 'Kg'}</td>\n          <td style="border:1px solid #cbd5e1;padding:6px;text-align:right;">${Number(i.price).toFixed(2)}</td>\n          <td style="border:1px solid #cbd5e1;padding:6px;text-align:right;">${(i.price * i.qty).toFixed(2)}</td>\n        </tr>`
      )
      .join('');

const invoiceHtml = `\n      <div style="border:1px solid #cbd5e1;padding:16px;border-radius:10px;background:#ffffff;font-family:Arial,sans-serif;font-size:12px;color:#1e293b;">\n        <div style="text-align:center;margin-bottom:12px;">\n          <img src="https://rythu-market.vercel.app/icon-512.png" width="56" height="56" style="border-radius:50%;border:2px solid #EAB308;" />\n          <h3 style="margin:6px 0 0;color:#15803D;">రైతు బాస్కెట్ • Rythu Basket</h3>\n        </div>\n        <div style="background:#ecfdf5;border:1px solid #15803D;padding:10px;display:flex;justify-content:space-between;margin-bottom:12px;">\n          <strong style="color:#0f5132;font-size:14px;">TAX INVOICE / SALES INVOICE</strong>\n          <span><strong>INVOICE NO:</strong> ${ord.id} | <strong>DATE:</strong> ${invoiceDate}</span>\n        </div>\n        <table style="width:100%;border-collapse:collapse;margin-bottom:12px;">\n          <tr>\n            <td style="border:1px solid #cbd5e1;padding:8px;vertical-align:top;width:33%;">\n              <strong>FROM / SELLER</strong><br/>Rythu Basket Nellore<br/>Phone: 8328261103\n            </td>\n            <td style="border:1px solid #cbd5e1;padding:8px;vertical-align:top;width:33%;">\n              <strong>BILL TO</strong><br/>${ord.buyerName}<br/>Phone: ${ord.buyerMobile}\n            </td>\n            <td style="border:1px solid #cbd5e1;padding:8px;vertical-align:top;width:34%;">\n              <strong>DELIVER TO</strong><br/>${ord.buyerName}<br/>${ord.buyerAddress}\n            </td>\n          </tr>\n        </table>\n        <table style="width:100%;border-collapse:collapse;margin-bottom:12px;">\n          <thead>\n            <tr style="background:#15803D;color:#ffffff;">\n              <th style="border:1px solid #15803D;padding:6px;">#</th>\n              <th style="border:1px solid #15803D;padding:6px;text-align:left;">Product / Description</th>\n              <th style="border:1px solid #15803D;padding:6px;">Qty</th>\n              <th style="border:1px solid #15803D;padding:6px;">Unit</th>\n              <th style="border:1px solid #15803D;padding:6px;text-align:right;">Rate (₹)</th>\n              <th style="border:1px solid #15803D;padding:6px;text-align:right;">Amount (₹)</th>\n            </tr>\n          </thead>\n          <tbody>\n            ${rowsHtml}\n            <tr style="background:#ecfdf5;font-weight:bold;">\n              <td colspan="5" style="border:1px solid #cbd5e1;padding:6px;text-align:right;">Grand Total</td>\n              <td style="border:1px solid #cbd5e1;padding:6px;text-align:right;">₹${Number(ord.total).toFixed(2)}</td>\n            </tr>\n          </tbody>\n        </table>\n        <p style="margin:4px 0;"><strong>Payment status:</strong> PAID</p>\n        <p style="text-align:right;margin-top:18px;">Authorized Signatory: <strong>Rythu Basket</strong></p>\n      </div>\n    `;

    const invoicePayload = encodeURIComponent(
      JSON.stringify({
        id: ord.id,
        date: invoiceDate,
        name: ord.buyerName,
        mobile: ord.buyerMobile,
        address: ord.buyerAddress,
        total: ord.total,
        items: ord.items,
      })
    );

    try {
      await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: EMAILJS_SERVICE_ID,
          template_id: EMAILJS_INVOICE_TEMPLATE_ID,
          user_id: EMAILJS_PUBLIC_KEY,
          template_params: {
            to_email: recipientEmail,
            order_id: ord.id,
            invoice_html: invoiceHtml,
            invoice_pdf_link: `https://rythu-market.vercel.app/?invoiceData=${invoicePayload}`,
          },
        }),
      });
      notify(`Official Tax Invoice sent to ${recipientEmail}!`);
    } catch {}
  };

  const verifyEmailOtpCode = (enteredCode) => {
    if (!generatedEmailOtp || Date.now() > emailOtpExpiry) {
      setAuthMsg('OTP expired or not requested. Please tap Resend OTP.');
      return false;
    }
    if (enteredCode.trim() !== generatedEmailOtp) {
      setAuthMsg('Incorrect 6-digit OTP! Please enter the exact code sent to your Email.');
      return false;
    }
    return true;
  };

const handleDirectLogin = (e) => {
    e.preventDefault();
    const raw = loginIdentifier.trim();
    if (!raw) {
      setAuthMsg('Enter your registered Mobile Number or Email ID.');
      return;
    }
    const digitsOnly = raw.replace(/\D/g, '');
    const lowerEmail = raw.toLowerCase();

    if (selectedRole === 'admin' && !isAuthorizedAdminOrSubAdmin(digitsOnly, lowerEmail)) {
      setAuthMsg('Access Denied: Only authorized Admins or Sub-Admins can access Admin HQ.');
      return;
    }

    const existing = users.find(
      (u) =>
        u.role === selectedRole &&
        ((digitsOnly.length === 10 && u.mobile === digitsOnly) ||
          (u.email && u.email.toLowerCase() === lowerEmail))
    );

    if (!existing) {
      setAuthMsg('Account not found for this role. Please complete 1-time Registration with Email OTP.');
      return;
    }

    setAuthMsg('');
    setShowAiAssistantModal(false);
    setAiSelectedLang(null);
    setAiQueryInput('');
    setAiMessages([]);
    setShowSellerAiModal(false);
    setSellerAiLang(null);
    setSellerAiQuery('');
    setSellerAiMessages([]);
    setCurrentUser(existing);
    setActiveTab('home');
    window.history.pushState({ rythuNav: true }, '');
  };

  const handleGoogleSignIn = async () => {
    setAuthMsg('');
    setSendingEmail(true);
    try {
      let auth;
      try {
        auth = getAuth();
        if (!auth?.app) throw new Error('no_default_app');
      } catch {
        auth = getAuth();
      }
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, provider);
      const gUser = result.user;
      const gEmail = (gUser.email || '').trim().toLowerCase();
      const gName = (gUser.displayName || '').trim();
      const gPhoto = gUser.photoURL || '';
      setGoogleVerifiedEmail(gEmail);
      setGoogleAuthUid(gUser.uid || '');

      if (selectedRole === 'admin' && !isAuthorizedAdminOrSubAdmin('', gEmail)) {
        setAuthMsg('Access Denied: Only authorized Admins or Sub-Admins can access Admin HQ.');
        return;
      }

      const existing = users.find(
        (u) => u.role === selectedRole && u.email && u.email.toLowerCase() === gEmail
      );

      if (existing) {
        setShowAiAssistantModal(false);
        setAiSelectedLang(null);
        setAiQueryInput('');
        setAiMessages([]);
        setShowSellerAiModal(false);
        setSellerAiLang(null);
        setSellerAiQuery('');
        setSellerAiMessages([]);
        setCurrentUser(existing);
        setActiveTab('home');
        window.history.pushState({ rythuNav: true }, '');
        notify(`Welcome back, ${existing.name}!`);
        return;
      }

      // New user via Google Sign-In: pre-fill name, email & photo, skip EmailJS OTP, and complete profile details
      setRegName((prev) => prev || gName);
      setRegEmail(gEmail);
      if (gPhoto) setRegProfilePhoto((prev) => prev || gPhoto);
      setGeneratedEmailOtp('');
      setRegOtpSent(false);
      setAuthScreen('register');
      notify(`Google verified (${gEmail})! Please fill your Mobile & profile details.`);
    } catch (err) {
      if (err?.code === 'auth/popup-closed-by-user') {
        setAuthMsg('Google sign-in popup was closed before completing.');
      } else {
        setAuthMsg(`Google Sign-In Error: ${err?.message || 'Please check Firebase Auth Google provider & authorized domains.'}`);
      }
    } finally {
      setSendingEmail(false);
    }
  };

  const handleSendRegisterOtp = async () => {
    const cleanMobile = regMobile.replace(/\D/g, '');
    const cleanEmail = regEmail.trim().toLowerCase();

    if (selectedRole === 'admin' && !isAuthorizedAdminOrSubAdmin(cleanMobile, cleanEmail)) {
      setAuthMsg('Access Denied: Only Master Admin or granted Sub-Admins can register here.');
      return;
    }

    if (!regName.trim()) {
      setAuthMsg('Please enter Name / Store Name.');
      return;
    }
    if (!isValidIndianMobile(cleanMobile)) {
      setAuthMsg('Enter a valid 10-digit Indian Mobile Number.');
      return;
    }
    if (!isValidEmail(cleanEmail)) {
      setAuthMsg('Valid Email ID is mandatory to receive 6-digit verification OTP.');
      return;
    }
    if (selectedRole === 'delivery' && !regProfilePhoto) {
      setAuthMsg('Profile Photo is mandatory for Delivery Partners.');
      return;
    }
    if (['farmer', 'wholesale', 'retail', 'delivery'].includes(selectedRole) && !regBankAccount.trim() && !regUpiId.trim()) {
      setAuthMsg('Bank Account Details / UPI ID is mandatory for payouts.');
      return;
    }
    if (!regTermsAccepted) {
      setAuthMsg('Please accept Terms & Conditions and Privacy Policy.');
      return;
    }

    const already = users.find(
      (u) =>
        u.role === selectedRole &&
        (u.mobile === cleanMobile || (u.email || '').toLowerCase() === cleanEmail)
    );
    if (already) {
      setAuthMsg('Mobile or Email already registered for this role. Please Login directly.');
      return;
    }

    setRegOtpInput('');
    const ok = await triggerEmailOtp(cleanEmail, regName.trim());
    if (ok) setRegOtpSent(true);
  };

const handleCompleteRegistration = (e) => {
    e.preventDefault();
    if (!verifyEmailOtpCode(regOtpInput)) return;

    const cleanMobile = regMobile.replace(/\D/g, '');
    const cleanEmail = regEmail.trim().toLowerCase();
    const needsApproval = selectedRole === 'farmer' || selectedRole === 'wholesale' || selectedRole === 'retail';

    const composedAddress =
      selectedRole === 'customer'
        ? `${regHouseNo}, ${regStreetArea}, ${regVillage}, ${regDistrict}, ${regState} - ${regPinCode}`.replace(/^,\s*/g, '')
        : `${regAddress || regVillage}, ${regMandal ? regMandal + ', ' : ''}${regDistrict}, ${regState} - ${regPinCode}`;

    const newUser = {
      id: 'u_' + Date.now(),
      role: selectedRole,
      profilePhoto: regProfilePhoto || '',
      name: regName.trim(),
      ownerName: regOwnerName.trim() || regName.trim(),
      mobile: cleanMobile,
      altMobile: regAltMobile.replace(/\D/g, ''),
      email: cleanEmail,
      gender: regGender,
      dob: regDob,
      houseNo: regHouseNo.trim(),
      streetArea: regStreetArea.trim(),
      address: composedAddress,
      lat: mapPinCoords.lat,
      lng: mapPinCoords.lng,
      village: regVillage.trim(),
      mandal: regMandal.trim(),
      district: regDistrict.trim(),
      state: regState.trim(),
      pinCode: regPinCode.trim(),
      preferredLanguage: regPrefLang,
      storeType: regStoreType,
      operatingHours: regOperatingHours,
      openingTime: regOpeningTime,
      closingTime: regClosingTime,
      majorCrops: regMajorCrops.trim(),
      vehicleType: regVehicleType,
      drivingLicence: regDrivingLicence.trim().toUpperCase(),
      vehicleNumber: regVehicleNumber.trim().toUpperCase(),
      rcDocName: regRcDocName,
      insuranceDocName: regInsuranceDocName,
      emergencyContact: regEmergencyContact.replace(/\D/g, ''),
      bankAccount: regBankAccount.trim(),
      ifscCode: regIfscCode.trim().toUpperCase(),
      upiId: regUpiId.trim(),
      approved: !needsApproval,
      wallet: 0,
      ordersCompleted: 0,
      referredBy: regReferralCode.trim() || null,
    };

    setUsers([newUser, ...users]);
    setDoc(doc(db, 'users', newUser.id), newUser).catch(() => {});

    setGeneratedEmailOtp('');
    setRegOtpSent(false);
    setCurrentUser(newUser);
    setShowWelcomeSmile(true);
    setActiveTab('home');
    window.history.pushState({ rythuNav: true }, '');
    setTimeout(() => setShowWelcomeSmile(false), 3500);
  };

  const handleStrictLogout = () => {
    stopAlertRingtone();
    try { localStorage.removeItem('rythu_active_session_user'); } catch {}
    setShowAiAssistantModal(false);
    setAiSelectedLang(null);
    setAiQueryInput('');
    setAiMessages([]);
    setShowSellerAiModal(false);
    setSellerAiLang(null);
    setSellerAiQuery('');
    setSellerAiMessages([]);
    setCurrentUser(null);
    setSelectedRole(null);
    setLoginIdentifier('');
    setGeneratedEmailOtp('');
    setAuthMsg('');
    setProfileSubView(null);
    setIsEditingProfile(false);
    setActiveTab('home');
  };

const handleProfilePhotoPick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setRegProfilePhoto(dataUrl);
      if (currentUser) {
        const updated = { ...currentUser, profilePhoto: dataUrl };
        setCurrentUser(updated);
        setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
        updateDoc(doc(db, 'users', updated.id), { profilePhoto: dataUrl }).catch(() => {});
        notify('Profile Photo Updated!');
      }
    } catch {
      notify('Could not process photo.');
    }
  };

  const fetchAddressFromCoords = async (lat, lng) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      );
      const data = await res.json();
      if (data && data.display_name) {
        const parts = data.display_name.split(',').map((s) => s.trim());
        setMapPinTitle(parts.slice(0, 2).join(', ') || 'Current Pinned Location');
        setMapPinFullAddress(data.display_name);
        return;
      }
    } catch {}
    setMapPinTitle(`Nellore Pinned (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
    setMapPinFullAddress(`Lat ${lat.toFixed(5)}, Lng ${lng.toFixed(5)}, Nellore, Andhra Pradesh`);
  };

  const handleUseCurrentLocationMap = () => {
    setIsLocatingGps(true);
    setIsEditingPinText(false);
    setActiveTab('mapPin');
    if (!navigator.geolocation) {
      setIsLocatingGps(false);
      fetchAddressFromCoords(mapPinCoords.lat, mapPinCoords.lng);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        setMapPinCoords({ lat, lng });
        await fetchAddressFromCoords(lat, lng);
        setIsLocatingGps(false);
      },
      async () => {
        const lat = 14.4426;
        const lng = 79.9865;
        setMapPinCoords({ lat, lng });
        await fetchAddressFromCoords(lat, lng);
        setIsLocatingGps(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleAdjustPin = async (dLat, dLng) => {
    const lat = Number((mapPinCoords.lat + dLat).toFixed(5));
    const lng = Number((mapPinCoords.lng + dLng).toFixed(5));
    setMapPinCoords({ lat, lng });
    await fetchAddressFromCoords(lat, lng);
  };

  const handleConfirmSetLocation = () => {
    const newId = 'loc_' + Date.now();
    const newEntry = {
      id: newId,
      tag: mapPinTag,
      title: mapPinTitle,
      full: mapPinFullAddress,
      distance: '0 m',
      lat: mapPinCoords.lat,
      lng: mapPinCoords.lng,
    };
    setSavedAddresses((prev) => [newEntry, ...prev]);
    setActiveAddrId(newId);
    setCurrentUser((prev) => (prev ? { ...prev, address: mapPinTitle, lat: mapPinCoords.lat, lng: mapPinCoords.lng } : prev));
    if (currentUser?.id) {
      updateDoc(doc(db, 'users', currentUser.id), {
        address: mapPinTitle,
        lat: mapPinCoords.lat,
        lng: mapPinCoords.lng,
      }).catch(() => {});
    }
    setActiveTab('home');
    notify(`Selected Location - ${mapPinTitle}`);
  };

const handleFarmerEnChange = (val) => {
    setFNameEn(val);
    const key = val.trim().toLowerCase();
    if (EN_TO_TE[key]) setFNameTe(EN_TO_TE[key]);
  };

  const handleFarmerTeChange = (val) => {
    setFNameTe(val);
    if (TE_TO_EN[val.trim()]) setFNameEn(TE_TO_EN[val.trim()]);
  };

  const handleSelectCatalogProduct = (item) => {
    if (!item) {
      setSelectedCatalogId('custom');
      setFNameEn('');
      setFNameTe('');
      setFImg('https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80');
      return;
    }
    setSelectedCatalogId(item.id);
    setFNameEn(item.nameEn);
    setFNameTe(item.nameTe);
    setFCat(item.cat || 'Vegetables');
    setFUnit(item.defaultUnit || 'Kg');
    setFImg(item.img);
  };

  const handlePublishRoleProduct = (e, roleSource) => {
    e.preventDefault();
    if (!fNameEn.trim() || !fPrice) return;
    const baseRate = Number(fPrice);
    const newProd = {
      id: 'p_' + Date.now(),
      postedByRole: roleSource,
      farmerId: currentUser.id,
      farmerName: `${currentUser.name} • ${currentUser.address}`,
      sellerLat: Number(currentUser.lat) || mapPinCoords.lat,
      sellerLng: Number(currentUser.lng) || mapPinCoords.lng,
      distanceKm: 4,
      nameEn: fNameEn.trim(),
      nameTe: fNameTe.trim() || fNameEn.trim(),
      cat: fCat,
      quality: fQuality,
      unit: fUnit,
      packLabel: `1 ${fUnit}`,
      mrp: baseRate + 16,
      retailPrice: roleSource === 'retail' ? baseRate : baseRate + 10,
      farmerDirectPrice: baseRate,
      wholesalePrice: roleSource === 'wholesale' ? baseRate : baseRate + 4,
      minWholesaleQty: 25,
      stockKg: Number(fQty),
      inStock: true,
      desc: `${fQuality} ${fNameEn.trim()} (${fCat}) listed by ${currentUser.name}.`,
      availableFrom: fAvailTime,
      img: fImg || 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80',
    };
    setProducts((prev) => [newProd, ...prev]);
    setDoc(doc(db, 'products', newProd.id), newProd).catch(() => {});
    notify(`Published ${newProd.nameEn} (${fCat} • ${fQuality} • ${fQty} ${fUnit})!`);
  };

  const renderPostProductForm = (roleSource, submitLabel) => {
    const q = sellerCatalogSearch.trim().toLowerCase();
    const filteredSellerCatalog = masterCatalog.filter((c) => {
      const catOk = sellerCatalogFilter === 'All' || c.cat === sellerCatalogFilter;
      const searchOk =
        !q ||
        c.nameEn.toLowerCase().includes(q) ||
        c.nameTe.includes(sellerCatalogSearch.trim()) ||
        c.cat.toLowerCase().includes(q);
      return catOk && searchOk;
    });

return (
      <form onSubmit={(e) => handlePublishRoleProduct(e, roleSource)} className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-3">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[11px] font-extrabold text-[#15803D]">
              1. Search or Select from Admin Catalog ({masterCatalog.length})
            </label>
            <button
              type="button"
              onClick={() => handleSelectCatalogProduct(null)}
              className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${selectedCatalogId === 'custom' ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-600'}`}
            >
              + Custom Item
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-2">
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2">
              <Search className="h-3.5 w-3.5 text-slate-400 mr-1.5 flex-shrink-0" />
              <input
                type="text"
                value={sellerCatalogSearch}
                onChange={(e) => {
                  setSellerCatalogSearch(e.target.value);
                  if (e.target.value.trim()) handleFarmerEnChange(e.target.value);
                }}
                placeholder="Search item..."
                className="w-full bg-transparent text-[11px] font-bold focus:outline-none"
              />
              {renderVoiceMicButton((spoken) => handleVoiceCommandForRole(spoken, setSellerCatalogSearch), 'h-7 w-7')}
            </div>

            <select
              value={sellerCatalogFilter}
              onChange={(e) => setSellerCatalogFilter(e.target.value)}
              className="bg-emerald-50/70 border border-emerald-200 rounded-xl px-2.5 py-2 font-extrabold text-[11px] text-[#0F5132]"
            >
              <option value="All">All Categories</option>
              {categoriesList.map((c) => (
                <option key={c.id} value={c.labelEn}>{c.labelEn}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-0.5">
            {filteredSellerCatalog.map((item) => {
              const isSel = selectedCatalogId === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => handleSelectCatalogProduct(item)}
                  className={`rounded-2xl p-2 border text-center transition ${isSel ? 'border-2 border-[#15803D] bg-emerald-50 shadow-sm' : 'border-slate-200 bg-slate-50/50'}`}
                >
                  <img src={item.img} alt={item.nameEn} className="h-12 w-12 rounded-xl object-cover mx-auto mb-1" />
                  <p className="text-[10px] font-extrabold text-slate-900 truncate">{item.nameEn}</p>
                  <p className="text-[9px] font-bold text-[#15803D] truncate">{item.nameTe}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center space-x-2.5 bg-emerald-50/50 border border-emerald-200 rounded-2xl p-2.5">
          <img src={fImg} alt={fNameEn} className="h-12 w-12 rounded-xl object-cover flex-shrink-0 bg-white" />
          <div className="grid grid-cols-2 gap-1.5 flex-1">
            <input
              type="text"
              required
              value={fNameEn}
              onChange={(e) => handleFarmerEnChange(e.target.value)}
              placeholder="Product Name (EN)"
              className="w-full bg-white border rounded-xl px-2.5 py-2 font-bold text-xs"
            />
            <input
              type="text"
              required
              value={fNameTe}
              onChange={(e) => handleFarmerTeChange(e.target.value)}
              placeholder="పేరు తెలుగులో"
              className="w-full bg-white border rounded-xl px-2.5 py-2 font-bold text-xs text-[#15803D]"
            />
          </div>
        </div>

    <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[10px] font-bold text-slate-400">Category</label>
            <select value={fCat} onChange={(e) => setFCat(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 font-extrabold text-slate-800">
              {categoriesList.map((c) => (
                <option key={c.id} value={c.labelEn}>{c.labelEn}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[10px] font-bold text-slate-400">Quality Grade</label>
            <select value={fQuality} onChange={(e) => setFQuality(e.target.value)} className="w-full bg-emerald-50/60 border border-emerald-200 rounded-xl px-3 py-2.5 font-extrabold text-[#15803D]">
              {QUALITY_GRADES.map((q) => (
                <option key={q} value={q}>{q}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[10px] font-bold text-slate-400">Quantity & Unit</label>
            <div className="flex space-x-1.5">
              <input type="number" required value={fQty} onChange={(e) => setFQty(e.target.value)} className="w-full bg-slate-50 border rounded-xl px-3 py-2.5 font-bold" />
              <select value={fUnit} onChange={(e) => setFUnit(e.target.value)} className="bg-emerald-50 border border-emerald-200 text-[#15803D] rounded-xl px-2.5 py-2.5 font-extrabold">
                <option value="Kg">Kg</option>
                <option value="Grams">Grams</option>
                <option value="Litres">Litres</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-[10px] font-bold text-slate-400">Price (₹ / {fUnit})</label>
            <input type="number" required value={fPrice} onChange={(e) => setFPrice(e.target.value)} className="w-full bg-slate-50 border rounded-xl px-3 py-2.5 font-extrabold text-[#15803D]" />
          </div>
        </div>

        <div>
          <label className="text-[10px] font-bold text-slate-400">Availability Slot</label>
          <select value={fAvailTime} onChange={(e) => setFAvailTime(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 font-extrabold text-slate-800 mt-1">
            {AVAILABILITY_SLOTS.map((slot) => (
              <option key={slot} value={slot}>{slot}</option>
            ))}
          </select>
        </div>

        <button type="submit" className="w-full bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow-md text-sm">
          {submitLabel}
        </button>
      </form>
    );
  };

  // =========================================================================
  // VOICE SEARCH & SMART VOICE ACTION FOR ALL ROLES (TE-IN / EN-IN)
  // =========================================================================
  const [isListeningVoice, setIsListeningVoice] = useState(false);

  const parseVoiceQuantity = useCallback((spokenLower) => {
    const numMatch = spokenLower.match(/(\d+(?:\.\d+)?)/);
    if (numMatch) return Math.max(1, Number(numMatch[1]));
    const wordMap = {
      one: 1, okati: 1, 'ఒకటి': 1,
      two: 2, rendu: 2, 'రెండు': 2,
      three: 3, moodu: 3, 'మూడు': 3,
      four: 4, nalugu: 4, 'నాలుగు': 4,
      five: 5, aidu: 5, 'ఐదు': 5,
      ten: 10, padi: 10, 'పది': 10,
    };
    for (const [k, v] of Object.entries(wordMap)) {
      if (spokenLower.includes(k)) return v;
    }
    return 1;
  }, []);

  const handleVoiceCommandForRole = useCallback(
    (transcript, targetFieldSetter = null) => {
      const cleanText = (transcript || '').trim();
      if (!cleanText) return;
      const lower = cleanText.toLowerCase();

      if (typeof targetFieldSetter === 'function') {
        targetFieldSetter(cleanText);
      }

      if (currentUser?.role === 'customer') {
        if (lower.includes('cart') || cleanText.includes('కార్ట్')) {
          setActiveTab('cart');
          notify(`Voice: Opening Cart ("${cleanText}")`);
          return;
        }
        if (lower.includes('checkout') || lower.includes('order place') || cleanText.includes('ఆర్డర్')) {
          setActiveTab('checkout');
          notify(`Voice: Going to Checkout ("${cleanText}")`);
          return;
        }
        if (lower.includes('track') || cleanText.includes('ట్రాక్')) {
          setActiveTab('trackOrder');
          notify(`Voice: Opening Order Tracking ("${cleanText}")`);
          return;
        }

        let matchedProd = products.find(
          (p) =>
            lower.includes(p.nameEn.toLowerCase()) ||
            (p.nameTe && cleanText.includes(p.nameTe))
        );
        if (!matchedProd) {
          for (const [enKey, teVal] of Object.entries(EN_TO_TE)) {
            if (lower.includes(enKey) || cleanText.includes(teVal)) {
              matchedProd = products.find((p) => p.nameEn.toLowerCase().includes(enKey));
              if (matchedProd) break;
            }
          }
        }

        const wantsAddToCart =
          lower.includes('add') ||
          lower.includes('buy') ||
          cleanText.includes('కావాలి') ||
          cleanText.includes('చేర్చు') ||
          cleanText.includes('తీసుకో');

        if (matchedProd && wantsAddToCart) {
          const qtyToAdd = parseVoiceQuantity(lower);
          setCart((prev) => ({ ...prev, [matchedProd.id]: (prev[matchedProd.id] || 0) + qtyToAdd }));
          setSearch(matchedProd.nameEn);
          setActiveTab('home');
          notify(`Voice Added: ${qtyToAdd} × ${matchedProd.nameEn} to Cart!`);
          return;
        }

        setSearch(cleanText);
        setSelectedCat('All');
        setSelectedCatSource(null);
        setActiveTab('home');
        notify(`Voice Search: "${cleanText}"`);
        return;
      }

      if (['farmer', 'wholesale', 'retail'].includes(currentUser?.role)) {
        if (
          lower.includes('sell') ||
          lower.includes('add stock') ||
          lower.includes('post') ||
          cleanText.includes('అమ్ము') ||
          cleanText.includes('స్టాక్')
        ) {
          setActiveTab('sellStock');
        } else if (lower.includes('order') || cleanText.includes('ఆర్డర్')) {
          setActiveTab('orders');
        } else if (lower.includes('rate') || lower.includes('mandi') || cleanText.includes('ధర')) {
          setActiveTab('marketRates');
        } else if (lower.includes('browse') || lower.includes('buy') || cleanText.includes('కొను')) {
          setActiveTab('browse');
        }

        setSellerCatalogSearch(cleanText);
        const foundCatalog = masterCatalog.find(
          (c) =>
            lower.includes(c.nameEn.toLowerCase()) ||
            (c.nameTe && cleanText.includes(c.nameTe))
        );
        if (foundCatalog) {
          handleSelectCatalogProduct(foundCatalog);
          const qtyParsed = parseVoiceQuantity(lower);
          if (/\d+/.test(lower)) setFQty(String(qtyParsed));
          notify(`Voice Selected: ${foundCatalog.nameEn} (${foundCatalog.nameTe})`);
        } else {
          handleFarmerEnChange(cleanText);
          notify(`Voice Input: "${cleanText}"`);
        }
        return;
      }

      setSearch(cleanText);
      notify(`Voice Command: "${cleanText}"`);
    },
    [currentUser?.role, products, masterCatalog, parseVoiceQuantity, notify]
  );

  const renderVoiceMicButton = (onResult = null, sizeClass = 'h-8 w-8') => (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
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

          rec.onresult = (ev) => {
            const spoken = ev.results?.[0]?.[0]?.transcript || '';
            setIsListeningVoice(false);
            if (typeof onResult === 'function') {
              onResult(spoken);
            } else {
              handleVoiceCommandForRole(spoken);
            }
          };
          rec.onerror = () => {
            setIsListeningVoice(false);
            notify('Could not hear clearly. Please try again.');
          };
          rec.onend = () => {
            setIsListeningVoice(false);
          };
          rec.start();
        } catch {
          setIsListeningVoice(false);
          notify('Microphone permission is required for voice search.');
        }
      }}
      title="Voice Search / Voice Command"
      className={`${sizeClass} rounded-full flex items-center justify-center flex-shrink-0 transition ${
        isListeningVoice
          ? 'bg-rose-600 text-white animate-pulse shadow-md'
          : 'bg-emerald-50 hover:bg-emerald-100 text-[#15803D] border border-emerald-200'
      }`}
    >
      {isListeningVoice ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
    </button>
  );

  const fontStyle = { fontFamily: "'Plus Jakarta Sans', 'Noto Sans Telugu', sans-serif" };

  const renderLegalModals = () => (
    <>
      {/* PRIVACY POLICY MODAL */}
      {showPrivacyModal && (
        <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-md w-full max-h-[82vh] overflow-y-auto space-y-3 shadow-2xl border border-emerald-100 text-xs">
            <div className="flex items-center justify-between border-b pb-2.5">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="h-5 w-5 text-[#15803D]" />
                <h3 className="text-base font-extrabold text-slate-900">Rythu Basket Privacy Policy</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="h-7 w-7 rounded-full bg-slate-100 text-slate-600 font-extrabold flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2.5 text-[11px] text-slate-600 leading-relaxed">
              <p>
                <strong>1. Information We Collect:</strong> Rythu Basket collects your Name, Mobile Number, Email ID, Delivery/Store/Farm Address, GPS Location coordinates, and Order History to connect Farmers, Wholesalers, Retail Shops, Delivery Partners, and Customers in Nellore District.
              </p>
              <p>
                <strong>2. How We Use Your Data:</strong> Your location and contact details are used strictly for order fulfillment, live delivery route tracking, OTP verification, digital invoices, and customer support. We never sell your personal information to third parties.
              </p>
              <p>
                <strong>3. Payments & Security:</strong> All data is transmitted securely over encrypted HTTPS / Firebase Cloud connections. Direct UPI & Wallet transactions are verified for order settlement and refunds.
              </p>
              <p>
                <strong>4. Account & Data Deletion:</strong> You may permanently delete your account and personal profile anytime using the <strong>Delete Account</strong> option in your Profile after Email OTP verification, or by contacting our Nellore Support Helpline at <strong>8328261103</strong>.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowPrivacyModal(false)}
              className="w-full bg-[#15803D] text-white font-extrabold py-3 rounded-2xl shadow text-xs"
            >
              Close Privacy Policy
            </button>
          </div>
        </div>
      )}

      {/* TERMS & CONDITIONS MODAL */}
      {showTermsModal && (
        <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-md w-full max-h-[82vh] overflow-y-auto space-y-3 shadow-2xl border border-emerald-100 text-xs">
            <div className="flex items-center justify-between border-b pb-2.5">
              <div className="flex items-center space-x-2">
                <ClipboardList className="h-5 w-5 text-[#15803D]" />
                <h3 className="text-base font-extrabold text-slate-900">Terms & Conditions</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="h-7 w-7 rounded-full bg-slate-100 text-slate-600 font-extrabold flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2.5 text-[11px] text-slate-600 leading-relaxed">
              <p>
                <strong>1. Platform Role:</strong> Rythu Basket acts as a local digital marketplace connecting Farmers, Wholesale Traders, Retail Shops, Delivery Partners, and Customers across Nellore District. Each seller is responsible for the freshness, weight, and quality grade of their listed produce.
              </p>
              <p>
                <strong>2. Account Approval & Authenticity:</strong> Farmers, Wholesalers, and Retail Shops require Master Admin approval before accepting orders. Providing false stock, misleading prices, or fake documents may result in account suspension.
              </p>
              <p>
                <strong>3. Pricing, Delivery & Payments:</strong> Orders ₹99 and above qualify for free customer delivery (₹20 delivery fee below ₹99). Promotional coupons and Rythu Wallet balances are subject to active campaign limits.
              </p>
              <p>
                <strong>4. 5-Hour Concern & Refund Policy:</strong> Concerns for damaged, expired, or short-quantity items must be raised within <strong>5 hours</strong> of order delivery with clear photo proof of the actual ordered item. Orders picked up directly at a Farm or Store (₹0 pickup mode) are inspected at pickup and are not eligible for post-pickup damage claims.
              </p>
              <p>
                <strong>5. Delivery Partner Conduct:</strong> Delivery Partners must follow safe driving rules, verify B2B delivery OTPs where applicable, and complete pickups/drops promptly.
              </p>
              <p>
                <strong>6. Support & Disputes:</strong> For assistance or dispute resolution, contact Rythu Basket Nellore Support at <strong>8328261103</strong>.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowTermsModal(false)}
              className="w-full bg-[#15803D] text-white font-extrabold py-3 rounded-2xl shadow text-xs"
            >
              I Understand & Close
            </button>
          </div>
        </div>
      )}
    </>
  );

  // =========================================================================
  // 0. DIRECT INVOICE PDF PRINT VIEW
  // =========================================================================
  if (sharedInvoiceData) {
    return (
      <div style={fontStyle} className="min-h-screen bg-white max-w-xl mx-auto p-6 text-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b-2 border-[#15803D] pb-4">
          <div className="flex items-center space-x-3">
            <img src="/icon-512.png" alt="Logo" className="h-14 w-14 rounded-full border-2 border-[#EAB308]" />
            <div>
              <h1 className="text-xl font-extrabold text-[#15803D]">రైతు బాస్కెట్ • Rythu Basket</h1>
              <p className="text-xs text-slate-500">Nellore Direct Farm-to-Home Marketplace</p>
            </div>
          </div>
          <div className="text-right text-xs">
            <span className="bg-emerald-50 text-[#15803D] font-extrabold px-2.5 py-1 rounded">TAX INVOICE</span>
            <p className="font-bold mt-1">#{sharedInvoiceData.id}</p>
            <p className="text-slate-500">{sharedInvoiceData.date}</p>
          </div>
        </div>

<div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-2xl border">
          <div>
            <p className="font-extrabold text-slate-500">FROM / SELLER</p>
            <p className="font-bold mt-0.5">Rythu Basket Nellore</p>
            <p>Support: 8328261103</p>
          </div>
          <div>
            <p className="font-extrabold text-slate-500">BILL & DELIVER TO</p>
            <p className="font-bold mt-0.5">{sharedInvoiceData.name} (+91 {sharedInvoiceData.mobile})</p>
            <p>{sharedInvoiceData.address}</p>
          </div>
        </div>

        <table className="w-full text-xs border-collapse border border-slate-200">
          <thead>
            <tr className="bg-[#15803D] text-white">
              <th className="p-2 text-left">#</th>
              <th className="p-2 text-left">Product</th>
              <th className="p-2 text-center">Qty</th>
              <th className="p-2 text-right">Rate</th>
              <th className="p-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {(sharedInvoiceData.items || []).map((it, idx) => (
              <tr key={idx} className="border-b">
                <td className="p-2">{idx + 1}</td>
                <td className="p-2 font-bold">{it.name}</td>
                <td className="p-2 text-center">{it.qty} {it.unit || 'Kg'}</td>
                <td className="p-2 text-right">₹{Number(it.price).toFixed(2)}</td>
                <td className="p-2 text-right font-bold">₹{(it.price * it.qty).toFixed(2)}</td>
              </tr>
            ))}
            <tr className="bg-emerald-50 font-extrabold text-sm">
              <td colSpan={4} className="p-2.5 text-right">Grand Total Paid</td>
              <td className="p-2.5 text-right text-[#15803D]">₹{Number(sharedInvoiceData.total).toFixed(2)}</td>
            </tr>
          </tbody>
        </table>

        <div className="flex space-x-3 pt-2 print:hidden">
          <button onClick={() => window.print()} className="flex-1 bg-[#15803D] text-white font-extrabold py-3 rounded-xl">
            Save / Print PDF
          </button>
          <button
            onClick={() => {
              window.history.replaceState({}, '', '/');
              setSharedInvoiceData(null);
            }}
            className="px-4 border border-slate-300 font-extrabold py-3 rounded-xl"
          >
            Back to App
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 0B. DIRECT SELLER PAYOUT STATEMENT PDF PRINT VIEW
  // =========================================================================
  if (sharedSellerStatementData) {
    const s = sharedSellerStatementData;
    return (
      <div style={fontStyle} className="min-h-screen bg-white max-w-xl mx-auto p-6 text-slate-800 space-y-5">
        <div className="bg-[#1B5E20] text-white p-4 rounded-t-2xl text-center">
          <div className="flex items-center justify-center space-x-3">
            <img src="/icon-512.png" alt="Logo" className="h-11 w-11 rounded-full border-2 border-[#EAB308] bg-white" />
            <div>
              <h1 className="text-lg font-extrabold tracking-wide">RYTHU BASKET - SELLER STATEMENT</h1>
              <p className="text-[11px] text-emerald-100">Nellore Direct Farm-to-Home Marketplace • Payout Receipt</p>
            </div>
          </div>
        </div>

        <table className="w-full text-xs border-collapse border border-slate-300">
          <tbody>
            <tr className="border-b border-slate-300">
              <td className="p-3 font-extrabold bg-[#E8F5E9] w-1/2 border-r border-slate-300">Seller</td>
              <td className="p-3 font-extrabold bg-[#FFFDE7] text-slate-900">{s.sellerName}</td>
            </tr>
            <tr className="border-b border-slate-300">
              <td className="p-3 font-extrabold bg-[#E8F5E9] border-r border-slate-300">Payout ID & Date</td>
              <td className="p-3 font-bold">{s.payoutId} • {s.paidDateStr}</td>
            </tr>
            <tr className="border-b border-slate-300">
              <td className="p-3 font-extrabold bg-[#E8F5E9] border-r border-slate-300">Seller Type</td>
              <td className="p-3 font-bold">{s.sellerType}</td>
            </tr>
            <tr className="border-b border-slate-300">
              <td className="p-3 font-extrabold bg-[#E8F5E9] border-r border-slate-300">Mobile Number</td>
              <td className="p-3 font-bold">{s.mobile}</td>
            </tr>
            <tr className="border-b border-slate-300">
              <td className="p-3 font-extrabold bg-[#E8F5E9] border-r border-slate-300">Bank A/C (Last 5) / UPI ID</td>
              <td className="p-3 font-bold">{s.bankOrUpi}</td>
            </tr>
            <tr className="border-b border-slate-300">
              <td className="p-3 font-extrabold bg-[#E8F5E9] border-r border-slate-300">Orders Delivered</td>
              <td className="p-3 font-bold">{s.ordersDelivered}</td>
            </tr>
            <tr className="border-b border-slate-300">
              <td className="p-3 font-extrabold bg-[#E8F5E9] border-r border-slate-300">Total Sales</td>
              <td className="p-3 font-bold">₹{Number(s.totalSales || 0).toFixed(2)}</td>
            </tr>
            <tr className="border-b border-slate-300">
              <td className="p-3 font-extrabold bg-[#E8F5E9] border-r border-slate-300">Less: Refunds</td>
              <td className="p-3 font-bold text-rose-700">- ₹{Number(s.refunds || 0).toFixed(2)}</td>
            </tr>
            <tr className="border-b border-slate-300">
              <td className="p-3 font-extrabold bg-[#E8F5E9] border-r border-slate-300">Less: Commission ({s.commissionPct}%)</td>
              <td className="p-3 font-bold text-amber-800">- ₹{Number(s.commission || 0).toFixed(2)}</td>
            </tr>
            <tr className="border-b border-slate-300">
              <td className="p-3 font-extrabold bg-[#E8F5E9] border-r border-slate-300">Amount Paid Now</td>
              <td className="p-3 font-extrabold text-[#15803D] text-sm">₹{Number(s.amountPaidNow || 0).toFixed(2)}</td>
            </tr>
            <tr className="border-b border-slate-300">
              <td className="p-3 font-extrabold bg-[#E8F5E9] border-r border-slate-300">Total Already Paid</td>
              <td className="p-3 font-bold">₹{Number(s.alreadyPaid || 0).toFixed(2)}</td>
            </tr>
            <tr className="border-b border-slate-300">
              <td className="p-3 font-extrabold bg-[#E8F5E9] border-r border-slate-300">Balance To Pay</td>
              <td className="p-3 font-extrabold">₹{Number(s.balanceToPay || 0).toFixed(2)}</td>
            </tr>
            <tr>
              <td className="p-3 font-extrabold bg-[#E8F5E9] border-r border-slate-300">Payment Status</td>
              <td className="p-3 font-extrabold text-[#15803D]">{s.paymentStatus}</td>
            </tr>
          </tbody>
        </table>

        <div className="flex justify-between pt-8 text-xs font-extrabold text-slate-700">
          <span>Authorised Signature: ____________</span>
          <span>Seller Signature: ____________</span>
        </div>

        <div className="flex space-x-3 pt-4 print:hidden">
          <button onClick={() => window.print()} className="flex-1 bg-[#15803D] text-white font-extrabold py-3 rounded-xl">
            Save / Print Statement PDF
          </button>
          <button
            onClick={() => {
              window.history.replaceState({}, '', '/');
              setSharedSellerStatementData(null);
            }}
            className="px-4 border border-slate-300 font-extrabold py-3 rounded-xl"
          >
            Back to App
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 1. HOME / ROLE ENTRY PAGE
  // =========================================================================
  if (!selectedRole) {
    const roleCards = [
      { id: 'customer', te: 'వినియోగదారులు', en: 'Shop for Fresh Produce', bg: 'bg-[#ECFDF5] border-[#BBF7D0]', badgeBg: 'bg-[#DCFCE7] text-[#15803D]', arrowBg: 'bg-[#D1FAE5] text-[#15803D]', icon: ShoppingCart },
      { id: 'farmer', te: 'రైతు విభాగం', en: 'Farmers Section', bg: 'bg-[#FFFBEB] border-[#FDE68A]', badgeBg: 'bg-[#FEF3C7] text-[#B45309]', arrowBg: 'bg-[#FDE68A] text-[#B45309]', icon: Sprout },
      { id: 'retail', te: 'రిటైల్ షాపులు', en: 'Retail Shops', bg: 'bg-[#FFF7ED] border-[#FED7AA]', badgeBg: 'bg-[#FFEDD5] text-[#C2410C]', arrowBg: 'bg-[#FED7AA] text-[#C2410C]', icon: Store },
      { id: 'wholesale', te: 'హోల్‌సేల్ మండీ', en: 'Wholesale Market', bg: 'bg-[#EFF6FF] border-[#BFDBFE]', badgeBg: 'bg-[#DBEAFE] text-[#1D4ED8]', arrowBg: 'bg-[#BFDBFE] text-[#1D4ED8]', icon: Warehouse },
      { id: 'delivery', te: 'డెలివరీ & ట్రాకింగ్', en: 'Delivery Fleet', bg: 'bg-[#F5F3FF] border-[#DDD6FE]', badgeBg: 'bg-[#EDE9FE] text-[#6D28D9]', arrowBg: 'bg-[#DDD6FE] text-[#6D28D9]', icon: Truck },
      { id: 'admin', te: 'అడ్మిన్ (Admin)', en: 'Admin Login', bg: 'bg-[#F0FDFA] border-[#99F6E4]', badgeBg: 'bg-[#CCFBF1] text-[#0F766E]', arrowBg: 'bg-[#99F6E4] text-[#0F766E]', icon: ShieldCheck },
    ];

return (
      <div style={fontStyle} className="min-h-screen bg-[#F5F7F5] max-w-md mx-auto text-slate-800 shadow-2xl pb-24 relative overflow-x-hidden">
        {showPermissionPrompt && (
          <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-5 max-w-xs w-full space-y-4 shadow-2xl border border-emerald-100">
              <div className="flex items-center space-x-3">
                <img src="/icon-512.png" alt="Logo" className="h-12 w-12 rounded-full border-2 border-[#15803D]" />
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Allow Rythu Basket Permissions</h3>
                  <p className="text-[10px] text-slate-500">One-time setup for accurate delivery & alerts</p>
                </div>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex items-center space-x-2.5 bg-emerald-50/70 p-2.5 rounded-xl">
                  <MapPin className="h-4 w-4 text-[#15803D] flex-shrink-0" />
                  <span><strong>Precise Location:</strong> Accurate customer, farm & delivery tracking</span>
                </div>
                <div className="flex items-center space-x-2.5 bg-emerald-50/70 p-2.5 rounded-xl">
                  <MessageSquare className="h-4 w-4 text-[#15803D] flex-shrink-0" />
                  <span><strong>Messages & Sound Alerts:</strong> 15-sec order ringtone & SMS updates</span>
                </div>
                <div className="flex items-center space-x-2.5 bg-emerald-50/70 p-2.5 rounded-xl">
                  <Phone className="h-4 w-4 text-[#15803D] flex-shrink-0" />
                  <span><strong>Phone Calls:</strong> Direct rider-to-customer & store call support</span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleGrantDevicePermissions}
                className="w-full bg-[#15803D] text-white font-extrabold py-3 rounded-2xl shadow text-xs"
              >
                Allow All Permissions (One-Time)
              </button>
            </div>
          </div>
        )}

        <div className="bg-gradient-to-b from-[#0E5A2B] via-[#15803D] to-[#4ADE80]/30 text-white rounded-b-[36px] px-4 pt-4 pb-6 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center space-x-2.5">
              <div className="h-12 w-12 rounded-full bg-white p-0.5 border-2 border-[#EAB308] shadow overflow-hidden flex-shrink-0">
                <img src="/icon-512.png" alt="Rythu Basket" className="h-full w-full object-cover rounded-full" />
              </div>
              <div>
                <h1 className="text-lg font-extrabold leading-tight tracking-tight">రైతు బాస్కెట్</h1>
                <p className="text-xs font-extrabold text-emerald-100 leading-tight">Rythu Basket</p>
                <p className="text-[10px] text-emerald-200">రైతు నుండి వినియోగదారుడి వరకు...</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => setLang(lang === 'te' ? 'en' : 'te')}
                className="bg-white text-[#15803D] px-3 py-1.5 rounded-full text-xs font-extrabold flex items-center space-x-1 shadow"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>{lang === 'te' ? 'తెలుగు ▾' : 'English ▾'}</span>
              </button>
              <div className="relative h-9 w-9 rounded-full bg-white/15 border border-white/25 flex items-center justify-center">
                <Bell className="h-4 w-4 text-white" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500" />
              </div>
            </div>
          </div>

          <div className="mt-4 bg-gradient-to-r from-white/95 via-white/90 to-emerald-50/90 rounded-3xl p-3.5 shadow-md flex items-center justify-between relative z-10 text-slate-900">
            <div className="space-y-2 max-w-[55%]">
              <p className="text-xs font-extrabold text-[#15803D] leading-snug">
                మా రైతు ఉత్పత్తులు
              </p>
              <h2 className="text-base font-extrabold text-slate-900 leading-tight border-b-2 border-[#EAB308] pb-1 inline-block">
                మీ ఇంటి వద్దకు!
              </h2>
              <button
                type="button"
                onClick={() => {
                  setSelectedRole('customer');
                  setAuthScreen('login');
                  window.history.pushState({ rythuNav: true }, '');
                }}
                className="bg-[#15803D] hover:bg-[#0F5132] text-white text-[11px] font-extrabold px-3.5 py-2 rounded-full shadow flex items-center space-x-1 transition"
              >
                <span>ఇప్పుడే ఆర్డర్ చేయండి</span>
                <span>→</span>
              </button>
            </div>

<div className="w-[43%] flex justify-end">
              <img
                src={FARMER_HERO_IMG}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/icon-512.png';
                }}
                alt="Indian Farmer"
                className="h-28 w-28 rounded-2xl object-cover object-top border-2 border-[#15803D]/30 shadow-md bg-emerald-50"
              />
            </div>
          </div>
        </div>

        <div className="px-3.5 pt-4 grid grid-cols-2 gap-2.5">
          {roleCards.map((r) => {
            const Icon = r.icon;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setSelectedRole(r.id);
                  setAuthScreen('login');
                  setLoginIdentifier('');
                  setRegOtpSent(false);
                  setAuthMsg('');
                  window.history.pushState({ rythuNav: true }, '');
                }}
                className={`${r.bg} border rounded-2xl p-3 shadow-sm hover:shadow-md flex items-center justify-between text-left transition active:scale-[0.98]`}
              >
                <div className="flex items-center space-x-2 min-w-0">
                  <div className={`h-11 w-11 rounded-2xl ${r.badgeBg} flex items-center justify-center flex-shrink-0 shadow-inner`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-extrabold text-slate-900 truncate">{r.te}</h3>
                    <p className="text-[10px] font-semibold text-slate-600 leading-tight mt-0.5">{r.en}</p>
                  </div>
                </div>
                <span className={`h-6 w-6 rounded-full ${r.arrowBg} flex items-center justify-center flex-shrink-0 ml-1`}>
                  <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </button>
            );
          })}
        </div>

        <div className="px-3.5 pt-3.5">
          <div className="bg-gradient-to-r from-[#0F5132] to-[#15803D] text-white rounded-2xl p-3.5 shadow-md flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="h-11 w-11 rounded-full bg-white/15 border border-white/25 flex items-center justify-center flex-shrink-0">
                <Phone className="h-5 w-5 text-[#FDE047]" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold leading-tight">సహాయం కావాలా?</h3>
                <p className="text-[11px] text-emerald-100">Contact Support</p>
              </div>
            </div>
            <a
              href="tel:8328261103"
              className="bg-[#FEF9C3] text-[#0F5132] font-extrabold text-xs px-4 py-2.5 rounded-full shadow flex items-center space-x-1.5"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>Call Us</span>
            </a>
          </div>
        </div>

{/* DYNAMIC ADMIN-CONTROLLED LANDING POSTER (BELOW CONTACT SUPPORT) */}
{(() => {
  const activeLandingPosters = heroGifBanners.filter(
    (g) => g.active !== false && (g.targetRole === 'landing' || g.targetRole === 'all')
  );
  if (activeLandingPosters.length === 0) return null;
  return (
    <div className="mt-3 space-y-2.5">
      {activeLandingPosters.map((poster) => (
        <div
          key={poster.id}
          className="relative rounded-3xl overflow-hidden shadow-md border border-emerald-200 bg-white"
        >
          <img
            src={poster.gifSrc}
            alt={poster.title || 'Rythu Basket Poster'}
            className="w-full h-36 object-cover"
          />
          {(poster.title || poster.subtitle || poster.tag) && (
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-4 flex flex-col justify-end text-white">
              {poster.tag && (
                <span className="bg-[#FDE047] text-slate-900 text-[9px] font-extrabold px-2.5 py-0.5 rounded-full w-fit uppercase">
                  {poster.tag}
                </span>
              )}
              {poster.title && <h4 className="text-sm font-extrabold mt-1 leading-tight">{poster.title}</h4>}
              {poster.subtitle && <p className="text-[11px] text-emerald-200 font-bold mt-0.5">{poster.subtitle}</p>}
            </div>
          )}
        </div>
      ))}
    </div>
  );
})()}

        <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-[#0D4A24] text-white px-6 py-2.5 rounded-t-3xl flex justify-center items-center z-40 shadow-2xl">
          <button
            type="button"
            onClick={() => setSelectedRole(null)}
            className="bg-[#D9F99D] text-[#0D4A24] px-8 py-1.5 rounded-2xl flex items-center space-x-2 text-xs font-extrabold shadow"
          >
            <Home className="h-4 w-4" />
            <span>Home</span>
          </button>
        </nav>
      </div>
    );
  }

// =========================================================================
  // 2. ROLE-SPECIFIC REGISTRATION & DIRECT LOGIN
  // =========================================================================
  if (!currentUser) {
    const roleMeta = {
      farmer: { title: 'Farmer Registration', subtitle: 'Sell your fresh produce directly to buyers', cta: 'Register as Farmer →', hero: FARMER_HERO_IMG, icon: Sprout },
      wholesale: { title: 'Wholesale Business Registration', subtitle: 'Buy & sell in bulk across Nellore', cta: 'Register Wholesale Business →', hero: WHOLESALE_HERO_IMG, icon: Warehouse },
      retail: { title: 'Retail Store Registration', subtitle: 'Grow your shop with Rythu Basket', cta: 'Register Retail Store →', hero: RETAIL_HERO_IMG, icon: Store },
      delivery: { title: 'Delivery Partner Registration', subtitle: 'Deliver Freshness, Earn More', cta: 'Register Delivery Partner →', hero: DELIVERY_HERO_IMG, icon: Truck },
      customer: { title: 'Customer Registration', subtitle: 'Fresh farm produce delivered to your home', cta: 'Create Customer Account →', hero: FARMER_HERO_IMG, icon: ShoppingCart },
      admin: { title: 'Authorized Admin / Sub-Admin', subtitle: 'Restricted to Approved Rythu Basket Administrators', cta: 'Register Authorized Admin →', hero: FARMER_HERO_IMG, icon: ShieldCheck },
    }[selectedRole];

    const RoleHeaderIcon = roleMeta.icon;

    const renderBankAndUpiBlock = () => (
      <div className="space-y-2 pt-1 bg-emerald-50/40 p-3 rounded-2xl border border-emerald-100">
        <div className="flex items-center space-x-1.5 text-xs font-extrabold text-[#15803D]">
          <Landmark className="h-4 w-4" />
          <span>Bank Account Details (Mandatory for Payouts) *</span>
        </div>
        <input
          type="text"
          required
          value={regBankAccount}
          onChange={(e) => setRegBankAccount(e.target.value)}
          placeholder="Bank Account Number *"
          className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 font-bold"
        />
        <input
          type="text"
          required
          value={regIfscCode}
          onChange={(e) => setRegIfscCode(e.target.value.toUpperCase())}
          placeholder="IFSC Code (e.g., SBIN0001234) *"
          className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 font-bold"
        />
        <input
          type="text"
          value={regUpiId}
          onChange={(e) => setRegUpiId(e.target.value)}
          placeholder="UPI ID (Optional, e.g., name@ybl)"
          className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 font-bold"
        />
      </div>
    );

    const handleCaptureRegistrationGps = () => {
      if (!navigator.geolocation) {
        notify('GPS not supported on this device.');
        return;
      }
      setIsLocatingGps(true);
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = Number(pos.coords.latitude.toFixed(5));
          const lng = Number(pos.coords.longitude.toFixed(5));
          setMapPinCoords({ lat, lng });
          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
            );
            const data = await res.json();
            if (data?.display_name) {
              const addrObj = data.address || {};
              const detectedVillage =
                addrObj.suburb || addrObj.village || addrObj.town || addrObj.city_district || addrObj.city || '';
              const detectedMandal = addrObj.county || addrObj.state_district || '';
              const detectedPin = addrObj.postcode || '';
              if (!regAddress.trim()) setRegAddress(data.display_name.split(',').slice(0, 3).join(', '));
              if (detectedVillage && !regVillage.trim()) setRegVillage(detectedVillage);
              if (detectedMandal && !regMandal.trim()) setRegMandal(detectedMandal);
              if (detectedPin && /^\d{6}$/.test(detectedPin)) setRegPinCode(detectedPin);
            }
          } catch {}
          setIsLocatingGps(false);
          notify('Current Location Saved! Delivery Partners will get this exact pickup pin.');
        },
        () => {
          setIsLocatingGps(false);
          notify('Could not detect GPS. Please allow Location permission or enter address manually.');
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    };

    const renderPinGpsWidget = (label, isOptionalForFarmer = false) => (
      <div className="bg-emerald-50/60 border border-emerald-300 rounded-2xl p-3 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="font-extrabold text-slate-900">
              {label} {isOptionalForFarmer ? '(Optional)' : '*'}
            </p>
            <p className="text-[10px] text-[#15803D] font-bold">
              Saved Pin: {mapPinCoords.lat}, {mapPinCoords.lng}
            </p>
          </div>
          <button
            type="button"
            disabled={isLocatingGps}
            onClick={handleCaptureRegistrationGps}
            className="bg-[#15803D] hover:bg-[#0F5132] disabled:opacity-60 text-white px-3 py-2 rounded-xl font-extrabold text-[11px] flex items-center space-x-1 shadow-sm flex-shrink-0"
          >
            <LocateFixed className="h-3.5 w-3.5" />
            <span>{isLocatingGps ? 'Detecting...' : 'Use Current Location'}</span>
          </button>
        </div>
        <p className="text-[9.5px] font-semibold text-slate-600 leading-snug">
          {isOptionalForFarmer
            ? 'పొలం వద్ద ఉంటే "Use Current Location" నొక్కండి, లేదా ఇంటి వద్ద నుండే పైన Village / Mandal / Address మాన్యువల్‌గా నమోదు చేయండి.'
            : 'షాప్ వద్ద ఒకసారి "Use Current Location" నొక్కితే చాలు — డెలివరీ పార్ట్‌నర్‌కు మీ షాప్ లొకేషన్ నేరుగా మ్యాప్‌లో కనిపిస్తుంది.'}
        </p>
      </div>
    );

return (
      <div style={fontStyle} className="min-h-screen bg-[#F4F8F4] max-w-md mx-auto text-slate-800 shadow-2xl pb-12">
        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#0F5132] text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-xl text-center">
            {toast}
          </div>
        )}

        {authScreen === 'login' ? (
          <div className="bg-white min-h-screen">
            <div className="p-4 flex items-center justify-between">
              <button onClick={() => setSelectedRole(null)} className="p-2 rounded-full bg-slate-100 text-slate-700">
                <ArrowLeft className="h-4 w-4" />
              </button>
              <span className="text-[11px] font-extrabold uppercase tracking-wider bg-emerald-50 text-[#15803D] px-3 py-1 rounded-full">
                {selectedRole} Login
              </span>
            </div>

            <div className="px-6 pt-3 text-center space-y-2">
              <div className="h-16 w-16 rounded-full bg-white p-0.5 border-2 border-[#15803D] shadow mx-auto overflow-hidden">
                <img src="/icon-512.png" alt="Rythu Basket" className="h-full w-full object-cover rounded-full" />
              </div>
              <h1 className="text-xl font-extrabold text-[#15803D]">Rythu Basket</h1>
              <h2 className="text-lg font-extrabold text-slate-900">
                {selectedRole === 'admin' ? 'Admin / Sub-Admin Portal' : 'Welcome Back!'}
              </h2>
              <p className="text-xs text-slate-500">
                Login once — stays logged in even if you close the app until you tap Logout.
              </p>
            </div>

            <form onSubmit={handleDirectLogin} className="p-6 space-y-3.5 text-xs">
              <div className="flex items-center border border-slate-200 rounded-2xl px-3.5 py-3.5 bg-slate-50">
                <User className="h-4 w-4 text-slate-400 mr-2.5 flex-shrink-0" />
                <input
                  type="text"
                  required
                  value={loginIdentifier}
                  onChange={(e) => {
                    setLoginIdentifier(e.target.value);
                    setAuthMsg('');
                  }}
                  placeholder="Registered Mobile Number or Email ID"
                  className="w-full bg-transparent font-bold text-sm focus:outline-none"
                />
              </div>

              {authMsg && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-2xl font-bold flex items-center justify-between">
                  <span>{authMsg}</span>
                  {!authMsg.startsWith('Access Denied') && (
                    <button
                      type="button"
                      onClick={() => {
                        setAuthScreen('register');
                        setAuthMsg('');
                      }}
                      className="bg-red-600 text-white px-2.5 py-1 rounded-lg text-[10px] font-extrabold ml-2 flex-shrink-0"
                    >
                      Register
                    </button>
                  )}
                </div>
              )}

<button
                type="submit"
                className="w-full bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow-md text-sm"
              >
                Login Now →
              </button>

              <button
                type="button"
                disabled={sendingEmail}
                onClick={handleGoogleSignIn}
                className="w-full bg-white hover:bg-slate-50 border-2 border-slate-200 text-slate-900 font-extrabold py-3.5 rounded-2xl shadow-sm text-sm flex items-center justify-center space-x-2 transition"
              >
                <span className="h-5 w-5 rounded-full bg-[#1A73E8] text-white font-black text-xs flex items-center justify-center">G</span>
                <span>{sendingEmail ? 'Signing in with Google...' : 'Continue with Google'}</span>
              </button>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setAuthScreen('register');
                    setRegOtpSent(false);
                    setAuthMsg('');
                  }}
                  className="w-full border-2 border-[#15803D]/30 bg-emerald-50/40 text-[#15803D] font-extrabold py-3.5 rounded-2xl"
                >
                  New {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}? Complete Profile Registration
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div>
            <div className="relative bg-gradient-to-b from-[#DCFCE7] to-[#F4F8F4] pt-3 pb-2">
              <div className="px-4 flex items-center justify-between">
                <button onClick={() => setAuthScreen('login')} className="p-2 rounded-full bg-white/90 shadow text-slate-700">
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <div className="flex items-center space-x-2">
                  <img src="/icon-512.png" alt="Logo" className="h-9 w-9 rounded-full border border-[#15803D]" />
                  <div>
                    <p className="text-sm font-extrabold text-[#15803D] leading-none">Rythu Basket™</p>
                    <p className="text-[10px] font-bold text-slate-600">Grow Together...</p>
                  </div>
                </div>
                <span className="w-8" />
              </div>

              <div className="mx-3 mt-2 bg-gradient-to-r from-[#0E5A2B] to-[#15803D] text-white rounded-2xl px-4 py-3 flex items-center space-x-3 shadow-md">
                <div className="h-10 w-10 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0">
                  <RoleHeaderIcon className="h-5 w-5 text-[#FDE047]" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold leading-tight">{roleMeta.title}</h2>
                  <p className="text-[11px] text-emerald-100">{roleMeta.subtitle}</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleCompleteRegistration} className="p-4 space-y-2.5 text-xs">
              {selectedRole === 'customer' && (
                <>
                  <label className="block border-2 border-dashed border-emerald-300 bg-white rounded-2xl p-3 text-center cursor-pointer">
                    {regProfilePhoto ? (
                      <img src={regProfilePhoto} alt="Profile" className="h-16 w-16 rounded-full object-cover mx-auto mb-1 border" />
                    ) : (
                      <Camera className="h-5 w-5 text-[#15803D] mx-auto mb-1" />
                    )}
                    <span className="font-bold text-slate-600">Profile Photo (Optional)</span>
                    <input type="file" accept="image/*" onChange={handleProfilePhotoPick} className="hidden" />
                  </label>
                  <input type="text" required value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="Full Name *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <input type="tel" maxLength={10} required value={regMobile} onChange={(e) => setRegMobile(e.target.value.replace(/\D/g, ''))} placeholder="Mobile Number (10 Digits) *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <input type="email" required value={regEmail} onChange={(e) => { setRegEmail(e.target.value); setRegOtpSent(false); }} placeholder="Email ID (Mandatory for 6-Digit OTP) *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <div className="grid grid-cols-2 gap-2">
                    <select value={regGender} onChange={(e) => setRegGender(e.target.value)} className="bg-white border rounded-xl px-3 py-2.5 font-bold">
                      <option value="Male">Gender: Male (Optional)</option>
                      <option value="Female">Gender: Female</option>
                      <option value="Other">Gender: Other</option>
                    </select>
                    <input type="date" value={regDob} onChange={(e) => setRegDob(e.target.value)} placeholder="Date of Birth" className="bg-white border rounded-xl px-3 py-2.5 font-bold" />
                  </div>
                  <input type="tel" maxLength={10} value={regAltMobile} onChange={(e) => setRegAltMobile(e.target.value.replace(/\D/g, ''))} placeholder="Alternate Mobile Number (Optional)" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />

                  <p className="font-extrabold text-[#15803D] pt-1">— Default Delivery Address *</p>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" required value={regHouseNo} onChange={(e) => setRegHouseNo(e.target.value)} placeholder="House / Flat Number *" className="bg-white border rounded-xl px-3 py-2.5 font-bold" />
                    <input type="text" required value={regStreetArea} onChange={(e) => setRegStreetArea(e.target.value)} placeholder="Street / Area *" className="bg-white border rounded-xl px-3 py-2.5 font-bold" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" required value={regVillage} onChange={(e) => setRegVillage(e.target.value)} placeholder="Village / City *" className="bg-white border rounded-xl px-3 py-2.5 font-bold" />
                    <input type="text" required value={regDistrict} onChange={(e) => setRegDistrict(e.target.value)} placeholder="District *" className="bg-white border rounded-xl px-3 py-2.5 font-bold" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" required value={regState} onChange={(e) => setRegState(e.target.value)} placeholder="State *" className="bg-white border rounded-xl px-3 py-2.5 font-bold" />
                    <input type="tel" maxLength={6} required value={regPinCode} onChange={(e) => setRegPinCode(e.target.value.replace(/\D/g, ''))} placeholder="PIN Code *" className="bg-white border rounded-xl px-3 py-2.5 font-bold" />
                  </div>
                  {renderPinGpsWidget('Location on Map')}
                  <select required value={regPrefLang} onChange={(e) => setRegPrefLang(e.target.value)} className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold">
                    <option value="Telugu">Preferred Language: తెలుగు (Telugu) *</option>
                    <option value="English">Preferred Language: English *</option>
                  </select>
                </>
              )}

              {selectedRole === 'farmer' && (
                <>
                  <input type="text" required value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="Full Name *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <input type="tel" maxLength={10} required value={regMobile} onChange={(e) => setRegMobile(e.target.value.replace(/\D/g, ''))} placeholder="Mobile Number *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <input type="email" required value={regEmail} onChange={(e) => { setRegEmail(e.target.value); setRegOtpSent(false); }} placeholder="Email ID (Mandatory for OTP) *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" required value={regVillage} onChange={(e) => setRegVillage(e.target.value)} placeholder="Village *" className="bg-white border rounded-xl px-3 py-2.5 font-bold" />
                    <input type="text" required value={regMandal} onChange={(e) => setRegMandal(e.target.value)} placeholder="Mandal *" className="bg-white border rounded-xl px-3 py-2.5 font-bold" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input type="text" required value={regDistrict} onChange={(e) => setRegDistrict(e.target.value)} placeholder="District *" className="bg-white border rounded-xl px-2.5 py-2.5 font-bold" />
                    <input type="text" required value={regState} onChange={(e) => setRegState(e.target.value)} placeholder="State *" className="bg-white border rounded-xl px-2.5 py-2.5 font-bold" />
                    <input type="tel" maxLength={6} required value={regPinCode} onChange={(e) => setRegPinCode(e.target.value.replace(/\D/g, ''))} placeholder="PIN Code *" className="bg-white border rounded-xl px-2.5 py-2.5 font-bold" />
                  </div>
                  <input type="text" value={regAddress} onChange={(e) => setRegAddress(e.target.value)} placeholder="Farm Landmark / Manual Address (Optional if using GPS)" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  {renderPinGpsWidget('Farm Location (GPS or Manual)', true)}
                  <input type="text" required value={regMajorCrops} onChange={(e) => setRegMajorCrops(e.target.value)} placeholder="Main Crops (e.g., Tomato, Paddy, Mango) *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  {renderBankAndUpiBlock()}
                </>
              )}

{selectedRole === 'wholesale' && (
                <>
                  <input type="text" required value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="Business Name *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <input type="text" required value={regOwnerName} onChange={(e) => setRegOwnerName(e.target.value)} placeholder="Owner Name *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <input type="tel" maxLength={10} required value={regMobile} onChange={(e) => setRegMobile(e.target.value.replace(/\D/g, ''))} placeholder="Mobile Number *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <input type="email" required value={regEmail} onChange={(e) => { setRegEmail(e.target.value); setRegOtpSent(false); }} placeholder="Email ID (Mandatory for OTP) *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <select required value={regStoreType} onChange={(e) => setRegStoreType(e.target.value)} className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-extrabold text-[#15803D]">
                    {WHOLESALE_TYPES.map((wt) => (
                      <option key={wt} value={wt}>Business Type: {wt} *</option>
                    ))}
                  </select>
                  <input type="text" required value={regAddress} onChange={(e) => setRegAddress(e.target.value)} placeholder="Shop / Warehouse Address *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" required value={regVillage} onChange={(e) => setRegVillage(e.target.value)} placeholder="Village / City *" className="bg-white border rounded-xl px-3 py-2.5 font-bold" />
                    <input type="text" required value={regMandal} onChange={(e) => setRegMandal(e.target.value)} placeholder="Mandal *" className="bg-white border rounded-xl px-3 py-2.5 font-bold" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input type="text" required value={regDistrict} onChange={(e) => setRegDistrict(e.target.value)} placeholder="District *" className="bg-white border rounded-xl px-2.5 py-2.5 font-bold" />
                    <input type="text" required value={regState} onChange={(e) => setRegState(e.target.value)} placeholder="State *" className="bg-white border rounded-xl px-2.5 py-2.5 font-bold" />
                    <input type="tel" maxLength={6} required value={regPinCode} onChange={(e) => setRegPinCode(e.target.value.replace(/\D/g, ''))} placeholder="PIN Code *" className="bg-white border rounded-xl px-2.5 py-2.5 font-bold" />
                  </div>
                  {renderPinGpsWidget('Shop / Warehouse Location')}
                  <input type="text" required value={regOperatingHours} onChange={(e) => setRegOperatingHours(e.target.value)} placeholder="Business Operating Hours (e.g., 5:00 AM - 9:00 PM) *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  {renderBankAndUpiBlock()}
                </>
              )}

              {selectedRole === 'retail' && (
                <>
                  <input type="text" required value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="Shop Name *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <input type="text" required value={regOwnerName} onChange={(e) => setRegOwnerName(e.target.value)} placeholder="Owner Name *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <input type="tel" maxLength={10} required value={regMobile} onChange={(e) => setRegMobile(e.target.value.replace(/\D/g, ''))} placeholder="Mobile Number *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <input type="email" required value={regEmail} onChange={(e) => { setRegEmail(e.target.value); setRegOtpSent(false); }} placeholder="Email ID (Mandatory for OTP) *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <select required value={regStoreType} onChange={(e) => setRegStoreType(e.target.value)} className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-extrabold text-[#15803D]">
                    {RETAIL_SHOP_TYPES.map((rt) => (
                      <option key={rt} value={rt}>Shop Type: {rt} *</option>
                    ))}
                  </select>
                  <input type="text" required value={regAddress} onChange={(e) => setRegAddress(e.target.value)} placeholder="Shop Address *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" required value={regVillage} onChange={(e) => setRegVillage(e.target.value)} placeholder="Village / City *" className="bg-white border rounded-xl px-3 py-2.5 font-bold" />
                    <input type="text" required value={regMandal} onChange={(e) => setRegMandal(e.target.value)} placeholder="Mandal *" className="bg-white border rounded-xl px-3 py-2.5 font-bold" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input type="text" required value={regDistrict} onChange={(e) => setRegDistrict(e.target.value)} placeholder="District *" className="bg-white border rounded-xl px-2.5 py-2.5 font-bold" />
                    <input type="text" required value={regState} onChange={(e) => setRegState(e.target.value)} placeholder="State *" className="bg-white border rounded-xl px-2.5 py-2.5 font-bold" />
                    <input type="tel" maxLength={6} required value={regPinCode} onChange={(e) => setRegPinCode(e.target.value.replace(/\D/g, ''))} placeholder="PIN Code *" className="bg-white border rounded-xl px-2.5 py-2.5 font-bold" />
                  </div>
                  {renderPinGpsWidget('Shop Location')}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500">Shop Opening Time *</label>
                      <input type="text" required value={regOpeningTime} onChange={(e) => setRegOpeningTime(e.target.value)} className="w-full bg-white border rounded-xl px-3 py-2 font-bold" />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500">Shop Closing Time *</label>
                      <input type="text" required value={regClosingTime} onChange={(e) => setRegClosingTime(e.target.value)} className="w-full bg-white border rounded-xl px-3 py-2 font-bold" />
                    </div>
                  </div>
                  {renderBankAndUpiBlock()}
                </>
              )}

              {selectedRole === 'delivery' && (
                <>
                  <label className="block border-2 border-dashed border-emerald-400 bg-white rounded-2xl p-3 text-center cursor-pointer">
                    {regProfilePhoto ? (
                      <img src={regProfilePhoto} alt="Rider" className="h-16 w-16 rounded-full object-cover mx-auto mb-1 border" />
                    ) : (
                      <Camera className="h-5 w-5 text-[#15803D] mx-auto mb-1" />
                    )}
                    <span className="font-extrabold text-[#15803D]">Upload Profile Photo (Mandatory) *</span>
                    <input type="file" accept="image/*" onChange={handleProfilePhotoPick} className="hidden" />
                  </label>
                  <input type="text" required value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="Full Name *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <input type="tel" maxLength={10} required value={regMobile} onChange={(e) => setRegMobile(e.target.value.replace(/\D/g, ''))} placeholder="Mobile Number *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <input type="email" required value={regEmail} onChange={(e) => { setRegEmail(e.target.value); setRegOtpSent(false); }} placeholder="Email ID (Mandatory for OTP) *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500">Date of Birth (Mandatory) *</label>
                      <input type="date" required value={regDob} onChange={(e) => setRegDob(e.target.value)} className="w-full bg-white border rounded-xl px-3 py-2 font-bold" />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500">Gender (Optional)</label>
                      <select value={regGender} onChange={(e) => setRegGender(e.target.value)} className="w-full bg-white border rounded-xl px-3 py-2.5 font-bold">
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                  <input type="text" required value={regAddress} onChange={(e) => setRegAddress(e.target.value)} placeholder="Complete Address *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" required value={regVillage} onChange={(e) => setRegVillage(e.target.value)} placeholder="Village / City *" className="bg-white border rounded-xl px-3 py-2.5 font-bold" />
                    <input type="text" required value={regDistrict} onChange={(e) => setRegDistrict(e.target.value)} placeholder="District *" className="bg-white border rounded-xl px-3 py-2.5 font-bold" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" required value={regState} onChange={(e) => setRegState(e.target.value)} placeholder="State *" className="bg-white border rounded-xl px-3 py-2.5 font-bold" />
                    <input type="tel" maxLength={6} required value={regPinCode} onChange={(e) => setRegPinCode(e.target.value.replace(/\D/g, ''))} placeholder="PIN Code *" className="bg-white border rounded-xl px-3 py-2.5 font-bold" />
                  </div>

                  <p className="font-extrabold text-[#15803D] pt-1">— Vehicle & Compliance Details</p>
                  <select required value={regVehicleType} onChange={(e) => setRegVehicleType(e.target.value)} className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-extrabold">
                    {DELIVERY_VEHICLE_TYPES.map((vt) => (
                      <option key={vt} value={vt}>Vehicle Type: {vt} *</option>
                    ))}
                  </select>
                  <input type="text" value={regDrivingLicence} onChange={(e) => setRegDrivingLicence(e.target.value.toUpperCase())} placeholder="Driving Licence Number (For motor vehicles)" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <input type="text" value={regVehicleNumber} onChange={(e) => setRegVehicleNumber(e.target.value.toUpperCase())} placeholder="Vehicle Registration Number (e.g., AP 26 BX 1234)" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <div className="grid grid-cols-2 gap-2">
                    <label className="border-2 border-dashed border-emerald-300 bg-white rounded-xl p-2.5 text-center cursor-pointer">
                      <span className="font-bold text-[10px] text-slate-600">{regRcDocName || 'Upload RC Document'}</span>
                      <input type="file" onChange={(e) => setRegRcDocName(e.target.files?.[0]?.name || '')} className="hidden" />
                    </label>
                    <label className="border-2 border-dashed border-emerald-300 bg-white rounded-xl p-2.5 text-center cursor-pointer">
                      <span className="font-bold text-[10px] text-slate-600">{regInsuranceDocName || 'Upload Vehicle Insurance'}</span>
                      <input type="file" onChange={(e) => setRegInsuranceDocName(e.target.files?.[0]?.name || '')} className="hidden" />
                    </label>
                  </div>
                  <input type="tel" maxLength={10} required value={regEmergencyContact} onChange={(e) => setRegEmergencyContact(e.target.value.replace(/\D/g, ''))} placeholder="Emergency Contact Mobile Number *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  {renderBankAndUpiBlock()}
                </>
              )}

{selectedRole === 'admin' && (
                <>
                  <input type="text" required value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="Authorized Admin / Sub-Admin Name *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <input type="tel" maxLength={10} required value={regMobile} onChange={(e) => setRegMobile(e.target.value.replace(/\D/g, ''))} placeholder="Authorized Mobile Number *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <input type="email" required value={regEmail} onChange={(e) => { setRegEmail(e.target.value); setRegOtpSent(false); }} placeholder="Authorized Email ID *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <input type="text" required value={regAddress} onChange={(e) => setRegAddress(e.target.value)} placeholder="Office Location *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                </>
              )}

              <div className="flex items-start space-x-2 text-[11px] font-bold text-slate-600 pt-1">
                <input
                  type="checkbox"
                  checked={regTermsAccepted}
                  onChange={(e) => setRegTermsAccepted(e.target.checked)}
                  className="accent-[#15803D] h-4 w-4 mt-0.5 flex-shrink-0"
                />
                <span>
                  I agree to the{' '}
                  <button
                    type="button"
                    onClick={() => setShowTermsModal(true)}
                    className="text-[#15803D] font-extrabold underline"
                  >
                    Terms & Conditions
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    onClick={() => setShowPrivacyModal(true)}
                    className="text-[#15803D] font-extrabold underline"
                  >
                    Privacy Policy
                  </button>
                </span>
              </div>

              {authMsg && <p className="text-red-600 font-bold bg-red-50 p-2.5 rounded-xl border border-red-200">{authMsg}</p>}

              {!regOtpSent ? (
                <button
                  type="button"
                  disabled={sendingEmail}
                  onClick={handleSendRegisterOtp}
                  className="w-full bg-[#15803D] disabled:opacity-60 text-white font-extrabold py-3.5 rounded-2xl shadow-md text-sm"
                >
                  {sendingEmail ? 'Sending 6-Digit Email OTP...' : `Verify Email & ${roleMeta.cta}`}
                </button>
              ) : googleVerifiedEmail && !regOtpSent && regEmail.trim().toLowerCase() === googleVerifiedEmail ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    const cleanMobile = regMobile.replace(/\D/g, '');
                    const cleanEmail = regEmail.trim().toLowerCase();
                    if (!regName.trim()) {
                      setAuthMsg('Please enter Name / Store Name.');
                      return;
                    }
                    if (!isValidIndianMobile(cleanMobile)) {
                      setAuthMsg('Enter a valid 10-digit Indian Mobile Number.');
                      return;
                    }
                    if (['farmer', 'wholesale', 'retail', 'delivery'].includes(selectedRole) && !regBankAccount.trim() && !regUpiId.trim()) {
                      setAuthMsg('Bank Account Details / UPI ID is mandatory for payouts.');
                      return;
                    }
                    if (!regTermsAccepted) {
                      setAuthMsg('Please accept Terms & Conditions and Privacy Policy.');
                      return;
                    }
                    const needsApproval = selectedRole === 'farmer' || selectedRole === 'wholesale' || selectedRole === 'retail';
                    const composedAddress =
                      selectedRole === 'customer'
                        ? `${regHouseNo}, ${regStreetArea}, ${regVillage}, ${regDistrict}, ${regState} - ${regPinCode}`.replace(/^,\s*/g, '')
                        : `${regAddress || regVillage}, ${regMandal ? regMandal + ', ' : ''}${regDistrict}, ${regState} - ${regPinCode}`;
                    const newUser = {
                      id: 'u_' + Date.now(),
                      authUid: googleAuthUid,
                      authProvider: 'google',
                      role: selectedRole,
                      profilePhoto: regProfilePhoto || '',
                      name: regName.trim(),
                      ownerName: regOwnerName.trim() || regName.trim(),
                      mobile: cleanMobile,
                      altMobile: regAltMobile.replace(/\D/g, ''),
                      email: cleanEmail,
                      gender: regGender,
                      dob: regDob,
                      houseNo: regHouseNo.trim(),
                      streetArea: regStreetArea.trim(),
                      address: composedAddress,
                      lat: mapPinCoords.lat,
                      lng: mapPinCoords.lng,
                      village: regVillage.trim(),
                      mandal: regMandal.trim(),
                      district: regDistrict.trim(),
                      state: regState.trim(),
                      pinCode: regPinCode.trim(),
                      preferredLanguage: regPrefLang,
                      storeType: regStoreType,
                      operatingHours: regOperatingHours,
                      openingTime: regOpeningTime,
                      closingTime: regClosingTime,
                      majorCrops: regMajorCrops.trim(),
                      vehicleType: regVehicleType,
                      drivingLicence: regDrivingLicence.trim().toUpperCase(),
                      vehicleNumber: regVehicleNumber.trim().toUpperCase(),
                      rcDocName: regRcDocName,
                      insuranceDocName: regInsuranceDocName,
                      emergencyContact: regEmergencyContact.replace(/\D/g, ''),
                      bankAccount: regBankAccount.trim(),
                      ifscCode: regIfscCode.trim().toUpperCase(),
                      upiId: regUpiId.trim(),
                      approved: !needsApproval,
                      wallet: 0,
                      ordersCompleted: 0,
                      referredBy: regReferralCode.trim() || null,
                    };
                    setUsers((prev) => [newUser, ...prev]);
                    setDoc(doc(db, 'users', newUser.id), newUser).catch(() => {});
                    setCurrentUser(newUser);
                    setShowWelcomeSmile(true);
                    setActiveTab('home');
                    window.history.pushState({ rythuNav: true }, '');
                    setTimeout(() => setShowWelcomeSmile(false), 3500);
                  }}
                  className="w-full bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow-md text-sm"
                >
                  Complete Google Registration • {roleMeta.cta}
                </button>
              ) : (
                <div className="space-y-2.5 bg-white p-3.5 rounded-2xl border-2 border-[#15803D]">
                  <div className="flex justify-between items-center text-[11px] font-bold text-slate-600">
                    <span>6-Digit OTP sent to {regEmail}</span>
                    <button type="button" onClick={handleSendRegisterOtp} className="text-[#15803D] font-extrabold underline">
                      Resend OTP
                    </button>
                  </div>
                  <input
                    type="tel"
                    maxLength={6}
                    required
                    value={regOtpInput}
                    onChange={(e) => setRegOtpInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-Digit Email OTP"
                    className="w-full bg-emerald-50/50 border border-emerald-400 rounded-xl py-3 text-center text-base font-extrabold tracking-[0.4em]"
                  />
                  <button
                    type="submit"
                    className="w-full bg-[#15803D] text-white font-extrabold py-3.5 rounded-xl shadow-md text-sm"
                  >
                    {roleMeta.cta}
                  </button>
                </div>
              )}

              <p className="text-center text-slate-600 font-bold pt-2">
                Already have an account?{' '}
                <button type="button" onClick={() => setAuthScreen('login')} className="text-[#15803D] font-extrabold underline">
                  Login
                </button>
              </p>
            </form>
          </div>
        )}
        {renderLegalModals()}
      </div>
    );
  }

  const WelcomeSmileModal = () =>
    showWelcomeSmile ? (
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-6 text-center max-w-xs w-full space-y-3 shadow-2xl">
          <div className="h-16 w-16 rounded-full bg-emerald-100 text-[#15803D] flex items-center justify-center mx-auto animate-bounce">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <h3 className="text-lg font-extrabold text-slate-900">Thanks for Register with Us!</h3>
          <p className="text-xs text-slate-500">Welcome to Rythu Basket Nellore, {currentUser.name}.</p>
        </div>
      </div>
    ) : null;

// =========================================================================
  // COMPREHENSIVE ROLE-SPECIFIC PROFILE & ADDITIONAL OPTIONS RENDERER
  // =========================================================================
  const renderSharedProfileTab = () => {
    const r = currentUser.role;

    const handleSaveEditedProfile = (e) => {
      e.preventDefault();
      setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? currentUser : u)));
      updateDoc(doc(db, 'users', currentUser.id), currentUser).catch(() => {});
      setIsEditingProfile(false);
      notify('Profile Details Saved Successfully!');
    };

    const sellerDeliveredOrders = orders.filter((o) => {
      if (o.status !== 'Delivered') return false;
      const stops = o.pickupStops || [];
      return (
        o.sellerId === currentUser.id ||
        stops.some((st) => st.acceptedByUserId === currentUser.id || st.sellerId === currentUser.id)
      );
    });

    const riderDeliveredOrders = orders.filter(
      (o) => o.status === 'Delivered' && (!o.driverMobile || o.driverMobile === currentUser.mobile)
    );

    const riderPickupHistoryOrders = orders.filter(
      (o) =>
        ['Partner Assigned', 'Out for Delivery', 'Delivered'].includes(o.status) &&
        (!o.driverMobile || o.driverMobile === currentUser.mobile)
    );

    const roleMenuOptions =
      r === 'customer'
        ? [
            { label: 'My Orders', action: () => setActiveTab('orders') },
            { label: `My Wishlist (${wishlistIds.length})`, action: () => setProfileSubView('Wishlist') },
            { label: 'Saved Addresses', action: () => setActiveTab('selectLocation') },
            { label: `My Wallet (₹${currentUser.wallet || 0})`, action: () => setProfileSubView('My Wallet') },
            { label: 'Payment Methods', action: () => setProfileSubView('Payment Methods') },
            { label: 'Refer & Earn (₹50 Bonus)', action: () => setProfileSubView('Refer & Earn') },
            { label: 'Help & Support', action: () => setProfileSubView('Help & Support') },
            { label: 'Ratings & Reviews', action: () => setProfileSubView('Ratings & Reviews') },
          ]
        : r === 'farmer'
        ? [
            { label: `Available Stock (${products.filter((p) => p.farmerId === currentUser.id).length})`, action: () => setProfileSubView('Available Stock') },
            { label: 'Wholesale Buyers', action: () => setProfileSubView('Wholesale Buyers') },
            { label: 'Retail Buyers', action: () => setProfileSubView('Retail Buyers') },
            { label: `Customer Orders (${sellerDeliveredOrders.length})`, action: () => setActiveTab('orders') },
            { label: 'Price Management', action: () => setActiveTab('marketRates') },
            { label: `Sales History (${sellerDeliveredOrders.length})`, action: () => setProfileSubView('Sales History') },
            { label: `Payment History (₹${currentUser.wallet || 0})`, action: () => setProfileSubView('Payment History') },
            { label: `Farmer Wallet (₹${currentUser.wallet || 0})`, action: () => setActiveTab('earnings') },
            { label: 'Transport Requests', action: () => setProfileSubView('Transport Requests') },
            { label: 'Ratings & Reviews', action: () => setProfileSubView('Ratings & Reviews') },
            { label: 'Support', action: () => setActiveTab('support') },
          ]
        : r === 'wholesale'
        ? [
            { label: 'My Business', action: () => setIsEditingProfile(true) },
            { label: 'Buy from Farmers', action: () => setActiveTab('browse') },
            { label: 'Buy from Wholesalers', action: () => setActiveTab('browse') },
            { label: 'Sell Products', action: () => setActiveTab('sellStock') },
            { label: `Bulk Orders (${sellerDeliveredOrders.length})`, action: () => setActiveTab('orders') },
            { label: 'Minimum Order Quantity', action: () => setProfileSubView('Minimum Order Quantity') },
            { label: 'Price Negotiation', action: () => setProfileSubView('Price Negotiation') },
            { label: `Inventory Management (${products.filter((p) => p.farmerId === currentUser.id).length})`, action: () => setProfileSubView('Inventory Management') },
            { label: 'Purchase History', action: () => setActiveTab('orders') },
            { label: `Sales History (${sellerDeliveredOrders.length})`, action: () => setProfileSubView('Sales History') },
            { label: 'GST Invoices', action: () => window.print() },
            { label: `Payments & Wallet (₹${currentUser.wallet || 0})`, action: () => setProfileSubView('Payment History') },
            { label: 'Support', action: () => setProfileSubView('Help & Support') },
          ]
        : r === 'retail'
        ? [
            { label: 'My Shop', action: () => setIsEditingProfile(true) },
            { label: 'Purchase from Farmers', action: () => setActiveTab('browse') },
            { label: 'Purchase from Wholesalers', action: () => setActiveTab('browse') },
            { label: 'My Products', action: () => setActiveTab('sellStock') },
            { label: 'Stock Alerts', action: () => setProfileSubView('Stock Alerts') },
            { label: 'Sales & Billing', action: () => window.print() },
            { label: `Customer Orders (${sellerDeliveredOrders.length})`, action: () => setActiveTab('orders') },
            { label: 'Purchase History', action: () => setActiveTab('orders') },
            { label: `Sales Reports (${sellerDeliveredOrders.length})`, action: () => setProfileSubView('Sales History') },
            { label: 'Profit & Loss', action: () => setProfileSubView('Profit & Loss') },
            { label: 'GST Invoices', action: () => window.print() },
            { label: `Payments & Wallet (₹${currentUser.wallet || 0})`, action: () => setProfileSubView('Payment History') },
            { label: 'Support', action: () => setProfileSubView('Help & Support') },
          ]
        : r === 'delivery'
        ? [
            { label: 'Available Orders', action: () => { setDelivFilter('available'); setActiveTab('home'); } },
            { label: 'My Deliveries', action: () => { setDelivFilter('available'); setActiveTab('home'); } },
            { label: `Pickup History (${riderPickupHistoryOrders.length})`, action: () => setProfileSubView('Pickup History') },
            { label: `Delivery History (${riderDeliveredOrders.length})`, action: () => setProfileSubView('Delivery History') },
            { label: `Earnings (₹${currentUser.wallet || 0})`, action: () => setProfileSubView('Earnings') },
            { label: `Incentives (Weekly Target ${currentUser.weeklyOrders || 0}/100)`, action: () => setProfileSubView('Incentives') },
            { label: `Wallet (₹${currentUser.wallet || 0})`, action: () => setProfileSubView('Wallet') },
            { label: 'Bank Withdrawals', action: () => setProfileSubView('Bank Withdrawals') },
            { label: 'Customer Ratings', action: () => setProfileSubView('Customer Ratings') },
            { label: 'Help & Support', action: () => setProfileSubView('Help & Support') },
          ]
        : [
            { label: 'Master Admin HQ', action: () => setActiveTab('home') },
            { label: 'Help & Support', action: () => setProfileSubView('Help & Support') },
          ];

return (
      <div className="p-4 space-y-3.5 text-xs">
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-3.5 min-w-0">
            <label className="relative cursor-pointer flex-shrink-0">
              {currentUser.profilePhoto ? (
                <img src={currentUser.profilePhoto} alt="Avatar" className="h-14 w-14 rounded-2xl object-cover border-2 border-[#15803D]" />
              ) : (
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[#15803D] to-[#22C55E] text-white font-extrabold text-xl flex items-center justify-center shadow">
                  {currentUser.name.charAt(0)}
                </div>
              )}
              <span className="absolute -bottom-1 -right-1 bg-slate-900 text-white p-1 rounded-full">
                <Camera className="h-3 w-3" />
              </span>
              <input type="file" accept="image/*" onChange={handleProfilePhotoPick} className="hidden" />
            </label>
            <div className="min-w-0">
              <span className="text-[10px] font-extrabold uppercase bg-emerald-50 text-[#15803D] px-2 py-0.5 rounded-md">
                {r} {r === 'admin' && !isCurrentUserMasterAdmin ? '(Sub-Admin)' : ''}
              </span>
              <h2 className="text-base font-extrabold text-slate-900 mt-0.5 truncate">{currentUser.name}</h2>
              <p className="text-slate-500 font-semibold truncate">{currentUser.email}</p>
              <p className="text-slate-500 font-semibold">+91 {currentUser.mobile}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsEditingProfile(!isEditingProfile)}
            className="bg-emerald-50 text-[#15803D] px-3 py-2 rounded-xl font-extrabold flex items-center space-x-1 flex-shrink-0"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>{isEditingProfile ? 'Close' : 'Edit'}</span>
          </button>
        </div>

        {r === 'delivery' && (
          <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between">
            <div>
              <p className="font-extrabold text-slate-900">Online / Offline Status</p>
              <p className="text-[10px] text-slate-500">{isRiderOnline ? 'Online — Receiving Nellore delivery routes' : 'Offline — Paused'}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsRiderOnline(!isRiderOnline);
                notify(!isRiderOnline ? 'You are now ONLINE!' : 'You are now OFFLINE');
              }}
              className={`px-4 py-2 rounded-full font-extrabold text-xs ${isRiderOnline ? 'bg-[#15803D] text-white' : 'bg-slate-200 text-slate-600'}`}
            >
              {isRiderOnline ? '● ONLINE' : '○ OFFLINE'}
            </button>
          </div>
        )}

        {isEditingProfile ? (
          <form onSubmit={handleSaveEditedProfile} className="bg-white rounded-3xl p-4 shadow-sm border border-emerald-200 space-y-2.5">
            <h3 className="font-extrabold text-sm text-[#15803D]">Edit Complete Profile Details</h3>
            <input type="text" required value={currentUser.name} onChange={(e) => setCurrentUser({ ...currentUser, name: e.target.value })} placeholder="Name / Business / Shop Name *" className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
            {['wholesale', 'retail'].includes(r) && (
              <input type="text" required value={currentUser.ownerName || ''} onChange={(e) => setCurrentUser({ ...currentUser, ownerName: e.target.value })} placeholder="Owner Name *" className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
            )}
            <div className="grid grid-cols-2 gap-2">
              <input type="tel" maxLength={10} required value={currentUser.mobile} onChange={(e) => setCurrentUser({ ...currentUser, mobile: e.target.value.replace(/\D/g, '') })} placeholder="Mobile *" className="bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
              <input type="email" required value={currentUser.email} onChange={(e) => setCurrentUser({ ...currentUser, email: e.target.value })} placeholder="Email ID *" className="bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
            </div>
            {['customer', 'delivery'].includes(r) && (
              <div className="grid grid-cols-2 gap-2">
                <select value={currentUser.gender || 'Male'} onChange={(e) => setCurrentUser({ ...currentUser, gender: e.target.value })} className="bg-slate-50 border rounded-xl px-3 py-2 font-bold">
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                <input type="date" value={currentUser.dob || ''} onChange={(e) => setCurrentUser({ ...currentUser, dob: e.target.value })} className="bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
              </div>
            )}
            {r === 'customer' && (
              <div className="grid grid-cols-2 gap-2">
                <input type="text" value={currentUser.houseNo || ''} onChange={(e) => setCurrentUser({ ...currentUser, houseNo: e.target.value })} placeholder="House / Flat No *" className="bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
                <input type="text" value={currentUser.streetArea || ''} onChange={(e) => setCurrentUser({ ...currentUser, streetArea: e.target.value })} placeholder="Street / Area *" className="bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <input type="text" value={currentUser.village || ''} onChange={(e) => setCurrentUser({ ...currentUser, village: e.target.value })} placeholder="Village / City *" className="bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
              <input type="text" value={currentUser.mandal || ''} onChange={(e) => setCurrentUser({ ...currentUser, mandal: e.target.value })} placeholder="Mandal" className="bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input type="text" value={currentUser.district || ''} onChange={(e) => setCurrentUser({ ...currentUser, district: e.target.value })} placeholder="District *" className="bg-slate-50 border rounded-xl px-2.5 py-2 font-bold" />
              <input type="text" value={currentUser.state || ''} onChange={(e) => setCurrentUser({ ...currentUser, state: e.target.value })} placeholder="State *" className="bg-slate-50 border rounded-xl px-2.5 py-2 font-bold" />
              <input type="tel" maxLength={6} value={currentUser.pinCode || ''} onChange={(e) => setCurrentUser({ ...currentUser, pinCode: e.target.value })} placeholder="PIN *" className="bg-slate-50 border rounded-xl px-2.5 py-2 font-bold" />
            </div>
            {['farmer', 'wholesale', 'retail'].includes(r) && (
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-2.5 flex items-center justify-between">
                <div>
                  <p className="font-extrabold text-slate-900 text-[11px]">Saved Pickup GPS Pin</p>
                  <p className="text-[9.5px] font-bold text-[#15803D]">
                    {currentUser.lat || mapPinCoords.lat}, {currentUser.lng || mapPinCoords.lng}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!navigator.geolocation) return;
                    navigator.geolocation.getCurrentPosition(
                      (pos) => {
                        const lat = Number(pos.coords.latitude.toFixed(5));
                        const lng = Number(pos.coords.longitude.toFixed(5));
                        setMapPinCoords({ lat, lng });
                        setCurrentUser((prev) => ({ ...prev, lat, lng }));
                        notify('Updated Pickup GPS Location!');
                      },
                      () => notify('Enable GPS in settings'),
                      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
                    );
                  }}
                  className="bg-[#15803D] text-white px-2.5 py-1.5 rounded-lg font-extrabold text-[10px] flex items-center space-x-1"
                >
                  <LocateFixed className="h-3 w-3" />
                  <span>Use Current Location</span>
                </button>
              </div>
            )}
            {r === 'farmer' && (
              <input type="text" value={currentUser.majorCrops || ''} onChange={(e) => setCurrentUser({ ...currentUser, majorCrops: e.target.value })} placeholder="Main Crops *" className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
            )}
            {['farmer', 'wholesale', 'retail', 'delivery'].includes(r) && (
              <div className="grid grid-cols-2 gap-2">
                <input type="text" value={currentUser.bankAccount || ''} onChange={(e) => setCurrentUser({ ...currentUser, bankAccount: e.target.value })} placeholder="Bank Account No *" className="bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
                <input type="text" value={currentUser.ifscCode || ''} onChange={(e) => setCurrentUser({ ...currentUser, ifscCode: e.target.value.toUpperCase() })} placeholder="IFSC Code *" className="bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
              </div>
            )}
            <button type="submit" className="w-full bg-[#15803D] text-white font-extrabold py-3 rounded-2xl shadow">
              Save Profile Changes
            </button>
          </form>
        ) : (
          <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 space-y-1.5 text-[11px]">
            <p className="font-extrabold text-[#15803D] text-xs">Registered Profile Summary</p>
            {currentUser.ownerName && r !== 'customer' && r !== 'farmer' && (
              <p><span className="text-slate-400">Owner:</span> <strong>{currentUser.ownerName}</strong></p>
            )}
            {currentUser.storeType && ['wholesale', 'retail'].includes(r) && (
              <p><span className="text-slate-400">Category:</span> <strong>{currentUser.storeType}</strong></p>
            )}
            {currentUser.majorCrops && r === 'farmer' && (
              <p><span className="text-slate-400">Main Crops:</span> <strong>{currentUser.majorCrops}</strong></p>
            )}
            {currentUser.vehicleType && r === 'delivery' && (
              <p><span className="text-slate-400">Vehicle:</span> <strong>{currentUser.vehicleType} ({currentUser.vehicleNumber || 'N/A'})</strong></p>
            )}
            {currentUser.emergencyContact && r === 'delivery' && (
              <p><span className="text-slate-400">Emergency Contact:</span> <strong>+91 {currentUser.emergencyContact}</strong></p>
            )}
            <p><span className="text-slate-400">Location:</span> <strong>{currentUser.address} (PIN: {currentUser.pinCode || '524001'})</strong></p>
            {(currentUser.bankAccount || currentUser.upiId) && (
              <p><span className="text-slate-400">Bank / UPI:</span> <strong>{currentUser.bankAccount} {currentUser.ifscCode ? `(${currentUser.ifscCode})` : ''} {currentUser.upiId}</strong></p>
            )}
          </div>
        )}

{profileSubView && (
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-[#0F5132]">{profileSubView}</h4>
              <button type="button" onClick={() => setProfileSubView(null)} className="text-rose-600 font-extrabold">✕</button>
            </div>
            {profileSubView === 'Wishlist' ? (
              <div className="space-y-1.5">
                {products.filter((p) => wishlistIds.includes(p.id)).map((p) => (
                  <div key={p.id} className="flex justify-between items-center bg-white p-2 rounded-xl border">
                    <span className="font-bold">{p.nameEn} ({p.nameTe})</span>
                    <button
                      type="button"
                      onClick={() => setCart((prev) => ({ ...prev, [p.id]: (prev[p.id] || 0) + 1 }))}
                      className="bg-[#15803D] text-white px-2.5 py-1 rounded-lg text-[10px] font-extrabold"
                    >
                      + Add ₹{p.retailPrice}
                    </button>
                  </div>
                ))}
              </div>
            ) : profileSubView === 'Sales History' || profileSubView === 'Customer Orders' ? (
              <div className="space-y-2">
                {sellerDeliveredOrders.length === 0 ? (
                  <p className="text-[11px] text-slate-600 font-bold">No completed sales orders yet.</p>
                ) : (
                  sellerDeliveredOrders.map((so) => {
                    const myStops = (so.pickupStops || []).filter(
                      (st) => st.acceptedByUserId === currentUser.id || st.sellerId === currentUser.id
                    );
                    const myGross = myStops.length > 0 ? myStops.reduce((s, x) => s + Number(x.stopSubtotal || 0), 0) : Number(so.total || 0);
                    return (
                      <div key={so.id} className="bg-white p-2.5 rounded-xl border text-[11px] flex justify-between items-center">
                        <div>
                          <p className="font-extrabold text-slate-900">#{so.id} • {so.buyerName}</p>
                          <p className="text-[10px] text-slate-500">{formatOrderDateLabel(so)} • {so.status}</p>
                        </div>
                        <span className="font-extrabold text-[#15803D]">₹{myGross}</span>
                      </div>
                    );
                  })
                )}
              </div>
            ) : profileSubView === 'Pickup History' || profileSubView === 'Delivery History' ? (
              <div className="space-y-2">
                {(profileSubView === 'Pickup History' ? riderPickupHistoryOrders : riderDeliveredOrders).length === 0 ? (
                  <p className="text-[11px] text-slate-600 font-bold">No {profileSubView.toLowerCase()} records yet.</p>
                ) : (
                  (profileSubView === 'Pickup History' ? riderPickupHistoryOrders : riderDeliveredOrders).map((ro) => (
                    <div key={ro.id} className="bg-white p-2.5 rounded-xl border text-[11px] flex justify-between items-center">
                      <div>
                        <p className="font-extrabold text-slate-900">#{ro.id} • {ro.buyerName}</p>
                        <p className="text-[10px] text-slate-500">{formatOrderDateLabel(ro)} • {ro.status}</p>
                      </div>
                      <span className="font-extrabold text-[#15803D]">+₹{ro.riderFee || 25}</span>
                    </div>
                  ))
                )}
              </div>
            ) : profileSubView === 'Payment History' || profileSubView === 'My Wallet' || profileSubView === 'Earnings' || profileSubView === 'Wallet' ? (
              <div className="space-y-2">
                <p className="font-extrabold text-slate-900">Current Balance: ₹{currentUser.wallet || 0}</p>
                {payoutRecords
                  .filter((pr) => pr.sellerId === currentUser.id)
                  .map((pr) => (
                    <div key={pr.id} className="bg-white p-2 rounded-xl border text-[10px] flex justify-between">
                      <span>{pr.dateStr} • {pr.bankOrUpi}</span>
                      <span className="font-extrabold text-[#15803D]">Paid ₹{Number(pr.amountPaidNow).toFixed(2)}</span>
                    </div>
                  ))}
              </div>
            ) : profileSubView === 'Refer & Earn' ? (
              <div className="space-y-1.5">
                <p className="font-bold">Your Referral Code: <span className="bg-white px-2 py-0.5 rounded border font-extrabold text-[#15803D]">RYTHU-{currentUser.mobile.slice(-4)}</span></p>
                <p className="text-slate-600">Earn ₹50 instant Rythu Wallet bonus when your friend places their first order.</p>
              </div>
            ) : (
              <div className="space-y-1 text-slate-700 font-semibold">
                <p>Account: {currentUser.name} ({r.toUpperCase()})</p>
                <p>Wallet Balance: ₹{currentUser.wallet || 0} • Completed Orders: {currentUser.ordersCompleted || 0}</p>
                <p>Helpline: <a href="tel:8328261103" className="text-[#15803D] font-extrabold underline">8328261103</a></p>
              </div>
            )}
          </div>
        )}

        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 divide-y divide-slate-100 overflow-hidden">
          {roleMenuOptions.map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={opt.action}
              className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-emerald-50/40 font-bold text-slate-800"
            >
              <span>{opt.label}</span>
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleStrictLogout}
          className="w-full bg-rose-50 hover:bg-rose-100 text-rose-700 font-extrabold py-3.5 rounded-2xl border border-rose-200 flex items-center justify-center space-x-2"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>

        {/* LEGAL & ACCOUNT DELETION SECTION */}
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-2.5 text-xs">
          <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Legal & Account Controls</p>
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowPrivacyModal(true)}
              className="flex-1 bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-[#15803D] font-extrabold py-2.5 px-3 rounded-xl border border-slate-200 text-[11px]"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setShowTermsModal(true)}
              className="flex-1 bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-[#15803D] font-extrabold py-2.5 px-3 rounded-xl border border-slate-200 text-[11px]"
            >
              Terms & Conditions
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setDeleteReason('No longer using the app');
              setDeleteCustomReason('');
              setDeleteOtpSent(false);
              setDeleteOtpInput('');
              setDeleteErrorMsg('');
              setShowDeleteAccountModal(true);
            }}
            className="w-full bg-white hover:bg-rose-50 text-rose-600 font-extrabold py-3 rounded-2xl border border-rose-300 flex items-center justify-center space-x-2"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete Account</span>
          </button>
        </div>

        {/* DELETE ACCOUNT MODAL (REASON + EMAIL OTP VERIFICATION) */}
        {showDeleteAccountModal && (
          <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-5 max-w-sm w-full space-y-3 shadow-2xl border border-rose-200 text-xs">
              <div className="flex items-center justify-between border-b pb-2">
                <div className="flex items-center space-x-2">
                  <Trash2 className="h-5 w-5 text-rose-600" />
                  <h3 className="text-base font-extrabold text-rose-700">Delete Rythu Basket Account</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDeleteAccountModal(false)}
                  className="h-7 w-7 rounded-full bg-slate-100 text-slate-600 font-extrabold flex items-center justify-center"
                >
                  ✕
                </button>
              </div>

              <p className="text-[11px] text-slate-600 font-semibold leading-relaxed">
                This action will permanently remove your account profile (<strong>{currentUser.name}</strong> • {currentUser.email}). Please tell us why you are leaving and verify your 6-digit Email OTP.
              </p>

              <div className="space-y-1.5">
                <label className="text-[10px] font-extrabold text-slate-500">Reason for Deleting Account *</label>
                <select
                  value={deleteReason}
                  onChange={(e) => setDeleteReason(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 font-bold text-slate-800"
                >
                  <option value="No longer using the app">No longer using the app</option>
                  <option value="Found another platform">Found another platform</option>
                  <option value="Privacy concerns">Privacy concerns</option>
                  <option value="Delivery / service issues">Delivery / service issues</option>
                  <option value="Other reason">Other reason</option>
                </select>
                {deleteReason === 'Other reason' && (
                  <input
                    type="text"
                    value={deleteCustomReason}
                    onChange={(e) => setDeleteCustomReason(e.target.value)}
                    placeholder="Please specify your reason *"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold"
                  />
                )}
              </div>

              {deleteErrorMsg && (
                <p className="text-rose-700 font-bold bg-rose-50 p-2.5 rounded-xl border border-rose-200 text-[11px]">
                  {deleteErrorMsg}
                </p>
              )}

              {!deleteOtpSent ? (
                <button
                  type="button"
                  disabled={sendingEmail}
                  onClick={async () => {
                    setDeleteErrorMsg('');
                    if (deleteReason === 'Other reason' && !deleteCustomReason.trim()) {
                      setDeleteErrorMsg('Please enter your reason for deleting the account.');
                      return;
                    }
                    const ok = await triggerEmailOtp(currentUser.email, currentUser.name);
                    if (ok) {
                      setDeleteOtpSent(true);
                    } else {
                      setDeleteErrorMsg('Could not send OTP to your email. Please try again.');
                    }
                  }}
                  className="w-full bg-rose-600 disabled:opacity-60 text-white font-extrabold py-3 rounded-2xl shadow text-xs"
                >
                  {sendingEmail ? 'Sending Email OTP...' : `Send 6-Digit OTP to ${currentUser.email}`}
                </button>
              ) : (
                <div className="space-y-2.5 bg-rose-50/60 p-3 rounded-2xl border border-rose-200">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                    <span>Enter 6-Digit OTP sent to {currentUser.email}</span>
                    <button
                      type="button"
                      onClick={() => triggerEmailOtp(currentUser.email, currentUser.name)}
                      className="text-rose-700 font-extrabold underline"
                    >
                      Resend
                    </button>
                  </div>
                  <input
                    type="tel"
                    maxLength={6}
                    value={deleteOtpInput}
                    onChange={(e) => setDeleteOtpInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="• • • • • •"
                    className="w-full bg-white border border-rose-400 rounded-xl py-2.5 text-center text-base font-extrabold tracking-[0.4em]"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!verifyEmailOtpCode(deleteOtpInput)) {
                        setDeleteErrorMsg('Invalid or expired 6-digit OTP.');
                        return;
                      }
                      const uidToDelete = currentUser.id;
                      const finalReason = deleteReason === 'Other reason' ? deleteCustomReason.trim() : deleteReason;
                      setShowDeleteAccountModal(false);
                      setUsers((prev) => prev.filter((u) => u.id !== uidToDelete));
                      await deleteDoc(doc(db, 'users', uidToDelete)).catch(() => {});
                      notify(`Account deleted (${finalReason}).`);
                      handleStrictLogout();
                    }}
                    className="w-full bg-rose-700 text-white font-extrabold py-3 rounded-xl shadow text-xs"
                  >
                    Confirm & Permanently Delete Account
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

// =========================================================================
  // 3. CUSTOMER PORTAL (QUICK COMMERCE + VOICE + MAPS + SCRATCH CARD + TRACK)
  // =========================================================================
  if (currentUser.role === 'customer') {
    const activeAddress =
      savedAddresses.find((a) => a.id === activeAddrId) ||
      liveGpsLocation || {
        id: 'current_pin',
        tag: mapPinTag,
        title: mapPinTitle,
        full: mapPinFullAddress,
        distance: 'Pinned',
        lat: mapPinCoords.lat,
        lng: mapPinCoords.lng,
      };

    const filteredProducts = products.filter((p) => {
      const catMatch =
        selectedCat === 'All' ||
        (selectedCatSource === 'dailyEssentials'
          ? ['Vegetables', 'Fruits', 'Dairy products', 'Atta, rice, Oils and dals'].includes(p.cat)
          : p.cat === selectedCat);
      const q = search.trim().toLowerCase();
      const searchMatch =
        !q ||
        p.nameEn.toLowerCase().includes(q) ||
        p.nameTe.includes(search.trim()) ||
        (EN_TO_TE[q] && p.nameTe.includes(EN_TO_TE[q])) ||
        Object.entries(EN_TO_TE).some(([en, te]) => q.includes(en) && p.nameTe.includes(te));
      return catMatch && searchMatch;
    });

    const cartEntries = Object.entries(cart).filter(([, qty]) => qty > 0);
    const totalCartCount = cartEntries.reduce((sum, [, q]) => sum + q, 0);
    const subtotal = cartEntries.reduce((sum, [pid, qty]) => {
      const prod = products.find((x) => x.id === pid);
      return sum + (prod ? prod.retailPrice * qty : 0);
    }, 0);
    const deliveryFee = subtotal >= 99 || subtotal === 0 ? 0 : 20;
    const appliedPromoDiscount = appliedCouponObj && subtotal >= (appliedCouponObj.minOrder || 0) ? appliedCouponObj.discount : 0;
    const walletUsable = useWalletBalance ? Math.min(currentUser.wallet || 0, Math.max(0, subtotal + deliveryFee - appliedPromoDiscount)) : 0;
    const finalPayable = Math.max(0, subtotal + deliveryFee - appliedPromoDiscount - walletUsable);

    const handlePlaceCustomerOrder = async (e) => {
      e.preventDefault();
      if (cartEntries.length === 0) return;

      if (payMode === 'card') {
        if (cardNo.replace(/\D/g, '').length < 12 || cardExp.trim().length < 4 || cardCvv.trim().length < 3) {
          setCardError('Please enter valid Card Number, Expiry & CVV.');
          return;
        }
        setCardError('');
      }

      const itemsList = cartEntries.map(([pid, qty]) => {
        const prod = products.find((x) => x.id === pid);
        return {
          productId: pid,
          name: prod.nameEn,
          nameTe: prod.nameTe,
          qty,
          unit: prod.unit || 'Kg',
          price: prod.retailPrice,
          sellerId: prod.farmerId || null,
          sellerName: prod.farmerName || 'Nellore Rythu Hub',
          postedByRole: prod.postedByRole || 'farmer',
          sellerLat: prod.sellerLat || 14.4450,
          sellerLng: prod.sellerLng || 79.9850,
          img: prod.img,
        };
      });

      const stops = buildPickupStopsFromItems(itemsList);
      const firstStop = stops[0] || {};
      const riderFee = calculateRiderDistanceFee(calculateAccurateDistanceKm(firstStop.sellerLat || 14.4450, firstStop.sellerLng || 79.9850, activeAddress.lat || mapPinCoords.lat, activeAddress.lng || mapPinCoords.lng));

      const newOrder = {
        id: 'RB' + Math.floor(10000 + Math.random() * 90000),
        buyerId: currentUser.id,
        buyerFcmToken: currentUser.fcmToken || null,
        buyerRole: 'customer',
        buyerName: currentUser.name,
        buyerMobile: currentUser.mobile,
        buyerEmail: currentUser.email,
        buyerAddress: activeAddress.full,
        buyerLat: activeAddress.lat || mapPinCoords.lat,
        buyerLng: activeAddress.lng || mapPinCoords.lng,
        sellerId: firstStop.sellerId || null,
        sellerName: firstStop.sellerName || 'Nellore Rythu Hub',
        sellerLat: firstStop.sellerLat || 14.4450,
        sellerLng: firstStop.sellerLng || 79.9850,
        pickupStops: stops,
        declinedBy: [],
        items: itemsList,
        subtotal,
        deliveryFee,
        couponDiscount: appliedPromoDiscount,
        walletUsed: walletUsable,
        riderFee,
        total: finalPayable,
        status: 'Order Placed',
        payMode,
        driverName: 'Suresh Kumar (Nellore Fleet)',
        driverMobile: '9848011223',
        driverLat: firstStop.sellerLat || 14.4450,
        driverLng: firstStop.sellerLng || 79.9850,
        date: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
        createdAt: Date.now(),
      };

      setOrders((prev) => [newOrder, ...prev]);
      await setDoc(doc(db, 'orders', newOrder.id), newOrder).catch(() => {});

      const newWalletBal = Math.max(0, (currentUser.wallet || 0) - walletUsable);
      setCurrentUser({ ...currentUser, wallet: newWalletBal });
      updateDoc(doc(db, 'users', currentUser.id), { wallet: newWalletBal }).catch(() => {});

      await sendAutomaticInvoiceEmail(newOrder);

      setCart({});
      setAppliedCouponObj(null);
      setPromoInput('');
      setLastPlacedOrder(newOrder);
      setActiveTab('orderSuccess');

      if (offersEnabled) {
        const rewardAmt = Math.floor(Math.random() * (scratchMax - scratchMin + 1)) + scratchMin;
        setScratchCard({ amount: rewardAmt, scratched: false, orderId: newOrder.id });
      }
      notify(`Order #${newOrder.id} Placed! Sent to Sellers & Delivery.`);
    };

    const handleCustomerCancelOrder = async (ord) => {
      if (!ord) return;
      const canCancel = ['Order Placed', 'Order Partially Accepted', 'Order Fully Accepted'].includes(ord.status);
      if (!canCancel) {
        notify('Order cannot be cancelled once Partner Assigned or Out for Delivery.');
        return;
      }

      const refundToRestore = Number(ord.walletUsed || 0) + (ord.payMode !== 'cod' ? Number(ord.total || 0) : 0);
      const updatedUser = { ...currentUser, wallet: Number(currentUser.wallet || 0) + refundToRestore };
      setCurrentUser(updatedUser);
      setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
      updateDoc(doc(db, 'users', updatedUser.id), { wallet: updatedUser.wallet }).catch(() => {});

      setOrders((prev) => prev.map((o) => (o.id === ord.id ? { ...o, status: 'Cancelled' } : o)));
      await updateDoc(doc(db, 'orders', ord.id), { status: 'Cancelled' }).catch(() => {});
      if (trackingOrder?.id === ord.id) {
        setTrackingOrder({ ...ord, status: 'Cancelled' });
      }
      notify(
        refundToRestore > 0
          ? `Order #${ord.id} Cancelled! ₹${refundToRestore} refunded to your Wallet.`
          : `Order #${ord.id} Cancelled!`
      );
    };

    const myOrders = orders.filter((o) => o.buyerId === currentUser.id);
    const activeOrder = trackingOrder || myOrders[0] || lastPlacedOrder;

    const getOrderStepIndex = (st) => {
      if (st === 'Order Placed') return 0;
      if (st === 'Order Partially Accepted' || st === 'Order Fully Accepted') return 1;
      if (st === 'Partner Assigned') return 2;
      if (st === 'Out for Delivery') return 3;
      if (st === 'Delivered') return 4;
      return 0;
    };

    return (
      <div style={fontStyle} className="min-h-screen bg-[#F7F9F8] max-w-md mx-auto text-slate-800 shadow-2xl pb-24">
        <WelcomeSmileModal />
        {renderLegalModals()}

        {/* ORDER CONCERN / ISSUE RESOLVER MODAL WITH LIVE AI VISION VERIFICATION */}
        {concernModal && (
          <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-3">
            <div className="bg-white rounded-3xl p-4 max-w-md w-full max-h-[88vh] overflow-y-auto space-y-3 shadow-2xl border border-emerald-200 text-xs">
              <div className="flex items-center justify-between border-b pb-2">
                <div>
                  <h3 className="text-sm font-extrabold text-[#0F5132]">Order Concern & AI Photo Check</h3>
                  <p className="text-[10px] text-slate-500 font-bold">
                    Order #{concernModal.orderId} • {concernModal.itemName} ({concernModal.itemQty} {concernModal.itemUnit || 'Kg'})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setConcernModal(null);
                    setConcernPhotoPreview('');
                    setConcernAiReply('');
                    setConcernAiStep('ai_response');
                    setConcernPhotoIsMismatch(false);
                  }}
                  className="h-7 w-7 rounded-full bg-slate-100 text-slate-600 font-extrabold flex items-center justify-center"
                >
                  ✕
                </button>
              </div>

              {concernAiStep === 'ai_response' ? (
                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] font-extrabold text-slate-500">Select Issue Type</label>
                    <select
                      value={concernIssueType}
                      onChange={(e) => setConcernIssueType(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 font-extrabold text-slate-800 mt-1"
                    >
                      <option value="Damaged Item">Damaged Item</option>
                      <option value="Expired / Spoiled Produce">Expired / Spoiled Produce</option>
                      <option value="Wrong Item Delivered">Wrong Item Delivered</option>
                      <option value="Missing / Less Quantity">Missing / Less Quantity</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-extrabold text-slate-500">
                      Upload Real Photo of "{concernModal.itemName}" (Mandatory for AI Verification) *
                    </label>
                    <label className="mt-1 block border-2 border-dashed border-emerald-400 bg-emerald-50/40 rounded-2xl p-3 text-center cursor-pointer">
                      {concernPhotoPreview ? (
                        <img src={concernPhotoPreview} alt="Concern" className="h-28 w-28 object-cover rounded-xl mx-auto border" />
                      ) : (
                        <div className="py-2 space-y-1">
                          <Camera className="h-6 w-6 text-[#15803D] mx-auto" />
                          <p className="font-extrabold text-[#15803D]">Tap to Take / Upload Photo of {concernModal.itemName}</p>
                          <p className="text-[10px] text-slate-500">AI checks whether photo matches "{concernModal.itemName}"</p>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            const dataUrl = await compressImageFileToDataUrl(file);
                            setConcernPhotoPreview(dataUrl);
                            setConcernAiLoading(true);
                            setConcernAiReply('');
                            setConcernPhotoIsMismatch(false);
                            const verdict = await analyzeProduceImageVisually(dataUrl, concernModal.itemName, concernIssueType);
                            setConcernAiVerifiedStatus(verdict.statusBadge);
                            setConcernAiReply(verdict.reply);
                            setConcernPhotoIsMismatch(!verdict.isMatch);
                          } catch {
                            setConcernPhotoIsMismatch(true);
                            setConcernAiReply('ఫోటో చదవడంలో సమస్య వచ్చింది. దయచేసి మళ్లీ ప్రయత్నించండి.');
                          } finally {
                            setConcernAiLoading(false);
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {concernAiLoading && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 text-center font-extrabold text-[#15803D]">
                      🤖 AI Vision checking if photo matches "{concernModal.itemName}"...
                    </div>
                  )}

                  {concernAiReply && !concernAiLoading && (
                    <div
                      className={`rounded-2xl p-3 space-y-2 border ${
                        concernPhotoIsMismatch
                          ? 'bg-rose-50 border-rose-300 text-rose-900'
                          : 'bg-emerald-50/80 border-emerald-200 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase text-[#15803D]">
                          {concernAiVerifiedStatus}
                        </span>
                      </div>
                      <p className="font-bold leading-relaxed text-[11px]">{concernAiReply}</p>

                      {concernPhotoIsMismatch ? (
                        <button
                          type="button"
                          onClick={() => {
                            setConcernPhotoPreview('');
                            setConcernAiReply('');
                            setConcernPhotoIsMismatch(false);
                          }}
                          className="w-full bg-rose-600 text-white font-extrabold py-2.5 rounded-xl text-xs"
                        >
                          Retake / Upload Real "{concernModal.itemName}" Photo
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConcernAiStep('escalate_care')}
                          className="w-full bg-[#15803D] text-white font-extrabold py-2.5 rounded-xl text-xs"
                        >
                          Still Need Help? Send to Customer Care & Admin →
                        </button>
                      )}
                    </div>
                  )}

                  {!concernPhotoPreview && !concernAiReply && (
                    <button
                      type="button"
                      onClick={() =>
                        notify(`Please upload a real photo of "${concernModal.itemName}" first so AI can verify it.`)
                      }
                      className="w-full bg-[#15803D] text-white font-extrabold py-3 rounded-2xl shadow text-xs"
                    >
                      Verify "{concernModal.itemName}" Photo with AI
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 space-y-1">
                    <p className="font-extrabold text-amber-900">Escalate to Rythu Basket Customer Care & Admin</p>
                    <p className="text-[11px] text-slate-600">
                      Select your preferred language for Customer Care call & verification.
                    </p>
                  </div>

                  <div>
                    <label className="text-[10px] font-extrabold text-slate-500">Customer Care Call Language</label>
                    <select
                      value={concernCallLang}
                      onChange={(e) => setConcernCallLang(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 font-extrabold text-slate-800 mt-1"
                    >
                      <option value="Telugu">తెలుగు (Telugu)</option>
                      <option value="English">English</option>
                      <option value="Hindi">हिन्दी (Hindi)</option>
                    </select>
                  </div>

                  <div className="flex space-x-2">
                    <button
                      type="button"
                      onClick={() => setConcernAiStep('ai_response')}
                      className="px-3.5 py-3 rounded-2xl border border-slate-300 font-extrabold text-slate-700"
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const newConcern = {
                          id: 'con_' + Date.now(),
                          orderId: concernModal.orderId,
                          buyerId: currentUser.id,
                          buyerName: currentUser.name,
                          buyerMobile: currentUser.mobile,
                          itemName: concernModal.itemName,
                          itemQty: concernModal.itemQty,
                          itemUnit: concernModal.itemUnit || 'Kg',
                          itemPrice: concernModal.itemPrice,
                          issueType: concernIssueType,
                          callLanguage: concernCallLang,
                          aiSummary: concernAiReply || `${concernIssueType} reported for ${concernModal.itemName}`,
                          photoData: concernPhotoPreview || '',
                          status: 'Pending Admin Verification',
                          createdAt: Date.now(),
                          dateStr: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
                        };
                        setOrderConcerns((prev) => [newConcern, ...prev]);
                        await setDoc(doc(db, 'orderConcerns', newConcern.id), newConcern).catch(() => {});
                        setConcernModal(null);
                        setConcernPhotoPreview('');
                        setConcernAiReply('');
                        setConcernAiStep('ai_response');
                        notify(`Concern sent to Admin & Customer Care (${concernCallLang})!`);
                      }}
                      className="flex-1 bg-[#0F5132] text-white font-extrabold py-3 rounded-2xl shadow"
                    >
                      Submit to Admin & Care
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TOP HEADER */}
        {activeTab !== 'mapPin' && (
          <div className="bg-gradient-to-b from-[#0E5A2B] via-[#15803D] to-[#16A34A] text-white px-4 pt-3.5 pb-4 rounded-b-3xl shadow-md">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsEditingPinText(false);
                  setActiveTab('selectLocation');
                }}
                className="flex items-center space-x-2 text-left min-w-0 flex-1"
              >
                <div className="h-9 w-9 rounded-full bg-white/15 flex items-center justify-center flex-shrink-0">
                  <MapPin className="h-4 w-4 text-[#FDE047]" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center space-x-1">
                    <span className="text-xs font-extrabold truncate">{activeAddress.title}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-emerald-200 flex-shrink-0" />
                  </div>
                  <p className="text-[10px] text-emerald-100 truncate">{activeAddress.full}</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className="h-9 w-9 rounded-full bg-[#FDE047] text-slate-900 font-extrabold text-sm flex items-center justify-center shadow flex-shrink-0"
              >
                {currentUser.name.charAt(0)}
              </button>
            </div>

            {activeTab === 'home' && (
              <div className="mt-3 flex items-center bg-white rounded-2xl px-3.5 py-2.5 shadow-inner text-slate-800 space-x-2">
                <Search className="h-4 w-4 text-slate-400 flex-shrink-0" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder='Search "tomato", "టమాటా", or speak...'
                  className="w-full bg-transparent text-xs font-bold focus:outline-none"
                />
                {search && (
                  <button type="button" onClick={() => setSearch('')} className="text-xs text-slate-400 font-bold">
                    ✕
                  </button>
                )}
                {renderVoiceMicButton((spoken) => handleVoiceCommandForRole(spoken, setSearch), 'h-8 w-8')}
              </div>
            )}
          </div>
        )}

        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#0F5132] text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-xl text-center">
            {toast}
          </div>
        )}

        {/* TAB: HOME */}
        {activeTab === 'home' && (
          <div className="p-4 space-y-4">
            {renderRoleGifBanner()}

            <div className="bg-gradient-to-r from-[#0F5132] via-[#15803D] to-[#22C55E] text-white rounded-3xl p-4 shadow-md flex items-center justify-between">
              <div className="space-y-1">
                <span className="bg-[#FDE047] text-slate-900 text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase">
                  NELLORE FARM DIRECT
                </span>
                <h2 className="text-base font-extrabold leading-snug pt-0.5">
                  Fresh Produce in Minutes
                </h2>
                <p className="text-[11px] text-emerald-100">
                  Free delivery above ₹99 • Wallet: ₹{currentUser.wallet || 0}
                </p>
              </div>
              <img
                src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=200&q=80"
                alt="Fresh Basket"
                className="h-16 w-16 rounded-2xl object-cover border-2 border-white/40 shadow"
              />
            </div>

            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold text-slate-900">Shop by Category</h3>
              <button
                type="button"
                onClick={() => {
                  setSelectedCat('All');
                  setSelectedCatSource(null);
                  setActiveTab('categories');
                }}
                className="text-[11px] font-extrabold text-[#15803D]"
              >
                See All ({categoriesList.length}) →
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2 text-center">
              {categoriesList.slice(0, 8).map((c) => {
                const active = selectedCat === c.labelEn && selectedCatSource !== 'dailyEssentials';
                return (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => {
                      setSelectedCat(c.labelEn);
                      setSelectedCatSource('category');
                      setActiveTab('categories');
                    }}
                    className={`rounded-2xl p-2 border transition ${active ? 'border-[#15803D] bg-emerald-50/70' : 'border-slate-100 bg-white'}`}
                  >
                    <img src={c.img} alt={c.labelEn} className="h-11 w-11 rounded-xl object-cover mx-auto mb-1" />
                    <p className="text-[10px] font-extrabold leading-tight line-clamp-2">{lang === 'te' ? c.labelTe : c.labelEn}</p>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-1">
              <h3 className="text-sm font-extrabold text-slate-900">
                {selectedCat === 'All' ? 'Fresh Near You' : selectedCat} ({filteredProducts.length})
              </h3>
              {selectedCat !== 'All' && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCat('All');
                    setSelectedCatSource(null);
                  }}
                  className="text-xs font-bold text-[#15803D]"
                >
                  Show All
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              {filteredProducts.map((p) => {
                const qtyInCart = cart[p.id] || 0;
                const isWishlisted = wishlistIds.includes(p.id);
                return (
                  <div key={p.id} className="bg-white rounded-3xl p-3 shadow-sm border border-slate-100 flex flex-col justify-between relative">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setWishlistIds((prev) =>
                          prev.includes(p.id) ? prev.filter((id) => id !== p.id) : [...prev, p.id]
                        );
                        notify(!isWishlisted ? `Saved ${p.nameEn} to Wishlist` : `Removed ${p.nameEn} from Wishlist`);
                      }}
                      className="absolute top-4 right-4 z-10 h-7 w-7 rounded-full bg-white/90 shadow flex items-center justify-center"
                    >
                      <Heart className={`h-3.5 w-3.5 ${isWishlisted ? 'text-rose-600 fill-rose-600' : 'text-slate-400'}`} />
                    </button>
                    <div
                      onClick={() => {
                        setDetailProduct(p);
                        setDetailQty(1);
                        setActiveTab('productDetail');
                      }}
                      className="cursor-pointer"
                    >
                      <img src={p.img} alt={p.nameEn} className="h-28 w-full object-cover rounded-2xl mb-2" />
                      <p className="text-xs font-extrabold text-slate-900 truncate">{p.nameEn}</p>
                      <p className="text-[11px] font-bold text-[#15803D] truncate">{p.nameTe}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{p.packLabel || `1 ${p.unit}`} • {p.quality}</p>
                    </div>

                    <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-50">
                      <div>
                        <span className="text-sm font-extrabold text-slate-900">₹{p.retailPrice}</span>
                        <span className="text-[10px] text-slate-400 line-through ml-1">₹{p.mrp}</span>
                      </div>

                      {qtyInCart === 0 ? (
                        <button
                          type="button"
                          onClick={() => {
                            setCart({ ...cart, [p.id]: 1 });
                            notify(`Added ${p.nameEn}`);
                          }}
                          className="bg-emerald-50 hover:bg-[#15803D] text-[#15803D] hover:text-white border border-[#15803D] font-extrabold text-xs px-3.5 py-1.5 rounded-xl transition"
                        >
                          ADD
                        </button>
                      ) : (
                        <div className="flex items-center bg-[#15803D] text-white rounded-xl px-1.5 py-1 space-x-2 text-xs font-extrabold">
                          <button type="button" onClick={() => setCart({ ...cart, [p.id]: qtyInCart - 1 })}>−</button>
                          <span>{qtyInCart}</span>
                          <button type="button" onClick={() => setCart({ ...cart, [p.id]: qtyInCart + 1 })}>+</button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB: CATEGORIES (ALL CATEGORIES + DAILY ESSENTIALS) */}
        {activeTab === 'categories' && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">All Categories ({categoriesList.length})</h2>
              {selectedCat !== 'All' && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCat('All');
                    setSelectedCatSource(null);
                  }}
                  className="text-xs font-extrabold text-[#15803D] bg-emerald-50 px-3 py-1 rounded-full"
                >
                  All Items
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              {categoriesList.map((c) => {
                const isSel = selectedCat === c.labelEn && selectedCatSource !== 'dailyEssentials';
                return (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => {
                      setSelectedCat(c.labelEn);
                      setSelectedCatSource('category');
                    }}
                    className={`rounded-2xl p-2.5 border transition ${isSel ? 'border-2 border-[#15803D] bg-emerald-50 shadow-sm' : 'border-slate-100 bg-white'}`}
                  >
                    <img src={c.img} alt={c.labelEn} className="h-14 w-14 rounded-xl object-cover mx-auto mb-1.5" />
                    <p className="text-[11px] font-extrabold text-slate-900 leading-tight">{lang === 'te' ? c.labelTe : c.labelEn}</p>
                    <p className="text-[9px] text-slate-400 mt-0.5">{lang === 'te' ? c.labelEn : c.labelTe}</p>
                  </button>
                );
              })}
            </div>

            <div className="bg-amber-50/70 border border-amber-200 rounded-3xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold text-amber-900">Daily Essentials</h3>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCat('Daily Essentials');
                    setSelectedCatSource('dailyEssentials');
                  }}
                  className="text-[10px] font-extrabold text-[#15803D] underline"
                >
                  Filter Essentials
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center">
                {categoriesList.filter((c) => c.isDailyEssential).map((de) => (
                  <button
                    type="button"
                    key={de.id}
                    onClick={() => {
                      setSelectedCat(de.labelEn);
                      setSelectedCatSource('category');
                    }}
                    className="bg-white rounded-2xl p-2 border border-amber-100"
                  >
                    <img src={de.img} alt={de.labelEn} className="h-10 w-10 rounded-xl object-cover mx-auto mb-1" />
                    <p className="text-[9px] font-extrabold text-slate-800 line-clamp-2">{lang === 'te' ? de.labelTe : de.labelEn}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <h3 className="text-xs font-extrabold text-slate-700">
                {selectedCat === 'All' ? 'All Available Items' : selectedCat} ({filteredProducts.length})
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {filteredProducts.map((p) => {
                  const qtyInCart = cart[p.id] || 0;
                  return (
                    <div key={p.id} className="bg-white rounded-3xl p-3 shadow-sm border border-slate-100 flex flex-col justify-between">
                      <div
                        onClick={() => {
                          setDetailProduct(p);
                          setDetailQty(1);
                          setActiveTab('productDetail');
                        }}
                        className="cursor-pointer"
                      >
                        <img src={p.img} alt={p.nameEn} className="h-24 w-full object-cover rounded-2xl mb-2" />
                        <p className="text-xs font-extrabold text-slate-900 truncate">{p.nameEn}</p>
                        <p className="text-[10px] font-bold text-[#15803D] truncate">{p.nameTe}</p>
                      </div>
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-50">
                        <span className="text-sm font-extrabold text-slate-900">₹{p.retailPrice}</span>
                        {qtyInCart === 0 ? (
                          <button
                            type="button"
                            onClick={() => {
                              setCart({ ...cart, [p.id]: 1 });
                              notify(`Added ${p.nameEn}`);
                            }}
                            className="bg-emerald-50 text-[#15803D] border border-[#15803D] font-extrabold text-xs px-3 py-1 rounded-xl"
                          >
                            ADD
                          </button>
                        ) : (
                          <div className="flex items-center bg-[#15803D] text-white rounded-xl px-1.5 py-1 space-x-2 text-xs font-extrabold">
                            <button type="button" onClick={() => setCart({ ...cart, [p.id]: qtyInCart - 1 })}>−</button>
                            <span>{qtyInCart}</span>
                            <button type="button" onClick={() => setCart({ ...cart, [p.id]: qtyInCart + 1 })}>+</button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB: SELECT LOCATION */}
        {activeTab === 'selectLocation' && (
          <div className="p-4 space-y-3.5 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">Select Location</h2>
              <button type="button" onClick={() => setActiveTab('home')} className="text-[#15803D] font-extrabold">← Back</button>
            </div>

            <div className="flex items-center bg-white border border-slate-200 rounded-2xl px-3.5 py-2.5 shadow-sm">
              <Search className="h-4 w-4 text-slate-400 mr-2" />
              <input
                type="text"
                value={locSearch}
                onChange={(e) => setLocSearch(e.target.value)}
                placeholder="Search area, street, or pincode in Nellore..."
                className="w-full bg-transparent font-bold focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleUseCurrentLocationMap}
              className="w-full bg-white border border-emerald-200 rounded-2xl p-3.5 flex items-center justify-between shadow-sm hover:bg-emerald-50/40"
            >
              <div className="flex items-center space-x-3 text-left">
                <div className="h-9 w-9 rounded-full bg-emerald-100 text-[#15803D] flex items-center justify-center">
                  <LocateFixed className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-extrabold text-[#15803D]">Use Current Location</p>
                  <p className="text-[11px] text-slate-500">Pin exact location on map & adjust if needed</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[#15803D]" />
            </button>

            <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider pt-1">Saved Addresses</p>
            <div className="space-y-2.5">
              {savedAddresses
                .filter((a) => !locSearch.trim() || a.title.toLowerCase().includes(locSearch.toLowerCase()) || a.full.toLowerCase().includes(locSearch.toLowerCase()))
                .map((addr) => {
                  const isSel = addr.id === activeAddrId;
                  return (
                    <div
                      key={addr.id}
                      onClick={() => {
                        setActiveAddrId(addr.id);
                        setMapPinCoords({ lat: addr.lat, lng: addr.lng });
                        setMapPinTitle(addr.title);
                        setMapPinFullAddress(addr.full);
                        setActiveTab('home');
                        notify(`Selected Location - ${addr.title}`);
                      }}
                      className={`bg-white rounded-2xl p-3.5 border cursor-pointer flex items-start justify-between ${isSel ? 'border-2 border-[#15803D] bg-emerald-50/30' : 'border-slate-100'}`}
                    >
                      <div className="flex items-start space-x-2.5">
                        <MapPin className="h-4 w-4 text-[#15803D] mt-0.5 flex-shrink-0" />
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="text-[10px] font-extrabold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">{addr.tag}</span>
                            <span className="font-extrabold text-slate-900">{addr.title}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1">{addr.full}</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-slate-400">{addr.distance}</span>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* TAB: MAP PIN LOCATION PICKER */}
        {activeTab === 'mapPin' && (
          <div className="min-h-screen bg-white flex flex-col justify-between text-xs">
            <div className="p-3.5 flex items-center space-x-2.5 border-b bg-white">
              <button type="button" onClick={() => setActiveTab('selectLocation')} className="p-2 rounded-full bg-slate-100">
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div className="flex-1 bg-slate-100 rounded-xl px-3 py-2 font-bold text-slate-700 truncate">
                {isLocatingGps ? 'Detecting exact GPS location...' : mapPinTitle}
              </div>
            </div>

            <div className="relative flex-1 bg-[#E5EFE8] min-h-[340px] flex flex-col items-center justify-center p-4 overflow-hidden">
              <div className="bg-white/95 backdrop-blur rounded-3xl p-4 shadow-xl border border-emerald-200 max-w-xs w-full text-center space-y-2.5">
                <div className="inline-flex items-center space-x-1.5 bg-[#0F5132] text-white text-[10px] font-extrabold px-3 py-1 rounded-full">
                  <MapPin className="h-3 w-3 text-[#FDE047]" />
                  <span>Order will be delivered here</span>
                </div>
                <p className="text-[11px] font-extrabold text-[#15803D]">
                  Pin: {mapPinCoords.lat}, {mapPinCoords.lng}
                </p>

                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  <div />
                  <button type="button" onClick={() => handleAdjustPin(0.0012, 0)} className="bg-emerald-50 border border-emerald-200 rounded-lg py-1 font-extrabold text-[#15803D]">▲ North</button>
                  <div />
                  <button type="button" onClick={() => handleAdjustPin(0, -0.0012)} className="bg-emerald-50 border border-emerald-200 rounded-lg py-1 font-extrabold text-[#15803D]">◀ West</button>
                  <button type="button" onClick={handleUseCurrentLocationMap} className="bg-[#15803D] text-white rounded-lg py-1 font-extrabold text-[10px]">GPS</button>
                  <button type="button" onClick={() => handleAdjustPin(0, 0.0012)} className="bg-emerald-50 border border-emerald-200 rounded-lg py-1 font-extrabold text-[#15803D]">East ▶</button>
                  <div />
                  <button type="button" onClick={() => handleAdjustPin(-0.0012, 0)} className="bg-emerald-50 border border-emerald-200 rounded-lg py-1 font-extrabold text-[#15803D]">▼ South</button>
                  <div />
                </div>
              </div>
            </div>

            <div className="p-4 bg-white border-t rounded-t-3xl shadow-2xl space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <span className="text-[10px] font-extrabold bg-emerald-100 text-[#15803D] px-2 py-0.5 rounded">{mapPinTag}</span>
                  {isEditingPinText ? (
                    <div className="space-y-1.5 mt-1.5">
                      <input
                        type="text"
                        value={mapPinTitle}
                        onChange={(e) => setMapPinTitle(e.target.value)}
                        className="w-full border rounded-xl px-2.5 py-1.5 font-extrabold text-xs"
                      />
                      <input
                        type="text"
                        value={mapPinFullAddress}
                        onChange={(e) => setMapPinFullAddress(e.target.value)}
                        className="w-full border rounded-xl px-2.5 py-1.5 font-bold text-[11px]"
                      />
                    </div>
                  ) : (
                    <>
                      <h3 className="text-sm font-extrabold text-slate-900 mt-1">{mapPinTitle}</h3>
                      <p className="text-[11px] text-slate-500">{mapPinFullAddress}</p>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditingPinText(!isEditingPinText)}
                  className="text-[#15803D] font-extrabold text-xs underline flex-shrink-0"
                >
                  {isEditingPinText ? 'Done' : 'Change'}
                </button>
              </div>

              <button
                type="button"
                onClick={handleConfirmSetLocation}
                className="w-full bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow-md text-sm"
              >
                Confirm & Set Location
              </button>
            </div>
          </div>
        )}

        {/* TAB: PRODUCT DETAIL */}
        {activeTab === 'productDetail' && detailProduct && (
          <div className="p-4 space-y-3.5 text-xs">
            <button type="button" onClick={() => setActiveTab('home')} className="flex items-center space-x-1 text-[#15803D] font-extrabold">
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Shop</span>
            </button>
            <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-3">
              <img src={detailProduct.img} alt={detailProduct.nameEn} className="w-full h-52 object-cover rounded-2xl" />
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">{detailProduct.nameEn}</h2>
                  <p className="text-sm font-bold text-[#15803D]">{detailProduct.nameTe}</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-extrabold text-slate-900">₹{detailProduct.retailPrice}</p>
                  <p className="text-[11px] text-slate-400 line-through">MRP ₹{detailProduct.mrp}</p>
                </div>
              </div>
              <p className="text-slate-600 leading-relaxed">{detailProduct.desc}</p>
              <div className="bg-emerald-50/70 rounded-2xl p-3 text-[11px] space-y-1">
                <p><strong>Seller:</strong> {detailProduct.farmerName}</p>
                <p><strong>Quality Grade:</strong> {detailProduct.quality} • <strong>Availability:</strong> {detailProduct.availableFrom}</p>
              </div>
              <div className="flex items-center space-x-3 pt-1">
                <div className="flex items-center border border-slate-200 rounded-2xl px-3 py-2 space-x-4 font-extrabold text-sm">
                  <button type="button" onClick={() => setDetailQty(Math.max(1, detailQty - 1))}>−</button>
                  <span>{detailQty}</span>
                  <button type="button" onClick={() => setDetailQty(detailQty + 1)}>+</button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCart({ ...cart, [detailProduct.id]: (cart[detailProduct.id] || 0) + detailQty });
                    notify(`Added ${detailQty} × ${detailProduct.nameEn} to Cart`);
                    setActiveTab('cart');
                  }}
                  className="flex-1 bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow-md text-sm"
                >
                  Add to Cart • ₹{detailProduct.retailPrice * detailQty}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB: CART */}
        {activeTab === 'cart' && (
          <div className="p-4 space-y-3.5 text-xs">
            <h2 className="text-base font-extrabold text-slate-900">Your Basket ({totalCartCount} items)</h2>
            {cartEntries.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 text-center space-y-3 shadow-sm">
                <ShoppingCart className="h-12 w-12 text-slate-300 mx-auto" />
                <p className="font-extrabold text-slate-700">Your basket is empty</p>
                <button type="button" onClick={() => setActiveTab('home')} className="bg-[#15803D] text-white font-extrabold px-5 py-2.5 rounded-2xl">
                  Browse Fresh Produce
                </button>
              </div>
            ) : (
              <>
                <div className="bg-white rounded-3xl p-3.5 shadow-sm border border-slate-100 space-y-3">
                  {cartEntries.map(([pid, qty]) => {
                    const prod = products.find((x) => x.id === pid);
                    if (!prod) return null;
                    return (
                      <div key={pid} className="flex items-center justify-between border-b border-slate-50 pb-2.5 last:border-none last:pb-0">
                        <div className="flex items-center space-x-2.5">
                          <img src={prod.img} alt={prod.nameEn} className="h-12 w-12 rounded-xl object-cover" />
                          <div>
                            <p className="font-extrabold text-slate-900">{prod.nameEn}</p>
                            <p className="text-[11px] text-[#15803D] font-bold">₹{prod.retailPrice} × {qty} = ₹{prod.retailPrice * qty}</p>
                          </div>
                        </div>
                        <div className="flex items-center bg-[#15803D] text-white rounded-xl px-2 py-1 space-x-2.5 font-extrabold">
                          <button type="button" onClick={() => setCart({ ...cart, [pid]: qty - 1 })}>−</button>
                          <span>{qty}</span>
                          <button type="button" onClick={() => setCart({ ...cart, [pid]: qty + 1 })}>+</button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-white rounded-3xl p-3.5 shadow-sm border border-slate-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-1.5 font-extrabold text-slate-800">
                      <Tag className="h-4 w-4 text-[#15803D]" />
                      <span>Offers & Coupons</span>
                    </div>
                    {appliedCouponObj && (
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedCouponObj(null);
                          setPromoInput('');
                        }}
                        className="text-rose-600 font-extrabold text-[11px]"
                      >
                        Remove ({appliedCouponObj.code})
                      </button>
                    )}
                  </div>

                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                      placeholder="Enter Coupon Code (e.g. RYTHU30)"
                      className="flex-1 bg-slate-50 border rounded-xl px-3 py-2 font-bold uppercase"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const found = couponsList.find((c) => c.active !== false && c.code.toUpperCase() === promoInput.trim().toUpperCase());
                        if (!found) {
                          notify('Invalid coupon code.');
                          return;
                        }
                        if (subtotal < (found.minOrder || 0)) {
                          notify(`Minimum order ₹${found.minOrder} required for ${found.code}`);
                          return;
                        }
                        setAppliedCouponObj(found);
                        notify(`Applied ${found.code} (-₹${found.discount})!`);
                      }}
                      className="bg-slate-900 text-white font-extrabold px-4 py-2 rounded-xl"
                    >
                      Apply
                    </button>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    {couponsList.filter((c) => c.active !== false).map((cp) => {
                      const isApplied = appliedCouponObj?.id === cp.id;
                      const eligible = subtotal >= (cp.minOrder || 0);
                      return (
                        <div key={cp.id} className={`flex items-center justify-between p-2.5 rounded-2xl border ${isApplied ? 'bg-emerald-50 border-[#15803D]' : 'bg-slate-50/70 border-slate-200'}`}>
                          <div>
                            <div className="flex items-center space-x-1.5">
                              <span className="bg-[#15803D] text-white text-[9px] font-extrabold px-2 py-0.5 rounded">{cp.code}</span>
                              <span className="font-extrabold text-slate-900 text-[11px]">Save ₹{cp.discount}</span>
                            </div>
                            <p className="text-[10px] text-slate-500 mt-0.5">{cp.title} • Min ₹{cp.minOrder}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              if (!eligible) {
                                notify(`Add ₹${(cp.minOrder || 0) - subtotal} more to unlock ${cp.code}`);
                                return;
                              }
                              setAppliedCouponObj(cp);
                              setPromoInput(cp.code);
                              notify(`Applied ${cp.code} (-₹${cp.discount})!`);
                            }}
                            className={`px-3 py-1.5 rounded-xl font-extrabold text-[10px] ${isApplied ? 'bg-[#15803D] text-white' : eligible ? 'bg-white border border-[#15803D] text-[#15803D]' : 'bg-slate-200 text-slate-500'}`}
                          >
                            {isApplied ? 'Applied ✓' : 'Apply'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-2">
                  <div className="flex justify-between text-slate-600"><span>Item Total</span><span>₹{subtotal}</span></div>
                  <div className="flex justify-between text-slate-600"><span>Delivery Fee (Free ≥ ₹99)</span><span>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span></div>
                  {appliedPromoDiscount > 0 && (
                    <div className="flex justify-between text-[#15803D] font-bold"><span>Coupon ({appliedCouponObj?.code})</span><span>−₹{appliedPromoDiscount}</span></div>
                  )}
                  <div className="flex justify-between text-base font-extrabold text-slate-900 pt-2 border-t">
                    <span>To Pay</span>
                    <span>₹{Math.max(0, subtotal + deliveryFee - appliedPromoDiscount)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('checkout')}
                    className="w-full bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow-md text-sm mt-2"
                  >
                    Proceed to Checkout →
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB: CHECKOUT */}
        {activeTab === 'checkout' && (
          <form onSubmit={handlePlaceCustomerOrder} className="p-4 space-y-3.5 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">Checkout & Payment</h2>
              <button type="button" onClick={() => setActiveTab('cart')} className="text-[#15803D] font-extrabold">← Cart</button>
            </div>

            <div className="bg-white rounded-3xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-extrabold text-[#15803D] uppercase">Delivering To</p>
                <p className="font-extrabold text-slate-900">{activeAddress.title}</p>
                <p className="text-[11px] text-slate-500">{activeAddress.full}</p>
              </div>
              <button type="button" onClick={() => setActiveTab('selectLocation')} className="text-[#15803D] font-extrabold underline">
                Change
              </button>
            </div>

            {(currentUser.wallet || 0) > 0 && (
              <label className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex items-center justify-between cursor-pointer">
                <div className="flex items-center space-x-2.5">
                  <Wallet className="h-5 w-5 text-[#15803D]" />
                  <div>
                    <p className="font-extrabold text-[#0F5132]">Use Rythu Wallet Balance</p>
                    <p className="text-[11px] text-slate-600">Available: ₹{currentUser.wallet} • Deducting ₹{walletUsable}</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={useWalletBalance}
                  onChange={(e) => setUseWalletBalance(e.target.checked)}
                  className="h-4 w-4 accent-[#15803D]"
                />
              </label>
            )}

            <div className="bg-white rounded-3xl p-3.5 shadow-sm border border-slate-100 space-y-2">
              <p className="font-extrabold text-slate-800">Select Payment Method</p>
              {[
                { id: 'phonepe', label: 'PhonePe UPI' },
                { id: 'gpay', label: 'Google Pay (GPay)' },
                { id: 'paytm', label: 'Paytm UPI' },
                { id: 'cred', label: 'CRED UPI' },
                { id: 'card', label: 'Credit / Debit Card' },
                { id: 'cod', label: 'Cash on Delivery (COD)' },
              ].map((m) => (
                <div key={m.id}>
                  <label
                    onClick={() => setPayMode(m.id)}
                    className={`flex items-center justify-between p-2.5 rounded-2xl border cursor-pointer ${payMode === m.id ? 'border-2 border-[#15803D] bg-emerald-50/40' : 'border-slate-100'}`}
                  >
                    <div className="flex items-center space-x-2.5">
                      <PaymentBadge type={m.id} />
                      <span className="font-extrabold text-slate-800">{m.label}</span>
                    </div>
                    <input type="radio" checked={payMode === m.id} onChange={() => setPayMode(m.id)} className="accent-[#15803D]" />
                  </label>

                  {payMode === m.id && ['phonepe', 'gpay', 'paytm', 'cred'].includes(m.id) && (
                    <div className="mt-1.5 ml-2 mr-1 bg-emerald-50/70 border border-emerald-200 rounded-xl p-2.5 flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-700">Pay ₹{finalPayable} to <strong>{merchantUpiId}</strong></span>
                      <a
                        href={buildPaymentLaunchUrl(m.id, merchantUpiId, finalPayable)}
                        className="bg-[#15803D] text-white font-extrabold text-[10px] px-3 py-1.5 rounded-lg"
                      >
                        Open {m.label.split(' ')[0]}
                      </a>
                    </div>
                  )}
                </div>
              ))}

              {payMode === 'card' && (
                <div className="bg-slate-50 p-3 rounded-2xl border space-y-2 mt-2">
                  <input type="tel" maxLength={19} value={cardNo} onChange={(e) => setCardNo(e.target.value)} placeholder="Card Number (16 digits)" className="w-full bg-white border rounded-xl px-3 py-2 font-bold" />
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" maxLength={5} value={cardExp} onChange={(e) => setCardExp(e.target.value)} placeholder="MM/YY" className="bg-white border rounded-xl px-3 py-2 font-bold" />
                    <input type="tel" maxLength={4} value={cardCvv} onChange={(e) => setCardCvv(e.target.value)} placeholder="CVV" className="bg-white border rounded-xl px-3 py-2 font-bold" />
                  </div>
                  {cardError && <p className="text-rose-600 font-bold text-[11px]">{cardError}</p>}
                </div>
              )}
            </div>

            <button type="submit" className="w-full bg-[#15803D] text-white font-extrabold py-4 rounded-2xl shadow-lg text-sm">
              Place Order • Pay ₹{finalPayable}
            </button>
          </form>
        )}

        {/* TAB: ORDER SUCCESS + SCRATCH CARD */}
        {activeTab === 'orderSuccess' && lastPlacedOrder && (
          <div className="p-4 space-y-4 text-center text-xs">
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-emerald-100 space-y-2">
              <CheckCircle2 className="h-14 w-14 text-[#15803D] mx-auto" />
              <h2 className="text-lg font-extrabold text-slate-900">Order Placed Successfully!</h2>
              <p className="text-slate-500">Order ID: <strong>#{lastPlacedOrder.id}</strong> • Paid ₹{lastPlacedOrder.total}</p>
              <p className="text-[11px] text-[#15803D] font-bold">Invoice sent to {lastPlacedOrder.buyerEmail}</p>
            </div>

            {scratchCard && (
              <div className="bg-gradient-to-br from-amber-100 via-yellow-50 to-emerald-100 border-2 border-amber-300 rounded-3xl p-5 shadow-md space-y-3">
                <div className="flex items-center justify-center space-x-1.5 text-amber-900 font-extrabold">
                  <Sparkles className="h-5 w-5 text-amber-600" />
                  <span>Rythu Reward Scratch Card</span>
                </div>
                {!scratchCard.scratched ? (
                  <button
                    type="button"
                    onClick={() => {
                      const won = scratchCard.amount;
                      setScratchCard({ ...scratchCard, scratched: true });
                      const updatedUser = { ...currentUser, wallet: (currentUser.wallet || 0) + won };
                      setCurrentUser(updatedUser);
                      updateDoc(doc(db, 'users', currentUser.id), { wallet: updatedUser.wallet }).catch(() => {});
                      notify(`Congrats! ₹${won} added to your Rythu Wallet!`);
                    }}
                    className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-900 font-extrabold py-4 rounded-2xl shadow"
                  >
                    ✨ Tap to Scratch & Reveal Cashback (₹{scratchMin}–₹{scratchMax})
                  </button>
                ) : (
                  <div className="bg-white/90 rounded-2xl p-4 space-y-1">
                    <p className="text-2xl font-extrabold text-[#15803D]">+₹{scratchCard.amount} Cashback!</p>
                    <p className="text-[11px] text-slate-600 font-bold">Added to your Rythu Wallet (New Balance: ₹{currentUser.wallet})</p>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setTrackingOrder(lastPlacedOrder);
                setActiveTab('trackOrder');
              }}
              className="w-full bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow-md text-sm"
            >
              Track Live Order Status →
            </button>
          </div>
        )}

        {/* TAB: TRACK LIVE ORDER */}
        {activeTab === 'trackOrder' && (
          <div className="p-4 space-y-3.5 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">Track Live Order</h2>
              <button type="button" onClick={() => setActiveTab('orders')} className="text-[#15803D] font-extrabold">
                All Orders ({myOrders.length})
              </button>
            </div>

            {!activeOrder ? (
              <div className="bg-white rounded-3xl p-6 text-center space-y-2 shadow-sm">
                <p className="font-bold text-slate-600">No active order yet.</p>
                <button type="button" onClick={() => setActiveTab('home')} className="bg-[#15803D] text-white font-extrabold px-4 py-2 rounded-xl">
                  Order Now
                </button>
              </div>
            ) : (
              <>
                <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-extrabold bg-emerald-50 text-[#15803D] px-2.5 py-0.5 rounded-full">
                        ORDER #{activeOrder.id}
                      </span>
                      <h3 className="text-sm font-extrabold text-slate-900 mt-1">{activeOrder.status}</h3>
                    </div>
                    <span className="text-sm font-extrabold text-[#15803D]">₹{activeOrder.total}</span>
                  </div>

                  {(() => {
                    const stepIdx = getOrderStepIndex(activeOrder.status);
                    const steps = ['Order Placed', 'Accepted by Seller', 'Partner Assigned', 'Out for Delivery', 'Delivered'];
                    return (
                      <div className="space-y-1.5 pt-1">
                        {steps.map((stLabel, i) => (
                          <div key={stLabel} className="flex items-center space-x-2">
                            <span className={`h-2.5 w-2.5 rounded-full ${i <= stepIdx ? 'bg-[#15803D]' : 'bg-slate-200'}`} />
                            <span className={`text-[11px] font-bold ${i <= stepIdx ? 'text-slate-900' : 'text-slate-400'}`}>{stLabel}</span>
                          </div>
                        ))}
                      </div>
                    );
                  })()}

                  {['Order Placed', 'Order Partially Accepted', 'Order Fully Accepted'].includes(activeOrder.status) && (
                    <button
                      type="button"
                      onClick={() => handleCustomerCancelOrder(activeOrder)}
                      className="w-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-extrabold py-2.5 rounded-xl text-xs"
                    >
                      Cancel Order (Instant Wallet Refund)
                    </button>
                  )}
                </div>

                {activeOrder.status === 'Out for Delivery' && (
                  <LiveScooterMap
                    lat={activeOrder.driverLat || 14.4380}
                    lng={activeOrder.driverLng || 79.9810}
                    title="Delivery Partner Live Location"
                    badgeText="🛵 Rider En Route to You"
                    orderObj={activeOrder}
                    trackingMode="buyer_delivery"
                  />
                )}

                <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400">DELIVERY PARTNER</p>
                    <p className="font-extrabold text-slate-900">{activeOrder.driverName || 'Suresh Kumar'}</p>
                    <p className="text-[11px] text-slate-500">+91 {activeOrder.driverMobile || '9848011223'}</p>
                  </div>
                  <a
                    href={`tel:${activeOrder.driverMobile || '9848011223'}`}
                    className="bg-[#15803D] text-white font-extrabold px-4 py-2.5 rounded-2xl flex items-center space-x-1.5 shadow"
                  >
                    <Phone className="h-4 w-4" />
                    <span>Call Rider</span>
                  </a>
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB: MY ORDERS + CONCERN & INVOICE */}
        {activeTab === 'orders' && (
          <div className="p-4 space-y-3 text-xs">
            <h2 className="text-base font-extrabold text-slate-900">My Orders ({myOrders.length})</h2>
            {myOrders.length === 0 ? (
              <div className="bg-white rounded-3xl p-6 text-center text-slate-500 font-bold">No orders placed yet.</div>
            ) : (
              myOrders.map((ord) => {
                const isDelivered = ord.status === 'Delivered';
                const deliveredTime = ord.deliveredAt || ord.createdAt || Date.now();
                const hoursSinceDelivery = (Date.now() - deliveredTime) / (1000 * 60 * 60);
                const canRaiseConcern = isDelivered && hoursSinceDelivery <= 5;
                const firstItem = (ord.items && ord.items[0]) || { name: 'Ordered Item', qty: 1, unit: 'Kg', price: ord.total };

                return (
                  <div key={ord.id} className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-2.5">
                    <div className="flex justify-between items-center">
                      <span className="font-extrabold text-slate-900">#{ord.id}</span>
                      <span className="bg-emerald-50 text-[#15803D] font-extrabold px-2.5 py-0.5 rounded-full text-[10px]">{ord.status}</span>
                    </div>
                    <p className="text-[11px] text-slate-500">{formatOrderDateLabel(ord)} • {ord.items?.map((i) => `${i.qty} ${i.unit || 'Kg'} ${i.name}`).join(', ')}</p>
                    <div className="flex items-center justify-between pt-2 border-t gap-2 flex-wrap">
                      <span className="font-extrabold text-sm text-slate-900">₹{ord.total}</span>
                      <div className="flex items-center space-x-2">
                        {['Order Placed', 'Order Partially Accepted', 'Order Fully Accepted'].includes(ord.status) && (
                          <button
                            type="button"
                            onClick={() => handleCustomerCancelOrder(ord)}
                            className="bg-rose-50 text-rose-700 border border-rose-200 font-extrabold px-2.5 py-1.5 rounded-xl text-[11px]"
                          >
                            Cancel Order
                          </button>
                        )}
                        {canRaiseConcern && (
                          <button
                            type="button"
                            onClick={() => {
                              setConcernModal({
                                orderId: ord.id,
                                itemName: firstItem.name,
                                itemQty: firstItem.qty,
                                itemUnit: firstItem.unit || 'Kg',
                                itemPrice: firstItem.price,
                              });
                              setConcernIssueType('Damaged Item');
                              setConcernPhotoPreview('');
                              setConcernAiReply('');
                              setConcernAiStep('ai_response');
                            }}
                            className="bg-amber-50 text-amber-800 border border-amber-300 font-extrabold px-2.5 py-1.5 rounded-xl text-[11px]"
                          >
                            Raise Concern (≤5h)
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setTrackingOrder(ord);
                            setActiveTab('trackOrder');
                          }}
                          className="text-[#15803D] font-extrabold underline text-[11px]"
                        >
                          Track
                        </button>
                        <button
                          type="button"
                          onClick={() => openOrderInvoiceReceipt(ord)}
                          className="bg-emerald-50 text-[#15803D] border border-emerald-200 font-extrabold px-2.5 py-1.5 rounded-xl text-[11px]"
                        >
                          Invoice
                        </button>
                      </div>
                    </div>

                    {orderConcerns
                      .filter((c) => c.orderId === ord.id)
                      .map((c) => (
                        <div key={c.id} className="bg-amber-50/80 border border-amber-200 rounded-2xl p-2.5 text-[11px] space-y-1">
                          <div className="flex justify-between font-extrabold">
                            <span className="text-amber-900">Concern: {c.issueType} ({c.itemName})</span>
                            <span className="text-[#15803D]">{c.status}</span>
                          </div>
                          {c.aiSummary && <p className="text-slate-700 font-semibold">{c.aiSummary}</p>}
                          {c.adminNote && <p className="text-[#0F5132] font-bold">Admin Resolution: {c.adminNote}</p>}
                        </div>
                      ))}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB: PROFILE */}
        {activeTab === 'profile' && renderSharedProfileTab()}

        {/* BOTTOM NAV */}
        {activeTab !== 'mapPin' && (
          <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-slate-200 px-3 py-2 flex justify-around items-center z-40 shadow-2xl text-[10px] font-bold">
            <button type="button" onClick={() => setActiveTab('home')} className={`flex flex-col items-center space-y-0.5 ${activeTab === 'home' ? 'text-[#15803D]' : 'text-slate-400'}`}>
              <Home className="h-5 w-5" />
              <span>Home</span>
            </button>
            <button type="button" onClick={() => setActiveTab('categories')} className={`flex flex-col items-center space-y-0.5 ${activeTab === 'categories' ? 'text-[#15803D]' : 'text-slate-400'}`}>
              <Grid className="h-5 w-5" />
              <span>Categories</span>
            </button>
            <button type="button" onClick={() => setActiveTab('cart')} className={`relative flex flex-col items-center space-y-0.5 ${activeTab === 'cart' ? 'text-[#15803D]' : 'text-slate-400'}`}>
              <ShoppingCart className="h-5 w-5" />
              {totalCartCount > 0 && (
                <span className=" -top-1 right-1 bg-[#15803D] text-white text-[9px] font-extrabold h-4 w-4 rounded-full flex items-center justify-center">
                  {totalCartCount}
                </span>
              )}
              <span>Cart</span>
            </button>
            <button type="button" onClick={() => setActiveTab('orders')} className={`flex flex-col items-center space-y-0.5 ${activeTab === 'orders' ? 'text-[#15803D]' : 'text-slate-400'}`}>
              <ClipboardList className="h-5 w-5" />
              <span>Orders</span>
            </button>
            <button type="button" onClick={() => setActiveTab('profile')} className={`flex flex-col items-center space-y-0.5 ${activeTab === 'profile' ? 'text-[#15803D]' : 'text-slate-400'}`}>
              <User className="h-5 w-5" />
              <span>Profile</span>
            </button>
          </nav>
        )}
      </div>
    );
  }

// =========================================================================
  // 4. FARMER, WHOLESALE & RETAIL PORTALS (MULTI-STOP ORDERS + 15-SEC RING)
  // =========================================================================
  if (['farmer', 'wholesale', 'retail'].includes(currentUser.role)) {
    const roleLabel =
      currentUser.role === 'farmer' ? 'Farmer' : currentUser.role === 'wholesale' ? 'Wholesale' : 'Retail';

    if (!currentUser.approved) {
      return (
        <div style={fontStyle} className="min-h-screen bg-[#F5F7F5] max-w-md mx-auto p-5 flex items-center justify-center text-center text-xs">
          <div className="bg-white rounded-3xl p-6 shadow-xl border border-amber-200 space-y-3">
            <ShieldCheck className="h-12 w-12 text-amber-500 mx-auto" />
            <h2 className="text-base font-extrabold text-slate-900">{roleLabel} Approval Pending</h2>
            <p className="text-slate-500">Your {roleLabel} profile is under verification by Rythu Basket Nellore Admin.</p>
            <button type="button" onClick={handleStrictLogout} className="bg-slate-900 text-white font-extrabold px-5 py-2.5 rounded-2xl">
              Back to Role Selection
            </button>
          </div>
        </div>
      );
    }

    const salesOrdersForMe = orders.filter((o) => {
      if (o.buyerId === currentUser.id) return false;
      const stops = o.pickupStops || buildPickupStopsFromItems(o.items || []);
      const hasMyStop = stops.some((st) => st.sellerRole === currentUser.role);
      const isDeclinedByMe = stops.some((st) => (o.declinedBy || []).includes(`${currentUser.id}_${st.stopId}`));
      return hasMyStop && !isDeclinedByMe;
    });

    const purchaseOrdersForMe = orders.filter((o) => o.buyerId === currentUser.id);
    const displayedB2bOrders =
      ['wholesale', 'retail'].includes(currentUser.role) && b2bOrdersSubTab === 'purchase'
        ? purchaseOrdersForMe
        : salesOrdersForMe;

    const handleAcceptOrderStop = async (ord, stopId) => {
      stopAlertRingtone();
      const currentStops = ord.pickupStops || buildPickupStopsFromItems(ord.items || []);
      const updatedStops = currentStops.map((st) =>
        st.stopId === stopId
          ? {
              ...st,
              stopStatus: 'Accepted',
              acceptedByUserId: currentUser.id,
              acceptedByUserName: currentUser.name,
              sellerLat: currentUser.lat || st.sellerLat || mapPinCoords.lat,
              sellerLng: currentUser.lng || st.sellerLng || mapPinCoords.lng,
            }
          : st
      );
      const nextStatus = computeOrderAcceptanceStatus(updatedStops, ord.status);

      setOrders((prev) =>
        prev.map((o) => (o.id === ord.id ? { ...o, pickupStops: updatedStops, status: nextStatus } : o))
      );
      await updateDoc(doc(db, 'orders', ord.id), { pickupStops: updatedStops, status: nextStatus }).catch(() => {});
      await notifyCustomerOrderStage(
        ord,
        nextStatus,
        `Order #${ord.id}: ${currentUser.name} (${roleLabel}) accepted your items (${nextStatus}).`
      );
      notify(`Accepted Order #${ord.id} (${nextStatus})`);
    };

    const handleDeclineOrderStop = async (ord, stopId) => {
      stopAlertRingtone();
      const declineKey = `${currentUser.id}_${stopId}`;
      const currentStops = ord.pickupStops || buildPickupStopsFromItems(ord.items || []);
      const updatedStops = currentStops.map((st) =>
        st.stopId === stopId && st.acceptedByUserId === currentUser.id
          ? { ...st, stopStatus: 'Pending', acceptedByUserId: null, acceptedByUserName: null }
          : st
      );
      const nextDeclined = [...new Set([...(ord.declinedBy || []), declineKey])];
      const nextStatus = computeOrderAcceptanceStatus(updatedStops, ord.status);

      setOrders((prev) =>
        prev.map((o) =>
          o.id === ord.id ? { ...o, pickupStops: updatedStops, declinedBy: nextDeclined, status: nextStatus } : o
        )
      );
      await updateDoc(doc(db, 'orders', ord.id), {
        pickupStops: updatedStops,
        declinedBy: nextDeclined,
        status: nextStatus,
      }).catch(() => {});
      notify(`Passed Order #${ord.id} to other ${roleLabel} sellers.`);
    };

    const b2bCartEntries = Object.entries(b2bCart).filter(([, qty]) => qty > 0);
    const b2bSubtotal = b2bCartEntries.reduce((sum, [pid, qty]) => {
      const prod = products.find((x) => x.id === pid);
      return sum + (prod ? (prod.wholesalePrice || prod.farmerDirectPrice || prod.retailPrice) * qty : 0);
    }, 0);

    const b2bPrimarySeller = (() => {
      const firstEntry = b2bCartEntries[0];
      if (!firstEntry) return { lat: 14.4450, lng: 79.9850, name: 'Rythu Hub, Nellore' };
      const p = products.find((x) => x.id === firstEntry[0]);
      return {
        lat: p?.sellerLat || 14.4450,
        lng: p?.sellerLng || 79.9850,
        name: p?.farmerName || 'Rythu Hub, Nellore',
      };
    })();

    const b2bDistanceKm = calculateAccurateDistanceKm(
      b2bPrimarySeller.lat,
      b2bPrimarySeller.lng,
      currentUser.lat || mapPinCoords.lat,
      currentUser.lng || mapPinCoords.lng
    );

    const b2bDeliveryCharge =
      b2bCartEntries.length === 0 ? 0 : b2bDeliveryMode === 'pickup' ? 0 : calculateRiderDistanceFee(b2bDistanceKm);

    const handlePlaceB2bOrder = async (e) => {
      e.preventDefault();
      if (b2bCartEntries.length === 0) return;
      const itemsList = b2bCartEntries.map(([pid, qty]) => {
        const prod = products.find((x) => x.id === pid);
        const unitRate = prod.wholesalePrice || prod.farmerDirectPrice || prod.retailPrice;
        return {
          productId: pid,
          name: prod.nameEn,
          qty,
          unit: prod.unit || 'Kg',
          price: unitRate,
          sellerId: prod.farmerId || null,
          sellerName: prod.farmerName || 'Nellore Hub',
          postedByRole: prod.postedByRole || 'farmer',
          sellerLat: prod.sellerLat || 14.4450,
          sellerLng: prod.sellerLng || 79.9850,
          img: prod.img,
        };
      });
      const stops = buildPickupStopsFromItems(itemsList);
      const firstStop = stops[0] || {};
      const deliveryOtp = String(Math.floor(1000 + Math.random() * 9000));
      const newOrd = {
        id: 'B2B' + Math.floor(10000 + Math.random() * 90000),
        buyerId: currentUser.id,
        buyerFcmToken: currentUser.fcmToken || null,
        buyerRole: currentUser.role,
        buyerName: currentUser.name,
        buyerMobile: currentUser.mobile,
        buyerEmail: currentUser.email,
        buyerAddress: currentUser.address,
        buyerLat: currentUser.lat || mapPinCoords.lat,
        buyerLng: currentUser.lng || mapPinCoords.lng,
        sellerId: firstStop.sellerId || null,
        sellerName: firstStop.sellerName || 'Nellore Hub',
        sellerLat: firstStop.sellerLat || 14.4450,
        sellerLng: firstStop.sellerLng || 79.9850,
        pickupStops: stops,
        declinedBy: [],
        deliveryMode: b2bDeliveryMode,
        deliveryOtp,
        items: itemsList,
        subtotal: b2bSubtotal,
        deliveryFee: b2bDeliveryCharge,
        riderFee: b2bDeliveryCharge,
        total: b2bSubtotal + b2bDeliveryCharge,
        status: b2bDeliveryMode === 'pickup' ? 'Delivered' : 'Order Placed',
        deliveredAt: b2bDeliveryMode === 'pickup' ? Date.now() : null,
        driverName: b2bDeliveryMode === 'pickup' ? 'Self Store / Farm Pickup' : 'Nellore Bulk Fleet',
        driverMobile: '9848011223',
        date: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
        createdAt: Date.now(),
      };
      setOrders((prev) => [newOrd, ...prev]);
      await setDoc(doc(db, 'orders', newOrd.id), newOrd).catch(() => {});
      await sendAutomaticInvoiceEmail(newOrd);
      setB2bCart({});
      setActiveTab('orders');
      notify(
        b2bDeliveryMode === 'pickup'
          ? `Pickup Order #${newOrd.id} Confirmed (₹0 Pickup)!`
          : `Bulk Delivery Order #${newOrd.id} Placed! Delivery OTP: ${deliveryOtp}`
      );
    };

return (
      <div style={fontStyle} className="min-h-screen bg-[#F5F7F5] max-w-md mx-auto text-slate-800 shadow-2xl pb-24">
        <WelcomeSmileModal />
        {renderLegalModals()}

        {/* B2B ORDER CONCERN MODAL WITH LIVE AI PHOTO CHECK */}
        {b2bConcernModal && (
          <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-3">
            <div className="bg-white rounded-3xl p-4 max-w-md w-full max-h-[88vh] overflow-y-auto space-y-3 shadow-2xl border border-emerald-200 text-xs">
              <div className="flex items-center justify-between border-b pb-2">
                <div>
                  <h3 className="text-sm font-extrabold text-[#0F5132]">B2B Stock Concern & AI Photo Check</h3>
                  <p className="text-[10px] text-slate-500 font-bold">
                    Order #{b2bConcernModal.orderId} • {b2bConcernModal.itemName} ({b2bConcernModal.itemQty} {b2bConcernModal.itemUnit || 'Kg'})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setB2bConcernModal(null);
                    setB2bConcernPhoto('');
                    setB2bConcernAiReply('');
                    setB2bConcernAiStep('ai_response');
                  }}
                  className="h-7 w-7 rounded-full bg-slate-100 text-slate-600 font-extrabold flex items-center justify-center"
                >
                  ✕
                </button>
              </div>

              {b2bConcernAiStep === 'ai_response' ? (
                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] font-extrabold text-slate-500">Issue Type</label>
                    <select
                      value={b2bConcernIssue}
                      onChange={(e) => setB2bConcernIssue(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 font-extrabold text-slate-800 mt-1"
                    >
                      <option value="Damaged Stock">Damaged Stock</option>
                      <option value="Short Weight / Missing Bags">Short Weight / Missing Bags</option>
                      <option value="Quality Grade Mismatch">Quality Grade Mismatch</option>
                      <option value="Spoiled Produce">Spoiled Produce</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-extrabold text-slate-500">
                      Upload Real Photo of "{b2bConcernModal.itemName}" (Mandatory for AI Verification) *
                    </label>
                    <label className="mt-1 block border-2 border-dashed border-emerald-400 bg-emerald-50/40 rounded-2xl p-3 text-center cursor-pointer">
                      {b2bConcernPhoto ? (
                        <img src={b2bConcernPhoto} alt="B2B Concern" className="h-28 w-28 object-cover rounded-xl mx-auto border" />
                      ) : (
                        <div className="py-2 space-y-1">
                          <Camera className="h-6 w-6 text-[#15803D] mx-auto" />
                          <p className="font-extrabold text-[#15803D]">Tap to Upload Photo of {b2bConcernModal.itemName}</p>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            const dataUrl = await compressImageFileToDataUrl(file);
                            setB2bConcernPhoto(dataUrl);
                            setB2bConcernLoading(true);
                            const verdict = await analyzeProduceImageVisually(dataUrl, b2bConcernModal.itemName, b2bConcernIssue);
                            setB2bConcernAiStatus(verdict.statusBadge);
                            setB2bConcernAiReply(verdict.reply);
                          } finally {
                            setB2bConcernLoading(false);
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {b2bConcernLoading && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 text-center font-extrabold text-[#15803D]">
                      🤖 Verifying photo against "{b2bConcernModal.itemName}"...
                    </div>
                  )}

                  {b2bConcernAiReply && !b2bConcernLoading && (
                    <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-3 space-y-2">
                      <span className="text-[10px] font-extrabold uppercase text-[#15803D]">{b2bConcernAiStatus}</span>
                      <p className="font-bold text-[11px] text-slate-800">{b2bConcernAiReply}</p>
                      <button
                        type="button"
                        onClick={() => setB2bConcernAiStep('escalate_care')}
                        className="w-full bg-[#15803D] text-white font-extrabold py-2.5 rounded-xl text-xs"
                      >
                        Escalate to Customer Care & Admin →
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] font-extrabold text-slate-500">Customer Care Call Language</label>
                    <select
                      value={b2bConcernCallLang}
                      onChange={(e) => setB2bConcernCallLang(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 font-extrabold text-slate-800 mt-1"
                    >
                      <option value="Telugu">తెలుగు (Telugu)</option>
                      <option value="English">English</option>
                      <option value="Hindi">हिन्दी (Hindi)</option>
                    </select>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      type="button"
                      onClick={() => setB2bConcernAiStep('ai_response')}
                      className="px-3.5 py-3 rounded-2xl border border-slate-300 font-extrabold text-slate-700"
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const newConcern = {
                          id: 'con_b2b_' + Date.now(),
                          orderId: b2bConcernModal.orderId,
                          buyerId: currentUser.id,
                          buyerName: currentUser.name,
                          buyerMobile: currentUser.mobile,
                          itemName: b2bConcernModal.itemName,
                          itemQty: b2bConcernModal.itemQty,
                          itemUnit: b2bConcernModal.itemUnit || 'Kg',
                          itemPrice: b2bConcernModal.itemPrice,
                          issueType: b2bConcernIssue,
                          callLanguage: b2bConcernCallLang,
                          aiSummary: b2bConcernAiReply || `${b2bConcernIssue} (${currentUser.role.toUpperCase()})`,
                          photoData: b2bConcernPhoto || '',
                          status: 'Pending Admin Verification',
                          createdAt: Date.now(),
                          dateStr: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
                        };
                        setOrderConcerns((prev) => [newConcern, ...prev]);
                        await setDoc(doc(db, 'orderConcerns', newConcern.id), newConcern).catch(() => {});
                        setB2bConcernModal(null);
                        setB2bConcernPhoto('');
                        setB2bConcernAiReply('');
                        setB2bConcernAiStep('ai_response');
                        notify(`B2B Concern sent to Admin & Customer Care (${b2bConcernCallLang})!`);
                      }}
                      className="flex-1 bg-[#0F5132] text-white font-extrabold py-3 rounded-2xl shadow"
                    >
                      Submit B2B Concern
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <header className="bg-gradient-to-r from-[#0F5132] to-[#15803D] text-white p-4 rounded-b-3xl shadow-md flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-emerald-200 font-bold">{roleLabel} Portal • Nellore</p>
            <h1 className="text-base font-extrabold">{currentUser.name}</h1>
          </div>
          <div className="flex items-center space-x-2">
            {isRinging && (
              <button
                type="button"
                onClick={stopAlertRingtone}
                className="bg-amber-400 text-slate-900 font-extrabold text-[10px] px-2.5 py-1 rounded-full animate-bounce flex items-center space-x-1 shadow"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Stop Ring</span>
              </button>
            )}
            <span className="bg-white/15 px-3 py-1 rounded-full text-xs font-extrabold">₹{currentUser.wallet || 0}</span>
          </div>
        </header>

        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#0F5132] text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-xl text-center">
            {toast}
          </div>
        )}

        {activeTab === 'home' && (
          <div className="p-4 space-y-3.5 text-xs">
            {renderRoleGifBanner()}

            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold">WALLET BALANCE</p>
                <p className="text-lg font-extrabold text-[#15803D] mt-0.5">₹{currentUser.wallet || 0}</p>
              </div>
              <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold">SALES ORDERS</p>
                <p className="text-lg font-extrabold text-slate-900 mt-0.5">{salesOrdersForMe.length}</p>
              </div>
            </div>

            {currentUser.role === 'farmer' ? (
              renderPostProductForm('farmer', 'Publish Crop Listing')
            ) : (
              <div className="space-y-3">
                <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-extrabold text-sm text-slate-900">{roleLabel} Bulk Market</h3>
                    <span className="text-[10px] font-extrabold text-[#15803D] bg-emerald-50 px-2.5 py-0.5 rounded-full">
                      {b2bDeliveryMode === 'pickup' ? 'Pickup ₹0' : `Delivery ₹${b2bDeliveryCharge} (${b2bDistanceKm} km)`}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setB2bDeliveryMode('pickup')}
                      className={`py-2.5 px-2 rounded-2xl font-extrabold border text-[11px] ${b2bDeliveryMode === 'pickup' ? 'bg-[#15803D] text-white border-[#15803D]' : 'bg-slate-50 text-slate-700 border-slate-200'}`}
                    >
                      Self Pickup (₹0)
                    </button>
                    <button
                      type="button"
                      onClick={() => setB2bDeliveryMode('delivery')}
                      className={`py-2.5 px-2 rounded-2xl font-extrabold border text-[11px] ${b2bDeliveryMode === 'delivery' ? 'bg-[#15803D] text-white border-[#15803D]' : 'bg-slate-50 text-slate-700 border-slate-200'}`}
                    >
                      Delivery (₹{calculateRiderDistanceFee(b2bDistanceKm)})
                    </button>
                  </div>
                </div>

                {products.map((p) => {
                  const rate = p.wholesalePrice || p.farmerDirectPrice || p.retailPrice;
                  const qty = b2bCart[p.id] || 0;
                  return (
                    <div key={p.id} className="bg-white rounded-3xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between gap-2">
                      <div
                        onClick={() => {
                          setB2bDetailProduct(p);
                          setB2bDetailQty(Math.max(p.minWholesaleQty || 25, qty || 25));
                          setActiveTab('b2bProductDetail');
                        }}
                        className="flex items-center space-x-3 cursor-pointer flex-1 min-w-0"
                      >
                        <img src={p.img} alt={p.nameEn} className="h-14 w-14 rounded-2xl object-cover flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="font-extrabold text-slate-900 truncate">{p.nameEn}</p>
                          <p className="text-[10px] text-slate-500 truncate">{p.farmerName} • {p.quality}</p>
                          <p className="text-xs font-extrabold text-[#15803D] mt-0.5">₹{rate} / {p.unit}</p>
                        </div>
                      </div>
                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => setB2bCart({ ...b2bCart, [p.id]: p.minWholesaleQty || 25 })}
                          className="bg-emerald-50 text-[#15803D] border border-[#15803D] font-extrabold px-3 py-2 rounded-xl text-[11px] flex-shrink-0"
                        >
                          + Add ({p.minWholesaleQty || 25})
                        </button>
                      ) : (
                        <div className="flex items-center bg-[#15803D] text-white rounded-xl px-2 py-1 space-x-2 font-extrabold flex-shrink-0">
                          <button type="button" onClick={() => setB2bCart({ ...b2bCart, [p.id]: Math.max(0, qty - 5) })}>−</button>
                          <span>{qty}</span>
                          <button type="button" onClick={() => setB2bCart({ ...b2bCart, [p.id]: qty + 5 })}>+</button>
                        </div>
                      )}
                    </div>
                  );
                })}

                {b2bCartEntries.length > 0 && (
                  <form onSubmit={handlePlaceB2bOrder} className="bg-emerald-50 border border-emerald-200 rounded-3xl p-4 space-y-2">
                    <div className="flex justify-between font-extrabold text-slate-900">
                      <span>Bulk Subtotal ({b2bCartEntries.length} items)</span>
                      <span>₹{b2bSubtotal}</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-600 font-bold">
                      <span>{b2bDeliveryMode === 'pickup' ? 'Pickup Fee' : `Delivery (${b2bDistanceKm} km)`}</span>
                      <span>{b2bDeliveryCharge === 0 ? 'FREE (₹0)' : `₹${b2bDeliveryCharge}`}</span>
                    </div>
                    <button type="submit" className="w-full bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow-md text-sm">
                      Place Bulk Order • ₹{b2bSubtotal + b2bDeliveryCharge}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        )}

{activeTab === 'b2bProductDetail' && b2bDetailProduct && (
          <div className="p-4 space-y-3.5 text-xs">
            <button type="button" onClick={() => setActiveTab('home')} className="flex items-center space-x-1 text-[#15803D] font-extrabold">
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Bulk Market</span>
            </button>
            <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-3">
              <img src={b2bDetailProduct.img} alt={b2bDetailProduct.nameEn} className="w-full h-52 object-cover rounded-2xl" />
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">{b2bDetailProduct.nameEn}</h2>
                  <p className="text-sm font-bold text-[#15803D]">{b2bDetailProduct.nameTe}</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-extrabold text-[#15803D]">
                    ₹{b2bDetailProduct.wholesalePrice || b2bDetailProduct.farmerDirectPrice || b2bDetailProduct.retailPrice}
                  </p>
                  <p className="text-[11px] text-slate-500">per {b2bDetailProduct.unit || 'Kg'}</p>
                </div>
              </div>
              <p className="text-slate-600 leading-relaxed">{b2bDetailProduct.desc}</p>
              <div className="bg-emerald-50/70 rounded-2xl p-3 text-[11px] space-y-1">
                <p><strong>Seller:</strong> {b2bDetailProduct.farmerName}</p>
                <p><strong>Quality:</strong> {b2bDetailProduct.quality} • <strong>Available:</strong> {b2bDetailProduct.stockKg || 200} {b2bDetailProduct.unit || 'Kg'}</p>
                <p><strong>Availability Slot:</strong> {b2bDetailProduct.availableFrom}</p>
              </div>
              <div className="flex items-center space-x-3 pt-1">
                <div className="flex items-center border border-slate-200 rounded-2xl px-3 py-2 space-x-3 font-extrabold text-sm">
                  <button type="button" onClick={() => setB2bDetailQty(Math.max(5, b2bDetailQty - 5))}>−</button>
                  <span>{b2bDetailQty} {b2bDetailProduct.unit || 'Kg'}</span>
                  <button type="button" onClick={() => setB2bDetailQty(b2bDetailQty + 5)}>+</button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setB2bCart({ ...b2bCart, [b2bDetailProduct.id]: (b2bCart[b2bDetailProduct.id] || 0) + b2bDetailQty });
                    notify(`Added ${b2bDetailQty} ${b2bDetailProduct.unit || 'Kg'} ${b2bDetailProduct.nameEn} to Bulk Cart`);
                    setActiveTab('home');
                  }}
                  className="flex-1 bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow-md text-sm"
                >
                  Add to Bulk Cart • ₹{(b2bDetailProduct.wholesalePrice || b2bDetailProduct.farmerDirectPrice || b2bDetailProduct.retailPrice) * b2bDetailQty}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'sellStock' && (
          <div className="p-4 space-y-3 text-xs">
            <h2 className="text-base font-extrabold text-slate-900">Post Fresh Produce / Stock</h2>
            {renderPostProductForm(currentUser.role, 'Publish to Marketplace')}
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">Orders ({displayedB2bOrders.length})</h2>
              {isRinging && (
                <button type="button" onClick={stopAlertRingtone} className="bg-rose-600 text-white font-extrabold px-3 py-1 rounded-full text-[10px]">
                  🔕 Mute Ring
                </button>
              )}
            </div>

            {['wholesale', 'retail'].includes(currentUser.role) && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setB2bOrdersSubTab('sales')}
                  className={`py-2.5 px-3 rounded-2xl font-extrabold border text-xs ${b2bOrdersSubTab === 'sales' ? 'bg-[#15803D] text-white border-[#15803D]' : 'bg-white text-slate-700 border-slate-200'}`}
                >
                  Sales Orders ({salesOrdersForMe.length})
                </button>
                <button
                  type="button"
                  onClick={() => setB2bOrdersSubTab('purchase')}
                  className={`py-2.5 px-3 rounded-2xl font-extrabold border text-xs ${b2bOrdersSubTab === 'purchase' ? 'bg-[#15803D] text-white border-[#15803D]' : 'bg-white text-slate-700 border-slate-200'}`}
                >
                  Purchase Orders ({purchaseOrdersForMe.length})
                </button>
              </div>
            )}

            {displayedB2bOrders.map((ord) => {
              const stops = ord.pickupStops || buildPickupStopsFromItems(ord.items || []);
              const myStops = stops.filter((st) => st.sellerRole === currentUser.role);
              const isMyPurchase = ord.buyerId === currentUser.id;
              const isAcceptedByMe = myStops.some((st) => st.stopStatus === 'Accepted' && st.acceptedByUserId === currentUser.id);
              const firstItem = (ord.items && ord.items[0]) || { name: 'Bulk Item', qty: 10, unit: 'Kg', price: ord.total };

              return (
                <div key={ord.id} className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-2.5">
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold text-slate-900">#{ord.id} • {ord.buyerName}</span>
                    <span className="bg-emerald-50 text-[#15803D] font-extrabold px-2.5 py-0.5 rounded-full text-[10px]">{ord.status}</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {formatOrderDateLabel(ord)} • {ord.items?.map((i) => `${i.qty} ${i.unit || 'Kg'} ${i.name}`).join(', ')}
                  </p>
                  {isMyPurchase && ord.deliveryOtp && ord.deliveryMode === 'delivery' && ord.status !== 'Delivered' && (
                    <div className="bg-amber-50 border border-amber-300 rounded-2xl p-2.5 flex items-center justify-between">
                      <span className="font-bold text-amber-900 text-[11px]">Share 4-Digit Delivery OTP with Rider:</span>
                      <span className="bg-slate-900 text-[#FDE047] font-black tracking-[0.25em] px-3 py-1 rounded-xl text-sm">
                        {ord.deliveryOtp}
                      </span>
                    </div>
                  )}

                  {!isMyPurchase && myStops.map((st) => (
                    <div key={st.stopId} className="bg-slate-50 rounded-2xl p-2.5 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-bold text-slate-800">{st.itemsSummary.join(', ')}</p>
                        <p className="text-[10px] text-slate-500">Stop Status: <strong>{st.stopStatus}</strong></p>
                      </div>
                      {st.stopStatus === 'Pending' && (
                        <div className="flex space-x-1.5">
                          <button
                            type="button"
                            onClick={() => handleAcceptOrderStop(ord, st.stopId)}
                            className="bg-[#15803D] text-white font-extrabold px-3 py-1.5 rounded-xl text-[11px]"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeclineOrderStop(ord, st.stopId)}
                            className="bg-rose-50 text-rose-700 border border-rose-200 font-extrabold px-2.5 py-1.5 rounded-xl text-[11px]"
                          >
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  ))}

                  {!isMyPurchase && isAcceptedByMe && ord.status !== 'Delivered' && (
                    <div className="pt-1 space-y-1.5">
                      <p className="text-[10px] font-extrabold text-[#15803D]">
                        {myStops.some((s) => s.pickedUp)
                          ? '✓ Picked up by Delivery Partner'
                          : '🛵 Live Delivery Partner Pickup Tracking'}
                      </p>
                      <LiveScooterMap
                        lat={ord.driverLat || 14.4380}
                        lng={ord.driverLng || 79.9810}
                        title="Delivery Partner En Route to Pickup"
                        height={175}
                        badgeText="🛵 Rider Going to Shop/Farm"
                        orderObj={ord}
                        isHeadingToPickup={myStops.some((s) => s.pickedUp)}
                        trackingMode="seller_pickup"
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t gap-2 flex-wrap">
                    <span className="font-extrabold text-sm text-slate-900">₹{ord.total}</span>
                    <div className="flex items-center space-x-2">
                      {isMyPurchase && ord.status === 'Delivered' && (
                        <button
                          type="button"
                          onClick={() => {
                            setB2bConcernModal({
                              orderId: ord.id,
                              itemName: firstItem.name,
                              itemQty: firstItem.qty,
                              itemUnit: firstItem.unit || 'Kg',
                              itemPrice: firstItem.price,
                              sellerName: ord.sellerName,
                            });
                            setB2bConcernIssue('Damaged Stock');
                            setB2bConcernPhoto('');
                            setB2bConcernAiReply('');
                            setB2bConcernAiStep('ai_response');
                          }}
                          className="bg-amber-50 text-amber-800 border border-amber-300 font-extrabold px-2.5 py-1.5 rounded-xl text-[11px]"
                        >
                          Raise Concern
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openOrderInvoiceReceipt(ord)}
                        className="bg-emerald-50 text-[#15803D] border border-emerald-200 font-extrabold px-2.5 py-1.5 rounded-xl text-[11px]"
                      >
                        Invoice
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'marketRates' && (
          <div className="p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">Nellore APMC Mandi Rates</h2>
              <button
                type="button"
                onClick={refreshLiveNelloreMandiRates}
                className="bg-emerald-50 text-[#15803D] border border-emerald-200 px-3 py-1.5 rounded-xl font-extrabold flex items-center space-x-1"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Sync Live</span>
              </button>
            </div>
            {marketRates.map((mr) => (
              <div key={mr.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between">
                <div>
                  <p className="font-extrabold text-slate-900">{mr.cropEn} ({mr.cropTe})</p>
                  <p className="text-[10px] text-slate-500">{mr.mandi}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-extrabold text-[#15803D]">₹{mr.modalKg}/Kg</p>
                  <p className="text-[10px] text-slate-400">Range ₹{mr.minKg}–₹{mr.maxKg}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'profile' && renderSharedProfileTab()}

        <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-slate-200 px-3 py-2 flex justify-around items-center z-40 shadow-2xl text-[10px] font-bold">
          <button type="button" onClick={() => setActiveTab('home')} className={`flex flex-col items-center space-y-0.5 ${activeTab === 'home' ? 'text-[#15803D]' : 'text-slate-400'}`}>
            <Home className="h-5 w-5" />
            <span>{currentUser.role === 'farmer' ? 'Farm Home' : 'Market'}</span>
          </button>
          <button type="button" onClick={() => setActiveTab('sellStock')} className={`flex flex-col items-center space-y-0.5 ${activeTab === 'sellStock' ? 'text-[#15803D]' : 'text-slate-400'}`}>
            <Plus className="h-5 w-5" />
            <span>Post Stock</span>
          </button>
          <button type="button" onClick={() => setActiveTab('orders')} className={`flex flex-col items-center space-y-0.5 ${activeTab === 'orders' ? 'text-[#15803D]' : 'text-slate-400'}`}>
            <ClipboardList className="h-5 w-5" />
            <span>Orders ({salesOrdersForMe.length})</span>
          </button>
          <button type="button" onClick={() => setActiveTab('marketRates')} className={`flex flex-col items-center space-y-0.5 ${activeTab === 'marketRates' ? 'text-[#15803D]' : 'text-slate-400'}`}>
            <TrendingUp className="h-5 w-5" />
            <span>Rates</span>
          </button>
          <button type="button" onClick={() => setActiveTab('profile')} className={`flex flex-col items-center space-y-0.5 ${activeTab === 'profile' ? 'text-[#15803D]' : 'text-slate-400'}`}>
            <User className="h-5 w-5" />
            <span>Profile</span>
          </button>
        </nav>
      </div>
    );
  }

// =========================================================================
  // 5. DELIVERY PARTNER PORTAL (LIVE ROUTE + PICKUP & DELIVER + 4-DIGIT B2B OTP)
  // =========================================================================
  if (currentUser.role === 'delivery') {
    const visibleOrders = orders.filter((o) => o.status !== 'Delivered');

    const handleTakeOrderForDelivery = async (ord) => {
      const riderLat = liveGpsLocation?.lat || currentUser.lat || 14.4380;
      const riderLng = liveGpsLocation?.lng || currentUser.lng || 79.9810;
      const updated = {
        ...ord,
        status: 'Partner Assigned',
        driverName: currentUser.name,
        driverMobile: currentUser.mobile,
        driverLat: riderLat,
        driverLng: riderLng,
      };
      setOrders((prev) => prev.map((o) => (o.id === ord.id ? updated : o)));
      await updateDoc(doc(db, 'orders', ord.id), {
        status: 'Partner Assigned',
        driverName: currentUser.name,
        driverMobile: currentUser.mobile,
        driverLat: riderLat,
        driverLng: riderLng,
      }).catch(() => {});
      await notifyCustomerOrderStage(
        ord,
        'Partner Assigned',
        `Order #${ord.id}: Delivery Partner ${currentUser.name} (+91 ${currentUser.mobile}) has been assigned to your order.`
      );
      await notifySellersOrderStage(
        ord,
        'Partner Assigned',
        `Order #${ord.id}: Delivery Partner ${currentUser.name} (+91 ${currentUser.mobile}) is coming for pickup.`
      );
      notify(`Assigned Order #${ord.id} — Heading to Pickup`);
    };

    const handleMarkPickedUp = async (ord) => {
      const updatedStops = (ord.pickupStops || []).map((st) =>
        st.stopStatus === 'Accepted' ? { ...st, pickedUp: true } : st
      );
      const updated = {
        ...ord,
        status: 'Out for Delivery',
        pickupStops: updatedStops,
      };
      setOrders((prev) => prev.map((o) => (o.id === ord.id ? updated : o)));
      await updateDoc(doc(db, 'orders', ord.id), {
        status: 'Out for Delivery',
        pickupStops: updatedStops,
      }).catch(() => {});
      await notifyCustomerOrderStage(
        ord,
        'Out for Delivery',
        `Order #${ord.id} is Out for Delivery from shop/farm with ${currentUser.name}! Track live on map.`
      );
      await notifySellersOrderStage(
        ord,
        'Order Picked Up',
        `Order #${ord.id} has been picked up by Delivery Partner ${currentUser.name} and is Out for Delivery.`
      );
      notify(`Order #${ord.id} Picked Up — Out for Delivery!`);
    };

    const handleMarkDelivered = async (ord) => {
      if (ord.deliveryOtp) {
        const enteredOtp = (riderOtpInputs[ord.id] || '').trim();
        if (enteredOtp !== String(ord.deliveryOtp)) {
          notify('Invalid 4-Digit Delivery OTP! Ask buyer for the 4-digit OTP.');
          return;
        }
      }

      const riderEarned = ord.riderFee || 25;
      const codCashCollected = ord.payMode === 'cod' ? Number(ord.total || 0) : 0;
      const deliveredAtTs = Date.now();
      const updated = {
        ...ord,
        status: 'Delivered',
        deliveredAt: deliveredAtTs,
        driverName: currentUser.name,
        driverMobile: currentUser.mobile,
        codCollected: codCashCollected,
        codSettled: false,
      };
      setOrders((prev) => prev.map((o) => (o.id === ord.id ? updated : o)));
      await updateDoc(doc(db, 'orders', ord.id), {
        status: 'Delivered',
        deliveredAt: deliveredAtTs,
        driverName: currentUser.name,
        driverMobile: currentUser.mobile,
        codCollected: codCashCollected,
        codSettled: false,
      }).catch(() => {});
      await notifyCustomerOrderStage(
        ord,
        'Delivered',
        `Order #${ord.id} has been Delivered! Thank you for shopping with Rythu Basket.`
      );
      await notifySellersOrderStage(
        ord,
        'Order Delivered',
        `Order #${ord.id} has been Delivered to ${ord.buyerName}.`
      );

      const newWallet = Number(currentUser.wallet || 0) + riderEarned;
      const newCount = Number(currentUser.ordersCompleted || 0) + 1;
      const updatedRider = { ...currentUser, wallet: newWallet, ordersCompleted: newCount };
      setCurrentUser(updatedRider);
      setUsers((prev) => prev.map((u) => (u.id === updatedRider.id ? updatedRider : u)));
      updateDoc(doc(db, 'users', updatedRider.id), { wallet: newWallet, ordersCompleted: newCount }).catch(() => {});
      notify(`Order #${ord.id} Delivered! Earned +₹${riderEarned}`);
    };

    const codCashInHand = orders
      .filter(
        (o) =>
          o.status === 'Delivered' &&
          o.payMode === 'cod' &&
          !o.codSettled &&
          (!o.driverMobile || o.driverMobile === currentUser.mobile)
      )
      .reduce((sum, o) => sum + Number(o.codCollected ?? o.total ?? 0), 0);

    return (
      <div style={fontStyle} className="min-h-screen bg-[#F5F7F5] max-w-md mx-auto text-slate-800 shadow-2xl pb-24">
        <WelcomeSmileModal />
        {renderLegalModals()}

        <header className="bg-gradient-to-r from-[#0F5132] to-[#15803D] text-white p-4 rounded-b-3xl shadow-md flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-emerald-200 font-bold">Delivery Fleet • Nellore</p>
            <h1 className="text-base font-extrabold">{currentUser.name}</h1>
          </div>
          <div className="flex items-center space-x-2">
            <span className="bg-amber-300 text-slate-900 px-2.5 py-1 rounded-full text-[11px] font-extrabold">
              COD Cash: ₹{codCashInHand}
            </span>
            <span className="bg-white/15 px-3 py-1 rounded-full text-xs font-extrabold">₹{currentUser.wallet || 0}</span>
          </div>
        </header>

        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#0F5132] text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-xl text-center">
            {toast}
          </div>
        )}

        {activeTab === 'home' && (
          <div className="p-4 space-y-3.5 text-xs">
            {renderRoleGifBanner()}

            <div className="grid grid-cols-3 gap-2">
              <div className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100">
                <p className="text-[9px] text-slate-400 font-bold">EARNINGS</p>
                <p className="text-base font-extrabold text-[#15803D] mt-0.5">₹{currentUser.wallet || 0}</p>
              </div>
              <div className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100">
                <p className="text-[9px] text-slate-400 font-bold">COD CASH IN HAND</p>
                <p className="text-base font-extrabold text-amber-700 mt-0.5">₹{codCashInHand}</p>
              </div>
              <div className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100">
                <p className="text-[9px] text-slate-400 font-bold">DELIVERED</p>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">{currentUser.ordersCompleted || 0}</p>
              </div>
            </div>

            {visibleOrders.map((ord) => {
              const isConfirmed = confirmedOrderIds.includes(ord.id);
              const isAcceptedByRider =
                (ord.driverMobile === currentUser.mobile && ['Partner Assigned', 'Out for Delivery'].includes(ord.status)) ||
                isConfirmed;
              const isHeadingToPickup = ord.status !== 'Out for Delivery';
              const firstStop = (ord.pickupStops || [])[0] || {};
              const distKm = calculateAccurateDistanceKm(
                firstStop.sellerLat || ord.sellerLat || 14.4450,
                firstStop.sellerLng || ord.sellerLng || 79.9850,
                ord.buyerLat || mapPinCoords.lat,
                ord.buyerLng || mapPinCoords.lng
              );
              const etaInfo = getTrafficAndDeliveryEta(distKm, ord.status);

              return (
                <div key={ord.id} className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-extrabold bg-emerald-50 text-[#15803D] px-2.5 py-0.5 rounded-full">
                        #{ord.id} • {ord.status}
                      </span>
                      <h3 className="text-sm font-extrabold text-slate-900 mt-1">{ord.buyerName}</h3>
                      <p className="text-[11px] text-slate-500">{ord.buyerAddress}</p>
                      <p className="text-[10px] font-bold text-slate-600 mt-0.5">
                        {formatOrderDateLabel(ord)} • {distKm} km • {etaInfo.trafficLabel} (~{etaInfo.etaMinutes} min)
                      </p>
                    </div>
                    <span className="text-sm font-extrabold text-[#15803D]">+₹{ord.riderFee || 25}</span>
                  </div>

                  {isAcceptedByRider && (
                    <LiveScooterMap
                      lat={liveGpsLocation?.lat || ord.driverLat || 14.4380}
                      lng={liveGpsLocation?.lng || ord.driverLng || 79.9810}
                      title={isHeadingToPickup ? 'Route to Pickup Location' : 'Route to Buyer Delivery Location'}
                      badgeText={isHeadingToPickup ? '🛵 Heading to Pickup' : '🛵 Heading to Buyer'}
                      routeUrl={buildRoleAwareGoogleMapsUrl(
                        ord,
                        'delivery',
                        liveGpsLocation?.lat,
                        liveGpsLocation?.lng,
                        isHeadingToPickup ? 'pickup' : 'delivery'
                      )}
                      orderObj={ord}
                      isHeadingToPickup={isHeadingToPickup}
                      showRouteAction={true}
                      trackingMode="delivery_active"
                    />
                  )}

                  <div className="flex items-center space-x-2">
                    <a
                      href={`tel:${ord.buyerMobile || '8328261103'}`}
                      className="bg-emerald-50 text-[#15803D] font-extrabold px-3 py-2.5 rounded-xl flex items-center space-x-1"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      <span>Call</span>
                    </a>

                    {!isAcceptedByRider ? (
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmedOrderIds((prev) => [...prev, ord.id]);
                          handleTakeOrderForDelivery(ord);
                        }}
                        className="flex-1 bg-[#15803D] text-white font-extrabold py-2.5 rounded-xl shadow"
                      >
                        Accept Delivery Order
                      </button>
                    ) : isHeadingToPickup ? (
                      <button
                        type="button"
                        onClick={() => handleMarkPickedUp(ord)}
                        className="flex-1 bg-amber-500 text-slate-900 font-extrabold py-2.5 rounded-xl shadow"
                      >
                        Confirm Picked Up → Out for Delivery
                      </button>
                    ) : (
                      <div className="flex-1 space-y-2">
                        {ord.deliveryOtp && (
                          <input
                            type="tel"
                            maxLength={4}
                            value={riderOtpInputs[ord.id] || ''}
                            onChange={(e) =>
                              setRiderOtpInputs((prev) => ({
                                ...prev,
                                [ord.id]: e.target.value.replace(/\D/g, ''),
                              }))
                            }
                            placeholder="Enter Buyer 4-Digit OTP"
                            className="w-full bg-amber-50 border border-amber-400 rounded-xl px-3 py-2 text-center font-extrabold tracking-[0.3em] text-sm"
                          />
                        )}
                        <button
                          type="button"
                          onClick={() => handleMarkDelivered(ord)}
                          className="w-full bg-[#0F5132] text-white font-extrabold py-2.5 rounded-xl shadow"
                        >
                          ✓ Mark Delivered (+₹{ord.riderFee || 25})
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'profile' && renderSharedProfileTab()}

        <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-slate-200 px-4 py-2 flex justify-around items-center z-40 shadow-2xl text-[10px] font-bold">
          <button type="button" onClick={() => setActiveTab('home')} className={`flex flex-col items-center space-y-0.5 ${activeTab === 'home' ? 'text-[#15803D]' : 'text-slate-400'}`}>
            <Truck className="h-5 w-5" />
            <span>Deliveries ({visibleOrders.length})</span>
          </button>
          <button type="button" onClick={() => setActiveTab('profile')} className={`flex flex-col items-center space-y-0.5 ${activeTab === 'profile' ? 'text-[#15803D]' : 'text-slate-400'}`}>
            <User className="h-5 w-5" />
            <span>Profile</span>
          </button>
        </nav>
      </div>
    );
  }

// =========================================================================
  // 6. ADMIN & SUB-ADMIN PORTAL (APPROVALS + CATALOG + COUPONS + PAYOUTS)
  // =========================================================================
  const pendingApprovalUsers = users.filter((u) => ['farmer', 'wholesale', 'retail'].includes(u.role) && !u.approved);

  const handleApproveUser = async (uId) => {
    setUsers((prev) => prev.map((u) => (u.id === uId ? { ...u, approved: true } : u)));
    await updateDoc(doc(db, 'users', uId), { approved: true }).catch(() => {});
    notify('Seller Approved! Now live on Rythu Basket.');
  };

  const handleRejectUser = async (uId) => {
    setUsers((prev) => prev.filter((u) => u.id !== uId));
    await deleteDoc(doc(db, 'users', uId)).catch(() => {});
    notify('Seller Application Rejected & Removed.');
  };

  const handleAddCatalogProduct = async (e) => {
    e.preventDefault();
    if (!catNameEn.trim()) return;
    const finalImg = catImgPreview || catImgUrl.trim() || 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80';
    const item = {
      id: 'cat_' + Date.now(),
      nameEn: catNameEn.trim(),
      nameTe: catNameTe.trim() || catNameEn.trim(),
      cat: catCategory,
      defaultUnit: catUnit,
      img: finalImg,
    };
    setMasterCatalog((prev) => [item, ...prev]);
    await setDoc(doc(db, 'masterCatalog', item.id), item).catch(() => {});
    setCatNameEn('');
    setCatNameTe('');
    setCatImgPreview('');
    setCatImgUrl('');
    notify(`Added "${item.nameEn}" to Master Catalog!`);
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!newCatEn.trim()) return;
    const finalImg = newCatImgPreview || newCatImgUrl.trim() || 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=200&q=80';
    if (editingCatId) {
      const existingObj = categoriesList.find((c) => c.id === editingCatId) || {};
      const updatedCat = {
        ...existingObj,
        id: editingCatId,
        labelEn: newCatEn.trim(),
        labelTe: newCatTe.trim() || newCatEn.trim(),
        isDailyEssential: newCatDaily,
        img: finalImg,
      };
      setCategoriesList((prev) => prev.map((c) => (c.id === editingCatId ? updatedCat : c)));
      await setDoc(doc(db, 'categories', updatedCat.id), updatedCat).catch(() => {});
      setEditingCatId(null);
      notify(`Updated category "${updatedCat.labelEn}"!`);
    } else {
      const createdCat = {
        id: 'cat_' + Date.now(),
        labelEn: newCatEn.trim(),
        labelTe: newCatTe.trim() || newCatEn.trim(),
        isDailyEssential: newCatDaily,
        img: finalImg,
      };
      setCategoriesList((prev) => [createdCat, ...prev]);
      await setDoc(doc(db, 'categories', createdCat.id), createdCat).catch(() => {});
      notify(`Added category "${createdCat.labelEn}"!`);
    }
    setNewCatEn('');
    setNewCatTe('');
    setNewCatImgPreview('');
    setNewCatImgUrl('');
  };

  const handleSaveCoupon = async (e) => {
    e.preventDefault();
    if (!cpCode.trim()) return;
    if (editingCouponId) {
      const existingCp = couponsList.find((c) => c.id === editingCouponId) || {};
      const updatedCp = {
        ...existingCp,
        id: editingCouponId,
        code: cpCode.trim().toUpperCase(),
        title: cpTitle.trim() || `Flat ₹${cpDiscount} OFF`,
        subtitle: `Valid on orders above ₹${cpMinOrder || 0}`,
        discount: Number(cpDiscount) || 20,
        minOrder: Number(cpMinOrder) || 0,
        badge: cpBadge.trim().toUpperCase() || 'OFFER',
        active: true,
      };
      setCouponsList((prev) => prev.map((c) => (c.id === editingCouponId ? updatedCp : c)));
      await setDoc(doc(db, 'coupons', updatedCp.id), updatedCp).catch(() => {});
      setEditingCouponId(null);
      notify(`Updated coupon ${updatedCp.code}!`);
    } else {
      const createdCp = {
        id: 'cp_' + Date.now(),
        code: cpCode.trim().toUpperCase(),
        title: cpTitle.trim() || `Flat ₹${cpDiscount} OFF`,
        subtitle: `Valid on orders above ₹${cpMinOrder || 0}`,
        discount: Number(cpDiscount) || 20,
        minOrder: Number(cpMinOrder) || 0,
        badge: cpBadge.trim().toUpperCase() || 'OFFER',
        active: true,
      };
      setCouponsList((prev) => [createdCp, ...prev]);
      await setDoc(doc(db, 'coupons', createdCp.id), createdCp).catch(() => {});
      notify(`Created coupon ${createdCp.code}!`);
    }
    setCpCode('');
    setCpTitle('');
  };

  const handleAddSubAdmin = async (e) => {
    e.preventDefault();
    const cleanM = subMobile.replace(/\D/g, '');
    const cleanE = subEmail.trim().toLowerCase();
    if (!subName.trim() || (!isValidIndianMobile(cleanM) && !isValidEmail(cleanE))) {
      notify('Enter Sub-Admin Name and valid Mobile or Email.');
      return;
    }
    const newSub = {
      id: 'sub_' + Date.now(),
      name: subName.trim(),
      mobile: cleanM,
      email: cleanE,
      permissions: subPermissions,
      active: true,
    };
    setSubAdmins((prev) => [newSub, ...prev]);
    await setDoc(doc(db, 'subAdmins', newSub.id), newSub).catch(() => {});
    setSubName('');
    setSubMobile('');
    setSubEmail('');
    notify(`Granted Sub-Admin access to ${newSub.name}!`);
  };

  const handleSendBroadcastPromo = async (e) => {
    e.preventDefault();
    if (!promoMsgText.trim()) return;
    const msg = promoMsgText.trim();
    const tag = promoOfferTag.trim().toUpperCase() || 'SPECIAL OFFER';
    const newOffer = {
      id: 'offer_' + Date.now(),
      tag,
      message: msg,
      createdAt: Date.now(),
      date: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
    };
    setBroadcastOffers((prev) => [newOffer, ...prev]);
    await setDoc(doc(db, 'broadcastOffers', newOffer.id), newOffer).catch(() => {});
    const allTokens = users.map((u) => u.fcmToken).filter(Boolean);
    await sendPushNotificationToTokens(allTokens, `Rythu Basket • ${tag}`, msg);
    setPromoMsgText('');
    notify('Offer Notification Sent to All Users!');
  };

  const handleCreditWalletWithAlert = async (e) => {
    e.preventDefault();
    const amt = Number(walletCreditAmt);
    if (!walletUserId || !amt || amt <= 0) {
      notify('Select a user and enter a valid amount.');
      return;
    }
    const targetUser = users.find((u) => u.id === walletUserId);
    if (!targetUser) return;

    const newWallet = Number(targetUser.wallet || 0) + amt;
    setUsers((prev) => prev.map((u) => (u.id === targetUser.id ? { ...u, wallet: newWallet } : u)));
    await updateDoc(doc(db, 'users', targetUser.id), { wallet: newWallet }).catch(() => {});

    const reasonText = walletReason.trim() || 'Rythu Wallet Bonus';
    const personalAlert = {
      id: 'w_alert_' + Date.now(),
      tag: 'WALLET CREDITED',
      targetUserId: targetUser.id,
      message: `₹${amt} credited to your Rythu Wallet (${reasonText}). New Balance: ₹${newWallet}.`,
      createdAt: Date.now(),
      date: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
    };
    setBroadcastOffers((prev) => [personalAlert, ...prev]);
    await setDoc(doc(db, 'broadcastOffers', personalAlert.id), personalAlert).catch(() => {});
    if (targetUser.fcmToken) {
      await sendPushNotificationToTokens([targetUser.fcmToken], 'Rythu Wallet Credited', personalAlert.message);
    }
    notify(`Credited ₹${amt} to ${targetUser.name} (Wallet: ₹${newWallet})!`);
  };

  return (
    <div style={fontStyle} className="min-h-screen bg-[#F5F7F5] max-w-md mx-auto text-slate-800 shadow-2xl pb-24">
      <WelcomeSmileModal />
      {renderLegalModals()}

      <header className="bg-gradient-to-r from-[#0F5132] to-[#15803D] text-white p-4 rounded-b-3xl shadow-md flex items-center justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-emerald-200 font-bold">
            {isCurrentUserMasterAdmin ? 'Master Admin HQ' : 'Sub-Admin HQ'} • Nellore
          </p>
          <h1 className="text-base font-extrabold">{currentUser.name}</h1>
        </div>
        <span className="bg-white/15 px-3 py-1 rounded-full text-xs font-extrabold">
          {orders.length} Orders
        </span>
      </header>

      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#0F5132] text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-xl text-center">
          {toast}
        </div>
      )}

      {activeTab === 'home' && (
        <div className="p-4 space-y-3.5 text-xs">
          {renderRoleGifBanner()}

          <div className="flex space-x-1.5 overflow-x-auto pb-1">
            {[
              { id: 'catalogue', label: `Catalog (${masterCatalog.length})` },
              { id: 'categories', label: `Categories (${categoriesList.length})` },
              { id: 'coupons', label: `Coupons (${couponsList.length})` },
              { id: 'banners', label: `Banners (${heroGifBanners.length})` },
              { id: 'approvals', label: `Approvals (${pendingApprovalUsers.length})` },
              { id: 'concerns', label: `Concerns (${orderConcerns.length})` },
              { id: 'payouts', label: 'Payouts & Ledger' },
              { id: 'wallet', label: 'Wallet & Alerts' },
              { id: 'users', label: `Users (${users.length})` },
              { id: 'subadmins', label: `Sub-Admins (${subAdmins.length})` },
            ].map((t) => (
              <button
                type="button"
                key={t.id}
                onClick={() => setAdminTab(t.id)}
                className={`px-3 py-2 rounded-xl font-extrabold whitespace-nowrap ${adminTab === t.id ? 'bg-[#15803D] text-white shadow' : 'bg-white text-slate-600 border'}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {adminTab === 'catalogue' && (
            <div className="space-y-3">
              <form onSubmit={handleAddCatalogProduct} className="bg-white rounded-3xl p-4 shadow-sm border space-y-2.5">
                <h3 className="font-extrabold text-sm text-[#15803D]">Add Item to Master Catalog</h3>
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" required value={catNameEn} onChange={(e) => setCatNameEn(e.target.value)} placeholder="Item Name (EN) *" className="bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
                  <input type="text" value={catNameTe} onChange={(e) => setCatNameTe(e.target.value)} placeholder="పేరు తెలుగులో" className="bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select value={catCategory} onChange={(e) => setCatCategory(e.target.value)} className="bg-slate-50 border rounded-xl px-3 py-2 font-bold">
                    {categoriesList.map((c) => <option key={c.id} value={c.labelEn}>{c.labelEn}</option>)}
                  </select>
                  <select value={catUnit} onChange={(e) => setCatUnit(e.target.value)} className="bg-slate-50 border rounded-xl px-3 py-2 font-bold">
                    <option value="Kg">Kg</option>
                    <option value="Grams">Grams</option>
                    <option value="Litres">Litres</option>
                  </select>
                </div>
                <label className="block border-2 border-dashed border-emerald-300 bg-emerald-50/40 rounded-xl p-2.5 text-center cursor-pointer font-bold text-[#15803D]">
                  {catImgPreview ? '✓ Photo Selected' : 'Upload Catalog Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) setCatImgPreview(await compressImageFileToDataUrl(f));
                    }}
                    className="hidden"
                  />
                </label>
                <input type="text" value={catImgUrl} onChange={(e) => setCatImgUrl(e.target.value)} placeholder="Or Image URL" className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
                <button type="submit" className="w-full bg-[#15803D] text-white font-extrabold py-3 rounded-2xl shadow">
                  + Add to Master Catalog
                </button>
              </form>

              <div className="space-y-2">
                {masterCatalog.map((mc) => (
                  <div key={mc.id} className="bg-white rounded-2xl p-2.5 border flex items-center justify-between">
                    <div className="flex items-center space-x-2.5">
                      <img src={mc.img} alt={mc.nameEn} className="h-11 w-11 rounded-xl object-cover" />
                      <div>
                        <p className="font-extrabold text-slate-900">{mc.nameEn} ({mc.nameTe})</p>
                        <p className="text-[10px] text-slate-500">{mc.cat} • Unit: {mc.defaultUnit}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        setMasterCatalog((prev) => prev.filter((x) => x.id !== mc.id));
                        await deleteDoc(doc(db, 'masterCatalog', mc.id)).catch(() => {});
                      }}
                      className="text-rose-600 font-extrabold text-[11px]"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

{adminTab === 'categories' && (
            <div className="space-y-3">
              <form onSubmit={handleSaveCategory} className="bg-white rounded-3xl p-4 shadow-sm border space-y-2.5">
                <h3 className="font-extrabold text-sm text-[#15803D]">{editingCatId ? 'Edit Category' : 'Add Category'}</h3>
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" required value={newCatEn} onChange={(e) => setNewCatEn(e.target.value)} placeholder="Category (EN) *" className="bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
                  <input type="text" value={newCatTe} onChange={(e) => setNewCatTe(e.target.value)} placeholder="తెలుగు పేరు" className="bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
                </div>
                <label className="flex items-center space-x-2 font-bold text-slate-700">
                  <input type="checkbox" checked={newCatDaily} onChange={(e) => setNewCatDaily(e.target.checked)} className="accent-[#15803D]" />
                  <span>Show in Daily Essentials</span>
                </label>
                <label className="block border-2 border-dashed border-emerald-300 bg-emerald-50/40 rounded-xl p-2.5 text-center cursor-pointer font-bold text-[#15803D]">
                  {newCatImgPreview ? '✓ Photo Selected' : 'Upload Category Image'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) setNewCatImgPreview(await compressImageFileToDataUrl(f));
                    }}
                    className="hidden"
                  />
                </label>
                <input type="text" value={newCatImgUrl} onChange={(e) => setNewCatImgUrl(e.target.value)} placeholder="Or Image URL" className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
                <div className="flex space-x-2">
                  {editingCatId && (
                    <button type="button" onClick={() => { setEditingCatId(null); setNewCatEn(''); setNewCatTe(''); }} className="px-4 py-3 rounded-2xl border font-extrabold">
                      Cancel
                    </button>
                  )}
                  <button type="submit" className="flex-1 bg-[#15803D] text-white font-extrabold py-3 rounded-2xl shadow">
                    {editingCatId ? 'Save Category' : '+ Add Category'}
                  </button>
                </div>
              </form>

              {categoriesList.map((c) => (
                <div key={c.id} className="bg-white rounded-2xl p-2.5 border flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <img src={c.img} alt={c.labelEn} className="h-10 w-10 rounded-xl object-cover" />
                    <div>
                      <p className="font-extrabold text-slate-900">{c.labelEn} ({c.labelTe})</p>
                      <p className="text-[10px] text-slate-400">{c.isDailyEssential ? 'Daily Essential' : 'Standard Category'}</p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatId(c.id);
                        setNewCatEn(c.labelEn);
                        setNewCatTe(c.labelTe);
                        setNewCatDaily(Boolean(c.isDailyEssential));
                        setNewCatImgUrl(c.img || '');
                      }}
                      className="text-[#15803D] font-extrabold text-[11px]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        setCategoriesList((prev) => prev.filter((x) => x.id !== c.id));
                        await deleteDoc(doc(db, 'categories', c.id)).catch(() => {});
                      }}
                      className="text-rose-600 font-extrabold text-[11px]"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {adminTab === 'coupons' && (
            <div className="space-y-3">
              <form onSubmit={handleSaveCoupon} className="bg-white rounded-3xl p-4 shadow-sm border space-y-2.5">
                <h3 className="font-extrabold text-sm text-[#15803D]">{editingCouponId ? 'Edit Coupon' : 'Create Coupon'}</h3>
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" required value={cpCode} onChange={(e) => setCpCode(e.target.value.toUpperCase())} placeholder="Code (e.g. SAVE40) *" className="bg-slate-50 border rounded-xl px-3 py-2 font-extrabold uppercase" />
                  <input type="text" value={cpBadge} onChange={(e) => setCpBadge(e.target.value.toUpperCase())} placeholder="Badge (e.g. OFFER)" className="bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
                </div>
                <input type="text" value={cpTitle} onChange={(e) => setCpTitle(e.target.value)} placeholder="Offer Title (e.g. Flat ₹40 OFF)" className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" required value={cpDiscount} onChange={(e) => setCpDiscount(e.target.value)} placeholder="Discount ₹ *" className="bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
                  <input type="number" value={cpMinOrder} onChange={(e) => setCpMinOrder(e.target.value)} placeholder="Min Order ₹" className="bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
                </div>
                <button type="submit" className="w-full bg-[#15803D] text-white font-extrabold py-3 rounded-2xl shadow">
                  {editingCouponId ? 'Update Coupon' : '+ Add Coupon'}
                </button>
              </form>

              {couponsList.map((cp) => (
                <div key={cp.id} className="bg-white rounded-2xl p-3 border flex items-center justify-between">
                  <div>
                    <p className="font-extrabold text-slate-900">{cp.code} — ₹{cp.discount} OFF</p>
                    <p className="text-[10px] text-slate-500">{cp.title} • Min ₹{cp.minOrder}</p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCouponId(cp.id);
                        setCpCode(cp.code);
                        setCpTitle(cp.title);
                        setCpDiscount(String(cp.discount));
                        setCpMinOrder(String(cp.minOrder || 0));
                        setCpBadge(cp.badge || 'OFFER');
                      }}
                      className="text-[#15803D] font-extrabold text-[11px]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        setCouponsList((prev) => prev.filter((x) => x.id !== cp.id));
                        await deleteDoc(doc(db, 'coupons', cp.id)).catch(() => {});
                      }}
                      className="text-rose-600 font-extrabold text-[11px]"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {adminTab === 'banners' && (
            <div className="space-y-3">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const src = gifBannerPreview || gifBannerUrl.trim();
                  if (!src) {
                    notify('Upload GIF/Image or enter URL.');
                    return;
                  }
                  if (editingBannerId) {
                    const existing = heroGifBanners.find((b) => b.id === editingBannerId) || {};
                    const updatedB = {
                      ...existing,
                      id: editingBannerId,
                      targetRole: gifBannerTargetRole,
                      tag: gifBannerTag.trim() || 'SPECIAL OFFER',
                      title: gifBannerTitle.trim(),
                      subtitle: gifBannerSubtitle.trim(),
                      gifSrc: src,
                      active: true,
                    };
                    setHeroGifBanners((prev) => prev.map((b) => (b.id === editingBannerId ? updatedB : b)));
                    await setDoc(doc(db, 'heroGifBanners', updatedB.id), updatedB).catch(() => {});
                    setEditingBannerId(null);
                    notify('Updated Banner!');
                  } else {
                    const createdB = {
                      id: 'gif_' + Date.now(),
                      targetRole: gifBannerTargetRole,
                      tag: gifBannerTag.trim() || 'SPECIAL OFFER',
                      title: gifBannerTitle.trim(),
                      subtitle: gifBannerSubtitle.trim(),
                      gifSrc: src,
                      active: true,
                      createdAt: Date.now(),
                    };
                    setHeroGifBanners((prev) => [createdB, ...prev]);
                    await setDoc(doc(db, 'heroGifBanners', createdB.id), createdB).catch(() => {});
                    notify('Published Banner!');
                  }
                  setGifBannerTitle('');
                  setGifBannerSubtitle('');
                  setGifBannerPreview('');
                  setGifBannerUrl('');
                }}
                className="bg-white rounded-3xl p-4 shadow-sm border space-y-2.5"
              >
                <h3 className="font-extrabold text-sm text-[#15803D]">{editingBannerId ? 'Edit Banner' : 'Add Role-Specific GIF / Offer Banner'}</h3>
                <select value={gifBannerTargetRole} onChange={(e) => setGifBannerTargetRole(e.target.value)} className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-extrabold">
                  <option value="all">All Roles (Landing Page + All Portals)</option>
                  <option value="landing">Landing Page Only (Home Screen)</option>
                  <option value="customer">Customer Portal Only</option>
                  <option value="farmer">Farmer Portal Only</option>
                  <option value="wholesale">Wholesale Portal Only</option>
                  <option value="retail">Retail Portal Only</option>
                  <option value="delivery">Delivery Fleet Only</option>
                </select>
                <input type="text" value={gifBannerTitle} onChange={(e) => setGifBannerTitle(e.target.value)} placeholder="Banner Title" className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
                <input type="text" value={gifBannerSubtitle} onChange={(e) => setGifBannerSubtitle(e.target.value)} placeholder="Subtitle / Offer Details" className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
                <label className="block border-2 border-dashed border-emerald-300 bg-emerald-50/40 rounded-xl p-2.5 text-center cursor-pointer font-bold text-[#15803D]">
                  {gifBannerPreview ? '✓ GIF / Image Selected' : 'Upload Animated GIF / Banner Image'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = (ev) => setGifBannerPreview(ev.target.result);
                      reader.readAsDataURL(file);
                    }}
                    className="hidden"
                  />
                </label>
                <input type="text" value={gifBannerUrl} onChange={(e) => setGifBannerUrl(e.target.value)} placeholder="Or Paste GIF / Image URL" className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
                <button type="submit" className="w-full bg-[#15803D] text-white font-extrabold py-3 rounded-2xl shadow">
                  {editingBannerId ? 'Save Banner' : 'Publish Banner'}
                </button>
              </form>

              {heroGifBanners.map((gb) => (
                <div key={gb.id} className="bg-white rounded-2xl p-2.5 border flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <img src={gb.gifSrc} alt={gb.title || 'Banner'} className="h-12 w-16 rounded-xl object-cover flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="font-extrabold text-slate-900 truncate">{gb.title || 'Banner'}</p>
                      <p className="text-[10px] text-[#15803D] font-bold">Role: {gb.targetRole || 'all'}</p>
                    </div>
                  </div>
                  <div className="flex space-x-2 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBannerId(gb.id);
                        setGifBannerTargetRole(gb.targetRole || 'all');
                        setGifBannerTitle(gb.title || '');
                        setGifBannerSubtitle(gb.subtitle || '');
                        setGifBannerTag(gb.tag || 'SPECIAL OFFER');
                        setGifBannerUrl(gb.gifSrc || '');
                      }}
                      className="text-[#15803D] font-extrabold text-[11px]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        setHeroGifBanners((prev) => prev.filter((x) => x.id !== gb.id));
                        await deleteDoc(doc(db, 'heroGifBanners', gb.id)).catch(() => {});
                      }}
                      className="text-rose-600 font-extrabold text-[11px]"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {adminTab === 'approvals' && (
            <div className="space-y-2.5">
              {pendingApprovalUsers.length === 0 ? (
                <div className="bg-white rounded-3xl p-6 text-center text-slate-500 font-bold">No pending seller approvals.</div>
              ) : (
                pendingApprovalUsers.map((pu) => (
                  <div key={pu.id} className="bg-white rounded-3xl p-4 shadow-sm border space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-extrabold text-slate-900">{pu.name}</span>
                      <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2 py-0.5 rounded uppercase">{pu.role}</span>
                    </div>
                    <p className="text-[11px] text-slate-500">+91 {pu.mobile} • {pu.address}</p>
                    <div className="flex space-x-2 pt-1">
                      <button type="button" onClick={() => handleApproveUser(pu.id)} className="flex-1 bg-[#15803D] text-white font-extrabold py-2 rounded-xl">
                        Approve
                      </button>
                      <button type="button" onClick={() => handleRejectUser(pu.id)} className="flex-1 bg-rose-50 text-rose-700 border border-rose-200 font-extrabold py-2 rounded-xl">
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {adminTab === 'concerns' && (
            <div className="space-y-2.5">
              {orderConcerns.length === 0 ? (
                <div className="bg-white rounded-3xl p-6 text-center text-slate-500 font-bold">No customer/B2B concerns raised yet.</div>
              ) : (
                orderConcerns.map((con) => (
                  <div key={con.id} className="bg-white rounded-3xl p-4 shadow-sm border space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-extrabold text-slate-900">#{con.orderId} • {con.buyerName}</span>
                      <span className="bg-amber-50 text-amber-800 font-extrabold text-[10px] px-2 py-0.5 rounded">{con.status}</span>
                    </div>
                    <p className="text-[11px] font-bold text-slate-700">Item: {con.itemName} • Issue: {con.issueType} • Call Lang: {con.callLanguage}</p>
                    {con.aiSummary && <p className="text-[10px] text-slate-500">{con.aiSummary}</p>}
                    {con.photoData && <img src={con.photoData} alt="Proof" className="h-24 w-24 rounded-xl object-cover border" />}
                    {con.status === 'Pending Admin Verification' && (
                      <div className="flex space-x-2 pt-1">
                        <button
                          type="button"
                          onClick={async () => {
                            const refundAmt = Number(con.itemPrice || 30) * Number(con.itemQty || 1);
                            const buyerObj = users.find((u) => u.id === con.buyerId);
                            if (buyerObj) {
                              const nextW = Number(buyerObj.wallet || 0) + refundAmt;
                              setUsers((prev) => prev.map((u) => (u.id === buyerObj.id ? { ...u, wallet: nextW } : u)));
                              updateDoc(doc(db, 'users', buyerObj.id), { wallet: nextW }).catch(() => {});
                            }
                            const updatedCon = { ...con, status: 'Refunded to Wallet', adminNote: `₹${refundAmt} credited to Wallet.` };
                            setOrderConcerns((prev) => prev.map((x) => (x.id === con.id ? updatedCon : x)));
                            await updateDoc(doc(db, 'orderConcerns', con.id), { status: updatedCon.status, adminNote: updatedCon.adminNote }).catch(() => {});
                            notify(`Refunded ₹${refundAmt} to ${con.buyerName}'s Wallet!`);
                          }}
                          className="flex-1 bg-[#15803D] text-white font-extrabold py-2 rounded-xl"
                        >
                          Approve & Refund Wallet
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {adminTab === 'payouts' && (
            <div className="space-y-3">
              <div className="bg-white rounded-3xl p-4 shadow-sm border space-y-2">
                <h3 className="font-extrabold text-sm text-[#15803D]">Seller Payouts & COD Cash in Hand</h3>
                <p className="text-[11px] text-slate-600">
                  Total Delivered Orders: <strong>{orders.filter((o) => o.status === 'Delivered').length}</strong> • Commission Rate: <strong>{adminCommissionPct}%</strong>
                </p>
                {orders
                  .filter((o) => o.status === 'Delivered' && o.payMode === 'cod' && !o.codSettled)
                  .map((codOrd) => (
                    <div key={codOrd.id} className="bg-amber-50 border border-amber-200 rounded-2xl p-2.5 flex items-center justify-between">
                      <div>
                        <p className="font-extrabold text-slate-900">COD Cash: ₹{codOrd.codCollected ?? codOrd.total}</p>
                        <p className="text-[10px] text-slate-600">Rider: {codOrd.driverName} • Order #{codOrd.id}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          setOrders((prev) => prev.map((o) => (o.id === codOrd.id ? { ...o, codSettled: true } : o)));
                          await updateDoc(doc(db, 'orders', codOrd.id), { codSettled: true }).catch(() => {});
                          notify(`Settled COD Cash ₹${codOrd.codCollected ?? codOrd.total} for #${codOrd.id}`);
                        }}
                        className="bg-[#15803D] text-white font-extrabold px-3 py-1.5 rounded-xl text-[10px]"
                      >
                        Settle COD
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {adminTab === 'wallet' && (
            <div className="space-y-3">
              <form onSubmit={handleCreditWalletWithAlert} className="bg-white rounded-3xl p-4 shadow-sm border space-y-2.5">
                <h3 className="font-extrabold text-sm text-[#15803D]">Credit Wallet & Send Push Alert</h3>
                <select value={walletUserId} onChange={(e) => setWalletUserId(e.target.value)} className="w-full bg-slate-50 border rounded-xl px-3 py-2.5 font-bold">
                  <option value="">-- Select User --</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>{u.name} ({u.role}) • ₹{u.wallet || 0}</option>
                  ))}
                </select>
                <input type="number" value={walletCreditAmt} onChange={(e) => setWalletCreditAmt(e.target.value)} placeholder="Amount ₹" className="w-full bg-slate-50 border rounded-xl px-3 py-2.5 font-bold" />
                <input type="text" value={walletReason} onChange={(e) => setWalletReason(e.target.value)} placeholder="Reason / Message" className="w-full bg-slate-50 border rounded-xl px-3 py-2.5 font-bold" />
                <button type="submit" className="w-full bg-[#15803D] text-white font-extrabold py-3 rounded-2xl shadow">
                  Credit Wallet & Alert User
                </button>
              </form>

              <form onSubmit={handleSendBroadcastPromo} className="bg-white rounded-3xl p-4 shadow-sm border space-y-2.5">
                <h3 className="font-extrabold text-sm text-[#15803D]">Broadcast Offer Notification to All Users</h3>
                <input type="text" value={promoOfferTag} onChange={(e) => setPromoOfferTag(e.target.value)} placeholder="Tag (e.g. SPECIAL OFFER)" className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
                <input type="text" value={promoMsgText} onChange={(e) => setPromoMsgText(e.target.value)} placeholder="Offer message for all users..." className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
                <button type="submit" className="w-full bg-slate-900 text-white font-extrabold py-3 rounded-2xl shadow">
                  Send Broadcast Offer
                </button>
              </form>
            </div>
          )}

          {adminTab === 'users' && (
            <div className="space-y-2">
              {users.map((u) => (
                <div key={u.id} className="bg-white rounded-2xl p-3 border flex items-center justify-between">
                  <div>
                    <p className="font-extrabold text-slate-900">{u.name} <span className="text-[10px] bg-emerald-50 text-[#15803D] px-2 py-0.5 rounded uppercase">{u.role}</span></p>
                    <p className="text-[10px] text-slate-500">+91 {u.mobile} • {u.email} • Wallet: ₹{u.wallet || 0}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {adminTab === 'subadmins' && (
            <div className="space-y-3">
              {isCurrentUserMasterAdmin ? (
                <form onSubmit={handleAddSubAdmin} className="bg-white rounded-3xl p-4 shadow-sm border space-y-2.5">
                  <h3 className="font-extrabold text-sm text-[#15803D]">Grant Sub-Admin Access</h3>
                  <input type="text" required value={subName} onChange={(e) => setSubName(e.target.value)} placeholder="Sub-Admin Name *" className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
                  <input type="tel" maxLength={10} value={subMobile} onChange={(e) => setSubMobile(e.target.value.replace(/\D/g, ''))} placeholder="Mobile (10 Digits)" className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
                  <input type="email" value={subEmail} onChange={(e) => setSubEmail(e.target.value)} placeholder="Email ID" className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
                  <button type="submit" className="w-full bg-[#15803D] text-white font-extrabold py-3 rounded-2xl shadow">
                    + Grant Sub-Admin Access
                  </button>
                </form>
              ) : (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 font-bold text-amber-900">
                  Only Master Admin can grant or revoke Sub-Admin access.
                </div>
              )}

              {subAdmins.map((sa) => (
                <div key={sa.id} className="bg-white rounded-2xl p-3 border flex items-center justify-between">
                  <div>
                    <p className="font-extrabold text-slate-900">{sa.name}</p>
                    <p className="text-[10px] text-slate-500">{sa.mobile} • {sa.email}</p>
                  </div>
                  {isCurrentUserMasterAdmin && (
                    <button
                      type="button"
                      onClick={async () => {
                        setSubAdmins((prev) => prev.filter((x) => x.id !== sa.id));
                        await deleteDoc(doc(db, 'subAdmins', sa.id)).catch(() => {});
                      }}
                      className="text-rose-600 font-extrabold text-[11px]"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'profile' && renderSharedProfileTab()}

      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-slate-200 px-4 py-2 flex justify-around items-center z-40 shadow-2xl text-[10px] font-bold">
        <button type="button" onClick={() => setActiveTab('home')} className={`flex flex-col items-center space-y-0.5 ${activeTab === 'home' ? 'text-[#15803D]' : 'text-slate-400'}`}>
          <ShieldCheck className="h-5 w-5" />
          <span>Admin HQ</span>
        </button>
        <button type="button" onClick={() => setActiveTab('profile')} className={`flex flex-col items-center space-y-0.5 ${activeTab === 'profile' ? 'text-[#15803D]' : 'text-slate-400'}`}>
          <User className="h-5 w-5" />
          <span>Profile</span>
        </button>
      </nav>
    </div>
  );
}
