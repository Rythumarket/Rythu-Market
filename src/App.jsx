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
  Heart, UserPlus, RefreshCw, Utensils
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
const HOTEL_HERO_IMG = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80';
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

const HOTEL_RESTAURANT_TYPES = [
  'South Indian Tiffin & Meals',
  'Andhra Family Restaurant',
  'Biryani & Curry Point',
  'Hotel & Dining Hall',
  'Bakery, Snacks & Sweets',
  'Cafe & Juice Bar',
  'Other',
];

const FOOD_CATEGORIES = [
  'Tiffins',
  'Biryanis',
  'Meals & Curries',
  'Snacks & Starters',
  'Sweets & Bakery',
  'Beverages & Juices',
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
  biryani: 'బిర్యానీ',
  idli: 'ఇడ్లీ',
  dosa: 'దోసె',
  meals: 'భోజనం',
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
  { id: 'p_tea_1', postedByRole: 'retail', farmerId: 'u_ret_1', farmerName: 'Sri Lakshmi Fresh Mart • Magunta Layout, Nellore', sellerLat: 14.4426, sellerLng: 79.9865, distanceKm: 4, nameEn: 'Strong Dust Tea & Filter Coffee Powder', nameTe: 'టీ పొడి & ఫిల్టర్ కాఫీ', cat: 'Tea, Coffee and more', defaultUnit: 'Grams', unit: 'Grams', packLabel: '250 Grams', mrp: 150, retailPrice: 125, farmerDirectPrice: 105, wholesalePrice: 112, minWholesaleQty: 12, stockKg: 180, inStock: true, desc: 'Rich aroma Assam tea dust and Chikmagalur filter coffee blend.', availableFrom: 'Available Now', img: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=500&q=80' },
  { id: 'p_ice_1', postedByRole: 'retail', farmerId: 'u_ret_1', farmerName: 'Sri Lakshmi Fresh Mart • Magunta Layout, Nellore', sellerLat: 14.4426, sellerLng: 79.9865, distanceKm: 4, nameEn: 'Alphonso Mango & Vanilla Ice Cream Tub', nameTe: 'మామిడి & వెనీలా ఐస్ క్రీమ్', cat: 'Icecreams and more', unit: 'Litres', packLabel: '1 Litre', mrp: 220, retailPrice: 185, farmerDirectPrice: 155, wholesalePrice: 165, minWholesaleQty: 10, stockKg: 90, inStock: true, desc: 'Creamy real-milk Alphonso mango and vanilla family tub.', availableFrom: 'Available Now', img: 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?auto=format&fit=crop&w=500&q=80' },
  { id: 'p_juice_1', postedByRole: 'retail', farmerId: 'u_ret_1', farmerName: 'Sri Lakshmi Fresh Mart • Magunta Layout, Nellore', sellerLat: 14.4426, sellerLng: 79.9865, distanceKm: 4, nameEn: 'Chilled Mango Pulp Juice & Cola Pack', nameTe: 'మామిడి జ్యూస్ & కూల్ డ్రింక్', cat: 'Cold drinks and Juices', unit: 'Litres', packLabel: '1 Litre', mrp: 90, retailPrice: 75, farmerDirectPrice: 60, wholesalePrice: 65, minWholesaleQty: 20, stockKg: 300, inStock: true, desc: 'Refreshing chilled fruit juice and carbonated cold drinks.', availableFrom: 'Available Now', img: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=500&q=80' },
];

const INITIAL_FOOD_MENU = [
  {
    id: 'fd_1',
    postedByRole: 'hotel',
    sellerId: 'u_hotel_1',
    farmerName: 'Nellore Grand Tiffins & Meals • Trunk Road, Nellore',
    sellerLat: 14.4450,
    sellerLng: 79.9860,
    distanceKm: 3.2,
    nameEn: 'Nellore Chicken Biryani',
    nameTe: 'నెల్లూరు చికెన్ బిర్యానీ',
    foodCat: 'Biryanis',
    dietType: 'Non-Veg',
    unit: 'Plate',
    packLabel: '1 Full Pack',
    mrp: 260,
    retailPrice: 220,
    inStock: true,
    prepTimeMins: 25,
    desc: 'Aromatic Seeraga Samba & Basmati rice slow-cooked with spicy Nellore masala and tender chicken.',
    img: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'fd_2',
    postedByRole: 'hotel',
    sellerId: 'u_hotel_1',
    farmerName: 'Nellore Grand Tiffins & Meals • Trunk Road, Nellore',
    sellerLat: 14.4450,
    sellerLng: 79.9860,
    distanceKm: 3.2,
    nameEn: 'Ghee Karam Idli & Dosa Combo',
    nameTe: 'నెయ్యి కారం ఇడ్లీ & దోసె',
    foodCat: 'Tiffins',
    dietType: 'Veg',
    unit: 'Plate',
    packLabel: '1 Plate',
    mrp: 110,
    retailPrice: 85,
    inStock: true,
    prepTimeMins: 15,
    desc: 'Soft hot idlis & crispy ghee dosa served with spicy Nellore karam podi, sambar, and coconut chutney.',
    img: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'fd_3',
    postedByRole: 'hotel',
    sellerId: 'u_hotel_2',
    farmerName: 'Kovur Ruchi Bhojanam • Magunta Layout, Nellore',
    sellerLat: 14.4410,
    sellerLng: 79.9870,
    distanceKm: 2.6,
    nameEn: 'Andhra Full Meals Parcel',
    nameTe: 'ఆంధ్ర ఫుల్ మీల్స్ పార్సిల్',
    foodCat: 'Meals & Curries',
    dietType: 'Veg',
    unit: 'Meal',
    packLabel: '1 Parcel',
    mrp: 180,
    retailPrice: 149,
    inStock: true,
    prepTimeMins: 15,
    desc: 'Steaming rice, pappu, gongura pachadi, sambar, rasam, curd, fry & papad packed hot.',
    img: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'fd_4',
    postedByRole: 'hotel',
    sellerId: 'u_hotel_2',
    farmerName: 'Kovur Ruchi Bhojanam • Magunta Layout, Nellore',
    sellerLat: 14.4410,
    sellerLng: 79.9870,
    distanceKm: 2.6,
    nameEn: 'Crispy Punugulu & Mirchi Bajji',
    nameTe: 'పునుగులు & మిర్చి బజ్జీ',
    foodCat: 'Snacks & Starters',
    dietType: 'Veg',
    unit: 'Plate',
    packLabel: '1 Plate',
    mrp: 80,
    retailPrice: 60,
    inStock: true,
    prepTimeMins: 15,
    desc: 'Hot evening street-style punugulu & stuffed mirchi bajji with peanut & ginger chutney.',
    img: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=500&q=80',
  },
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
  if (r === 'hotel') return 5;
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
        html: `<div style="width:30px;height:30px;border-radius:50%;background:#FFF7ED;border:2.5px solid #EA580C;box-shadow:0 3px 8px rgba(0,0,0,0.24);display:flex;align-items:center;justify-content:center;font-size:15px;">🍽️</div>`,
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
          Live GPS tracking activates once the order is Out for Delivery.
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
      styleEl.textContent = `
        @keyframes rbFadeSlideUp {
          from { opacity: 0; transform: translateY(14px) scale(0.985); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes rbCardPop {
          from { opacity: 0; transform: scale(0.96); }
          to { opacity: 1; transform: scale(1); }
        }
        main { animation: rbFadeSlideUp 0.34s cubic-bezier(0.22, 1, 0.36, 1) both; }
        button { transition: transform 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease; }
        button:active { transform: scale(0.96); }
      `;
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
  }, []);

  const [sharedInvoiceData, setSharedInvoiceData] = useState(null);
  const [sharedSellerStatementData, setSharedSellerStatementData] = useState(null);

  const [showPermissionPrompt, setShowPermissionPrompt] = useState(() => {
    try {
      return localStorage.getItem('rythu_permissions_granted') !== 'true';
    } catch {
      return true;
    }
  });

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

  const [subAdmins, setSubAdmins] = useState([]);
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
  const [foodMenu, setFoodMenu] = useState(INITIAL_FOOD_MENU);
  const [customerMode, setCustomerMode] = useState('fresh_mart'); // 'fresh_mart' | 'food_delivery'
  const [selectedFoodCat, setSelectedFoodCat] = useState('All');
  const [foodCart, setFoodCart] = useState({});

  // Hotel & Restaurant Menu Posting States
  const [foodNameEn, setFoodNameEn] = useState('');
  const [foodNameTe, setFoodNameTe] = useState('');
  const [foodCatInput, setFoodCatInput] = useState('Biryanis');
  const [foodDietType, setFoodDietType] = useState('Veg');
  const [foodPriceInput, setFoodPriceInput] = useState('140');
  const [foodPrepMins, setFoodPrepMins] = useState('20');
  const [foodDescInput, setFoodDescInput] = useState('');
  const [foodImgPreview, setFoodImgPreview] = useState('https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=500&q=80');

  const [marketRates, setMarketRates] = useState(INITIAL_NELLORE_MANDI_RATES);
  const [heroGifBanners, setHeroGifBanners] = useState([]);
  const [categoriesList, setCategoriesList] = useState(DEFAULT_CATEGORIES);
  const [masterCatalog, setMasterCatalog] = useState(DEFAULT_MASTER_CATALOG);
  const [couponsList, setCouponsList] = useState(DEFAULT_COUPONS);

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
  const [regOperatingHours, setRegOperatingHours] = useState('6:00 AM - 10:30 PM');
  const [regOpeningTime, setRegOpeningTime] = useState('06:00 AM');
  const [regClosingTime, setRegClosingTime] = useState('10:30 PM');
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
  const [regOtpSent, setRegOtpSent] = useState(false);
  const [regOtpInput, setRegOtpInput] = useState('');
  const [showWelcomeSmile, setShowWelcomeSmile] = useState(false);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileSubView, setProfileSubView] = useState(null);
  const [wishlistIds, setWishlistIds] = useState(['p1', 'p3']);
  const [activeTab, setActiveTab] = useState('home');
  const [detailProduct, setDetailProduct] = useState(null);
  const [detailQty, setDetailQty] = useState(1);
  const [trackingOrder, setTrackingOrder] = useState(null);
  const [orders, setOrders] = useState([]);
  const [broadcastOffers, setBroadcastOffers] = useState([]);
  const [payoutRecords, setPayoutRecords] = useState([]);
  const [orderConcerns, setOrderConcerns] = useState([]);
  const [deliverySlot] = useState('ASAP / 30–45 mins');

  const [toast, setToast] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');
  const [selectedCatSource, setSelectedCatSource] = useState(null);
  const [search, setSearch] = useState('');

  const [savedAddresses, setSavedAddresses] = useState([
    { id: 'addr1', tag: 'Home', title: 'Vedayapalem Main Road', full: 'Vedayapalem, Nellore, Andhra Pradesh - 524004', distance: '57 m', lat: 14.4285, lng: 79.9692 },
    { id: 'addr2', tag: 'Office', title: 'Magunta Layout, Nellore', full: 'Magunta Layout Main Road, Dargamitta, Nellore - 524003', distance: '2.5 kms', lat: 14.4426, lng: 79.9865 },
  ]);
  const [activeAddrId, setActiveAddrId] = useState('addr1');
  const [liveGpsLocation, setLiveGpsLocation] = useState(null);
  const [mapPinCoords, setMapPinCoords] = useState({ lat: 14.4426, lng: 79.9865 });
  const [isLocatingGps, setIsLocatingGps] = useState(false);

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

  const [delivFilter, setDelivFilter] = useState('available');
  const [confirmedOrderIds, setConfirmedOrderIds] = useState([]);
  const [riderOtpInputs, setRiderOtpInputs] = useState({});

  const stopAlertRingtone = useCallback(() => {}, []);
  const notify = useCallback((m) => {
    setToast(m);
    setTimeout(() => setToast(''), 3500);
  }, []);

  const getPendingStopsForSeller = useCallback(
    (ord) => {
      if (!currentUser || !['farmer', 'wholesale', 'retail', 'hotel'].includes(currentUser.role)) return [];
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

  // Firestore Real-Time Listeners
  useEffect(() => {
    const unsubOrders = onSnapshot(collection(db, 'orders'), (snapshot) => {
      const liveOrders = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      liveOrders.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setOrders(liveOrders);
      setTrackingOrder((prev) => (prev ? liveOrders.find((o) => o.id === prev.id) || prev : null));
    }, () => {});

    const unsubProducts = onSnapshot(collection(db, 'products'), (snapshot) => {
      if (!snapshot.empty) {
        const liveProds = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setProducts((prev) => {
          const ids = new Set(liveProds.map((p) => p.id));
          return [...liveProds, ...prev.filter((p) => !ids.has(p.id))];
        });
      }
    }, () => {});

    const unsubFoodMenu = onSnapshot(collection(db, 'foodMenu'), (snapshot) => {
      if (!snapshot.empty) {
        const liveFood = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setFoodMenu((prev) => {
          const ids = new Set(liveFood.map((f) => f.id));
          return [...liveFood, ...prev.filter((f) => !ids.has(f.id))];
        });
      }
    }, () => {});

    const unsubUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
      if (!snapshot.empty) {
        const liveUsers = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setUsers((prev) => {
          const ids = new Set(liveUsers.map((u) => u.id));
          return [...liveUsers, ...prev.filter((u) => !ids.has(u.id))];
        });
      }
    }, () => {});

    const unsubBroadcasts = onSnapshot(collection(db, 'broadcastOffers'), (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setBroadcastOffers(list);
    }, () => {});

    return () => {
      unsubOrders();
      unsubProducts();
      unsubFoodMenu();
      unsubUsers();
      unsubBroadcasts();
    };
  }, []);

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
  };

  const notifySellersOrderStage = async (ord, stageTitle, stageBody) => {
    const stops = ord.pickupStops || [];
    const sellerIds = [...new Set(stops.map((s) => s.acceptedByUserId || s.sellerId).filter(Boolean))];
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
    }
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
      if (!response.ok) throw new Error('Failed to send email');
      setGeneratedEmailOtp(code);
      setEmailOtpExpiry(Date.now() + 5 * 60 * 1000);
      notify(`6-Digit OTP sent to ${targetEmail}!`);
      return true;
    } catch (err) {
      setAuthMsg(`Email OTP Error: ${err.message}`);
      return false;
    } finally {
      setSendingEmail(false);
    }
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
    setCurrentUser(existing);
    setActiveTab('home');
  };

  const handleGoogleSignIn = async () => {
    setAuthMsg('');
    setSendingEmail(true);
    try {
      const auth = getAuth();
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, provider);
      const gUser = result.user;
      const gEmail = (gUser.email || '').trim().toLowerCase();
      setGoogleVerifiedEmail(gEmail);
      setGoogleAuthUid(gUser.uid || '');

      const existing = users.find(
        (u) => u.role === selectedRole && u.email && u.email.toLowerCase() === gEmail
      );
      if (existing) {
        setCurrentUser(existing);
        setActiveTab('home');
        notify(`Welcome back, ${existing.name}!`);
        return;
      }

      setRegName((prev) => prev || (gUser.displayName || '').trim());
      setRegEmail(gEmail);
      if (gUser.photoURL) setRegProfilePhoto((prev) => prev || gUser.photoURL);
      setAuthScreen('register');
      notify(`Google verified (${gEmail})! Complete your profile details.`);
    } catch (err) {
      setAuthMsg(`Google Sign-In Error: ${err?.message || 'Sign-in cancelled'}`);
    } finally {
      setSendingEmail(false);
    }
  };

  const handleSendRegisterOtp = async () => {
    const cleanMobile = regMobile.replace(/\D/g, '');
    const cleanEmail = regEmail.trim().toLowerCase();
    if (!regName.trim()) {
      setAuthMsg('Please enter Name / Hotel / Restaurant Name.');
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
    setRegOtpInput('');
    const ok = await triggerEmailOtp(cleanEmail, regName.trim());
    if (ok) setRegOtpSent(true);
  };

  const handleCompleteRegistration = (e) => {
    e.preventDefault();
    if (!generatedEmailOtp || Date.now() > emailOtpExpiry || regOtpInput.trim() !== generatedEmailOtp) {
      setAuthMsg('Invalid or expired 6-digit Email OTP.');
      return;
    }

    const cleanMobile = regMobile.replace(/\D/g, '');
    const cleanEmail = regEmail.trim().toLowerCase();
    const needsApproval = ['farmer', 'wholesale', 'retail', 'hotel'].includes(selectedRole);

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
      address: composedAddress,
      lat: mapPinCoords.lat,
      lng: mapPinCoords.lng,
      village: regVillage.trim(),
      mandal: regMandal.trim(),
      district: regDistrict.trim(),
      state: regState.trim(),
      pinCode: regPinCode.trim(),
      storeType: regStoreType,
      operatingHours: regOperatingHours,
      openingTime: regOpeningTime,
      closingTime: regClosingTime,
      bankAccount: regBankAccount.trim(),
      ifscCode: regIfscCode.trim().toUpperCase(),
      upiId: regUpiId.trim(),
      approved: !needsApproval,
      wallet: 0,
      ordersCompleted: 0,
    };

    setUsers((prev) => [newUser, ...prev]);
    setDoc(doc(db, 'users', newUser.id), newUser).catch(() => {});
    setGeneratedEmailOtp('');
    setRegOtpSent(false);
    setCurrentUser(newUser);
    setShowWelcomeSmile(true);
    setActiveTab('home');
    setTimeout(() => setShowWelcomeSmile(false), 3000);
  };

  const handleStrictLogout = () => {
    try { localStorage.removeItem('rythu_active_session_user'); } catch {}
    setCurrentUser(null);
    setSelectedRole(null);
    setLoginIdentifier('');
    setAuthMsg('');
    setActiveTab('home');
  };

  const fontStyle = { fontFamily: "'Plus Jakarta Sans', 'Noto Sans Telugu', sans-serif" };

  // =========================================================================
  // 1. HOME / ROLE ENTRY PAGE (INCLUDES HOTELS & RESTAURANTS ROLE)
  // =========================================================================
  if (!selectedRole) {
    const roleCards = [
      { id: 'customer', te: 'వినియోగదారులు', en: 'Fresh Mart & Food Delivery', bg: 'bg-[#ECFDF5] border-[#BBF7D0]', badgeBg: 'bg-[#DCFCE7] text-[#15803D]', arrowBg: 'bg-[#D1FAE5] text-[#15803D]', icon: ShoppingCart },
      { id: 'farmer', te: 'రైతు విభాగం', en: 'Farmers Section', bg: 'bg-[#FFFBEB] border-[#FDE68A]', badgeBg: 'bg-[#FEF3C7] text-[#B45309]', arrowBg: 'bg-[#FDE68A] text-[#B45309]', icon: Sprout },
      { id: 'retail', te: 'రిటైల్ షాపులు', en: 'Retail Shops', bg: 'bg-[#FFF7ED] border-[#FED7AA]', badgeBg: 'bg-[#FFEDD5] text-[#C2410C]', arrowBg: 'bg-[#FED7AA] text-[#C2410C]', icon: Store },
      { id: 'wholesale', te: 'హోల్‌సేల్ మండీ', en: 'Wholesale Market', bg: 'bg-[#EFF6FF] border-[#BFDBFE]', badgeBg: 'bg-[#DBEAFE] text-[#1D4ED8]', arrowBg: 'bg-[#BFDBFE] text-[#1D4ED8]', icon: Warehouse },
      { id: 'hotel', te: 'హోటల్స్ & రెస్టారెంట్స్', en: 'Hotels & Restaurants', bg: 'bg-[#FEF2F2] border-[#FECACA]', badgeBg: 'bg-[#FEE2E2] text-[#B91C1C]', arrowBg: 'bg-[#FECACA] text-[#B91C1C]', icon: Utensils },
      { id: 'delivery', te: 'డెలివరీ & ట్రాకింగ్', en: 'Delivery Fleet', bg: 'bg-[#F5F3FF] border-[#DDD6FE]', badgeBg: 'bg-[#EDE9FE] text-[#6D28D9]', arrowBg: 'bg-[#DDD6FE] text-[#6D28D9]', icon: Truck },
      { id: 'admin', te: 'అడ్మిన్ (Admin)', en: 'Admin Login', bg: 'bg-[#F0FDFA] border-[#99F6E4]', badgeBg: 'bg-[#CCFBF1] text-[#0F766E]', arrowBg: 'bg-[#99F6E4] text-[#0F766E]', icon: ShieldCheck },
    ];

    return (
      <div style={fontStyle} className="min-h-screen bg-[#F5F7F5] max-w-md mx-auto text-slate-800 shadow-2xl pb-24 relative overflow-x-hidden">
        <div className="bg-gradient-to-b from-[#0E5A2B] via-[#15803D] to-[#4ADE80]/30 text-white rounded-b-[36px] px-4 pt-4 pb-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="h-12 w-12 rounded-full bg-white p-0.5 border-2 border-[#EAB308] shadow overflow-hidden flex-shrink-0">
                <img src="/icon-512.png" alt="Rythu Basket" className="h-full w-full object-cover rounded-full" />
              </div>
              <div>
                <h1 className="text-lg font-extrabold leading-tight">రైతు బాస్కెట్</h1>
                <p className="text-xs font-extrabold text-emerald-100 leading-tight">Rythu Basket</p>
                <p className="text-[10px] text-emerald-200">Fresh Mart • Hotels & Restaurants • Delivery</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLang(lang === 'te' ? 'en' : 'te')}
              className="bg-white text-[#15803D] px-3 py-1.5 rounded-full text-xs font-extrabold flex items-center space-x-1 shadow"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{lang === 'te' ? 'తెలుగు ▾' : 'English ▾'}</span>
            </button>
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
                  if (r.id === 'hotel') setRegStoreType(HOTEL_RESTAURANT_TYPES[0]);
                  else if (r.id === 'retail') setRegStoreType(RETAIL_SHOP_TYPES[0]);
                  else if (r.id === 'wholesale') setRegStoreType(WHOLESALE_TYPES[0]);
                  setAuthScreen('login');
                  setLoginIdentifier('');
                  setAuthMsg('');
                }}
                className={`${r.bg} border rounded-2xl p-3 shadow-sm hover:shadow-md flex items-center justify-between text-left transition`}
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
  // 2. ROLE LOGIN & REGISTRATION
  // =========================================================================
  if (!currentUser) {
    const roleMeta = {
      farmer: { title: 'Farmer Registration', subtitle: 'Sell fresh farm produce directly', cta: 'Register as Farmer →', icon: Sprout },
      wholesale: { title: 'Wholesale Registration', subtitle: 'Bulk stock & mandi supply', cta: 'Register Wholesale →', icon: Warehouse },
      retail: { title: 'Retail Store Registration', subtitle: 'Grow your shop with Rythu Basket', cta: 'Register Retail Store →', icon: Store },
      hotel: { title: 'Hotels & Restaurants Registration', subtitle: 'List food menu & receive food delivery orders', cta: 'Register Hotel / Restaurant →', icon: Utensils },
      delivery: { title: 'Delivery Partner Registration', subtitle: 'Deliver Fresh Mart & Hot Food orders', cta: 'Register Delivery Partner →', icon: Truck },
      customer: { title: 'Customer Registration', subtitle: 'Fresh Mart groceries & hot food delivery', cta: 'Create Customer Account →', icon: ShoppingCart },
      admin: { title: 'Admin / Sub-Admin Login', subtitle: 'Authorized Rythu Basket Administrators', cta: 'Register Admin →', icon: ShieldCheck },
    }[selectedRole];

    const RoleHeaderIcon = roleMeta.icon;

    return (
      <div style={fontStyle} className="min-h-screen bg-[#F4F8F4] max-w-md mx-auto text-slate-800 shadow-2xl pb-12">
        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#0F5132] text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-xl">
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
              <div className="h-16 w-16 rounded-full bg-white p-0.5 border-2 border-[#15803D] shadow mx-auto flex items-center justify-center text-[#15803D]">
                <RoleHeaderIcon className="h-8 w-8" />
              </div>
              <h1 className="text-xl font-extrabold text-[#15803D]">Rythu Basket</h1>
              <h2 className="text-lg font-extrabold text-slate-900">{roleMeta.title}</h2>
              <p className="text-xs text-slate-500">{roleMeta.subtitle}</p>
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
                </div>
              )}

              <button type="submit" className="w-full bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow-md text-sm">
                Login Now →
              </button>

              <button
                type="button"
                disabled={sendingEmail}
                onClick={handleGoogleSignIn}
                className="w-full bg-white hover:bg-slate-50 border-2 border-slate-200 text-slate-900 font-extrabold py-3.5 rounded-2xl shadow-sm text-sm flex items-center justify-center space-x-2"
              >
                <span className="h-5 w-5 rounded-full bg-[#1A73E8] text-white font-black text-xs flex items-center justify-center">G</span>
                <span>{sendingEmail ? 'Signing in...' : 'Continue with Google'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthScreen('register');
                  setRegOtpSent(false);
                  setAuthMsg('');
                }}
                className="w-full border-2 border-[#15803D]/30 bg-emerald-50/40 text-[#15803D] font-extrabold py-3.5 rounded-2xl"
              >
                New {roleMeta.title.replace(' Registration', '')}? Complete Registration
              </button>
            </form>
          </div>
        ) : (
          <form onSubmit={handleCompleteRegistration} className="p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between mb-1">
              <button type="button" onClick={() => setAuthScreen('login')} className="p-2 rounded-full bg-white shadow text-slate-700">
                <ArrowLeft className="h-4 w-4" />
              </button>
              <h2 className="text-sm font-extrabold text-[#15803D]">{roleMeta.title}</h2>
              <span className="w-8" />
            </div>

            <input
              type="text"
              required
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              placeholder={selectedRole === 'hotel' ? 'Hotel / Restaurant Name *' : 'Full Name / Business Name *'}
              className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold"
            />
            {selectedRole === 'hotel' && (
              <select
                value={regStoreType}
                onChange={(e) => setRegStoreType(e.target.value)}
                className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-extrabold text-[#15803D]"
              >
                {HOTEL_RESTAURANT_TYPES.map((ht) => (
                  <option key={ht} value={ht}>Cuisine / Type: {ht}</option>
                ))}
              </select>
            )}
            <input
              type="tel"
              maxLength={10}
              required
              value={regMobile}
              onChange={(e) => setRegMobile(e.target.value.replace(/\D/g, ''))}
              placeholder="Mobile Number (10 Digits) *"
              className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold"
            />
            <input
              type="email"
              required
              value={regEmail}
              onChange={(e) => { setRegEmail(e.target.value); setRegOtpSent(false); }}
              placeholder="Email ID (For 6-Digit OTP) *"
              className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold"
            />
            <input
              type="text"
              required
              value={regAddress}
              onChange={(e) => setRegAddress(e.target.value)}
              placeholder="Street / Area / Landmark *"
              className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold"
            />
            <div className="grid grid-cols-2 gap-2">
              <input type="text" required value={regVillage} onChange={(e) => setRegVillage(e.target.value)} placeholder="Village / City *" className="bg-white border rounded-xl px-3 py-2.5 font-bold" />
              <input type="text" required value={regDistrict} onChange={(e) => setRegDistrict(e.target.value)} placeholder="District *" className="bg-white border rounded-xl px-3 py-2.5 font-bold" />
            </div>

            {authMsg && <p className="text-red-600 font-bold bg-red-50 p-2.5 rounded-xl border border-red-200">{authMsg}</p>}

            {!regOtpSent ? (
              <button
                type="button"
                disabled={sendingEmail}
                onClick={handleSendRegisterOtp}
                className="w-full bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow-md text-sm"
              >
                {sendingEmail ? 'Sending Email OTP...' : `Verify Email & ${roleMeta.cta}`}
              </button>
            ) : (
              <div className="space-y-2.5 bg-white p-3.5 rounded-2xl border-2 border-[#15803D]">
                <input
                  type="tel"
                  maxLength={6}
                  required
                  value={regOtpInput}
                  onChange={(e) => setRegOtpInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-Digit Email OTP"
                  className="w-full bg-emerald-50/50 border border-emerald-400 rounded-xl py-3 text-center text-base font-extrabold tracking-[0.4em]"
                />
                <button type="submit" className="w-full bg-[#15803D] text-white font-extrabold py-3.5 rounded-xl shadow-md text-sm">
                  {roleMeta.cta}
                </button>
              </div>
            )}
          </form>
        )}
      </div>
    );
  }

  const WelcomeSmileModal = () =>
    showWelcomeSmile ? (
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-6 text-center max-w-xs w-full space-y-3 shadow-2xl">
          <CheckCircle2 className="h-12 w-12 text-[#15803D] mx-auto" />
          <h3 className="text-lg font-extrabold text-slate-900">Welcome to Rythu Basket!</h3>
          <p className="text-xs text-slate-500">{currentUser.name}</p>
        </div>
      </div>
    ) : null;

  const renderSharedProfileTab = () => (
    <div className="p-4 space-y-3.5 text-xs">
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-extrabold uppercase bg-emerald-50 text-[#15803D] px-2 py-0.5 rounded-md">
            {currentUser.role}
          </span>
          <h2 className="text-base font-extrabold text-slate-900 mt-1">{currentUser.name}</h2>
          <p className="text-slate-500 font-semibold">+91 {currentUser.mobile} • {currentUser.address}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={handleStrictLogout}
        className="w-full bg-slate-900 text-white font-extrabold py-3.5 rounded-2xl shadow-md flex items-center justify-center space-x-2"
      >
        <LogOut className="h-4 w-4" />
        <span>Logout</span>
      </button>
    </div>
  );

  // =========================================================================
  // 3. CUSTOMER STOREFRONT (FRESH MART / FOOD DELIVERY SWITCHER + MENU/ORDER)
  // =========================================================================
  if (currentUser.role === 'customer') {
    const activeAddr = savedAddresses.find((a) => a.id === activeAddrId) || savedAddresses[0];
    const isFoodMode = customerMode === 'food_delivery';

    const martUnits = Object.values(cart).reduce((a, b) => a + b, 0);
    const foodUnits = Object.values(foodCart).reduce((a, b) => a + b, 0);
    const activeCartUnits = isFoodMode ? foodUnits : martUnits;

    const martSubtotal = Object.entries(cart).reduce((sum, [id, qty]) => {
      const p = products.find((x) => x.id === id);
      return sum + (p ? p.retailPrice * qty : 0);
    }, 0);

    const foodSubtotal = Object.entries(foodCart).reduce((sum, [id, qty]) => {
      const f = foodMenu.find((x) => x.id === id);
      return sum + (f ? f.retailPrice * qty : 0);
    }, 0);

    const subtotal = isFoodMode ? foodSubtotal : martSubtotal;
    const deliveryFee = subtotal === 0 ? 0 : isFoodMode ? 25 : subtotal >= 149 ? 0 : 20;
    const handlingFee = subtotal === 0 ? 0 : 5;
    const payableTotal = Math.max(0, subtotal + deliveryFee + handlingFee);

    const filteredFoodItems = foodMenu.filter((item) => {
      const catMatch = selectedFoodCat === 'All' || item.foodCat === selectedFoodCat;
      const qLower = search.trim().toLowerCase();
      const searchMatch =
        !qLower ||
        item.nameEn.toLowerCase().includes(qLower) ||
        (item.nameTe || '').includes(search.trim()) ||
        (item.farmerName || '').toLowerCase().includes(qLower);
      return catMatch && searchMatch;
    });

    const finalizeCustomerOrder = () => {
      const itemsArr = isFoodMode
        ? Object.entries(foodCart)
            .map(([id, qty]) => {
              const f = foodMenu.find((x) => x.id === id);
              if (!f || qty <= 0) return null;
              return {
                id: f.id,
                name: f.nameEn,
                unit: f.unit || 'Plate',
                qty,
                price: f.retailPrice,
                img: f.img,
                sellerId: f.sellerId || null,
                sellerName: f.farmerName,
                sellerLat: f.sellerLat || 14.4450,
                sellerLng: f.sellerLng || 79.9860,
                postedByRole: 'hotel',
              };
            })
            .filter(Boolean)
        : Object.entries(cart)
            .map(([id, qty]) => {
              const p = products.find((x) => x.id === id);
              if (!p || qty <= 0) return null;
              return {
                id: p.id,
                name: p.nameEn,
                unit: p.unit || 'Kg',
                qty,
                price: p.retailPrice,
                img: p.img,
                sellerId: p.farmerId || null,
                sellerName: p.farmerName,
                sellerLat: p.sellerLat || 14.4450,
                sellerLng: p.sellerLng || 79.9850,
                postedByRole: p.postedByRole || 'farmer',
              };
            })
            .filter(Boolean);

      if (itemsArr.length === 0) return;

      const pickupStops = buildPickupStopsFromItems(itemsArr);
      const buyerLat = activeAddr.lat || mapPinCoords.lat;
      const buyerLng = activeAddr.lng || mapPinCoords.lng;
      const distKm = calculateAccurateDistanceKm(buyerLat, buyerLng, itemsArr[0].sellerLat, itemsArr[0].sellerLng);

      const newOrd = {
        id: (isFoodMode ? 'FD' : 'RB') + Math.floor(123450 + Math.random() * 800000),
        orderType: isFoodMode ? 'food_delivery' : 'fresh_mart',
        buyerId: currentUser.id,
        buyerRole: 'customer',
        buyerName: currentUser.name,
        buyerMobile: currentUser.mobile,
        buyerEmail: currentUser.email,
        buyerAddress: activeAddr.full,
        buyerLat,
        buyerLng,
        distanceKm: distKm,
        deliverySlot: isFoodMode ? 'Hot Prep & Express Delivery' : deliverySlot,
        items: itemsArr,
        pickupStops,
        handlingFee,
        deliveryFee,
        totalRiderPayout: calculateRiderDistanceFee(distKm),
        payMode,
        paymentMethod: payMode,
        paymentStatus: payMode === 'cod' ? 'COD_PENDING' : 'PAID',
        total: payableTotal,
        status: 'Order Placed',
        declinedBy: [],
        driverName: null,
        driverMobile: null,
        driverLat: 14.4350,
        driverLng: 79.9780,
        createdAt: Date.now(),
        date: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setOrders((prev) => [newOrd, ...prev]);
      setDoc(doc(db, 'orders', newOrd.id), newOrd).catch(() => {});
      setTrackingOrder(newOrd);
      if (isFoodMode) setFoodCart({});
      else setCart({});
      setActiveTab('trackOrder');
      notify(`${isFoodMode ? 'Food Order' : 'Fresh Mart Order'} #${newOrd.id} placed!`);
    };

    const renderMartCard = (p) => {
      const q = cart[p.id] || 0;
      return (
        <div key={p.id} className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-3 flex-1 min-w-0">
            <img src={p.img} alt={p.nameEn} className="h-14 w-14 rounded-2xl object-cover bg-slate-50 flex-shrink-0" />
            <div className="min-w-0">
              <h4 className="text-xs font-extrabold text-slate-900 truncate">{p.nameEn}</h4>
              <p className="text-[11px] font-bold text-[#15803D] truncate">{p.nameTe} • {p.packLabel}</p>
              <span className="text-sm font-extrabold text-slate-900">₹{p.retailPrice}</span>
            </div>
          </div>
          {q === 0 ? (
            <button type="button" onClick={() => setCart({ ...cart, [p.id]: 1 })} className="bg-[#15803D] text-white font-extrabold px-3.5 py-2 rounded-xl shadow-sm">
              Add +
            </button>
          ) : (
            <div className="flex items-center bg-[#15803D] text-white rounded-xl px-2.5 py-1.5 space-x-2 font-extrabold">
              <button type="button" onClick={() => setCart((c) => { const n = { ...c }; if (n[p.id] <= 1) delete n[p.id]; else n[p.id]--; return n; })}>-</button>
              <span>{q}</span>
              <button type="button" onClick={() => setCart({ ...cart, [p.id]: q + 1 })}>+</button>
            </div>
          )}
        </div>
      );
    };

    const renderFoodMenuCard = (item) => {
      const q = foodCart[item.id] || 0;
      const isVeg = (item.dietType || 'Veg') === 'Veg';
      return (
        <div key={item.id} className="bg-white rounded-2xl p-3 shadow-sm border border-orange-100 flex items-center justify-between gap-2.5">
          <div className="flex items-center space-x-3 flex-1 min-w-0">
            <img src={item.img} alt={item.nameEn} className="h-16 w-16 rounded-2xl object-cover bg-orange-50 flex-shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center space-x-1.5">
                <span className={`h-2.5 w-2.5 rounded-full inline-block ${isVeg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                <span className="text-[9px] font-extrabold uppercase text-orange-700 bg-orange-50 px-1.5 py-0.5 rounded">
                  {item.foodCat || 'Menu'} • ~{item.prepTimeMins || 20}m
                </span>
              </div>
              <h4 className="text-xs font-extrabold text-slate-900 truncate mt-0.5">{item.nameEn}</h4>
              <p className="text-[10px] font-bold text-slate-500 truncate">{item.farmerName}</p>
              <div className="flex items-center space-x-1.5 mt-1">
                <span className="text-sm font-extrabold text-[#EA580C]">₹{item.retailPrice}</span>
                <span className="text-[10px] text-slate-400">({item.packLabel || item.unit})</span>
              </div>
            </div>
          </div>

          {!item.inStock ? (
            <span className="text-[10px] font-extrabold text-rose-500 bg-rose-50 px-2.5 py-1.5 rounded-xl">Sold Out</span>
          ) : q === 0 ? (
            <button
              type="button"
              onClick={() => setFoodCart({ ...foodCart, [item.id]: 1 })}
              className="bg-[#EA580C] hover:bg-orange-700 text-white font-extrabold px-3.5 py-2 rounded-xl shadow-sm text-xs flex-shrink-0"
            >
              Add +
            </button>
          ) : (
            <div className="flex items-center bg-[#EA580C] text-white rounded-xl px-2.5 py-1.5 space-x-2 font-extrabold flex-shrink-0">
              <button
                type="button"
                onClick={() =>
                  setFoodCart((c) => {
                    const n = { ...c };
                    if (n[item.id] <= 1) delete n[item.id];
                    else n[item.id]--;
                    return n;
                  })
                }
              >
                -
              </button>
              <span>{q}</span>
              <button type="button" onClick={() => setFoodCart({ ...foodCart, [item.id]: q + 1 })}>+</button>
            </div>
          )}
        </div>
      );
    };

    return (
      <div style={fontStyle} className="min-h-screen w-full bg-[#F8FAFC] max-w-md mx-auto relative pb-24 text-slate-800 shadow-2xl overflow-x-hidden">
        <WelcomeSmileModal />
        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#0F5132] text-white text-xs font-extrabold px-4 py-2.5 rounded-full shadow-xl">
            {toast}
          </div>
        )}

        {activeTab === 'home' && (
          <main className="px-4 pt-3.5 space-y-3.5 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 min-w-0">
                <MapPin className="h-4 w-4 text-[#15803D] flex-shrink-0" />
                <span className="text-xs font-extrabold text-slate-900 truncate">{activeAddr.title}</span>
              </div>
              <span className="bg-emerald-50 text-[#15803D] border border-emerald-200 px-3 py-1 rounded-full font-extrabold">
                ₹{currentUser.wallet || 0}
              </span>
            </div>

            {/* FRESH MART / FOOD DELIVERY SWITCHER ON CUSTOMER HOME */}
            <div className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setCustomerMode('fresh_mart')}
                className={`py-2.5 px-3 rounded-xl font-extrabold text-xs flex items-center justify-center space-x-1.5 transition ${
                  !isFoodMode ? 'bg-[#15803D] text-white shadow' : 'bg-slate-50 text-slate-600'
                }`}
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                <span>Fresh Mart</span>
              </button>
              <button
                type="button"
                onClick={() => setCustomerMode('food_delivery')}
                className={`py-2.5 px-3 rounded-xl font-extrabold text-xs flex items-center justify-center space-x-1.5 transition ${
                  isFoodMode ? 'bg-[#EA580C] text-white shadow' : 'bg-slate-50 text-slate-600'
                }`}
              >
                <Utensils className="h-3.5 w-3.5" />
                <span>Food Delivery</span>
              </button>
            </div>

            <div className="bg-white border-2 border-emerald-100 rounded-2xl px-3.5 py-2.5 flex items-center shadow-sm">
              <Search className="h-4 w-4 text-[#15803D] mr-2 flex-shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isFoodMode ? 'Search Biryani, Dosa, Meals, Snacks...' : 'Search Vegetables, Fruits, Rice, Milk...'}
                className="w-full bg-transparent font-bold text-xs focus:outline-none"
              />
            </div>

            {!isFoodMode ? (
              <section className="space-y-2.5">
                <h2 className="text-sm font-extrabold text-slate-900">Fresh Mart Produce</h2>
                {products
                  .filter((p) => !search.trim() || p.nameEn.toLowerCase().includes(search.toLowerCase()) || p.nameTe.includes(search))
                  .map(renderMartCard)}
              </section>
            ) : (
              <section className="space-y-3">
                <div className="flex space-x-1.5 overflow-x-auto pb-1">
                  {['All', ...FOOD_CATEGORIES].map((fc) => (
                    <button
                      key={fc}
                      type="button"
                      onClick={() => setSelectedFoodCat(fc)}
                      className={`px-3 py-1.5 rounded-full font-extrabold text-[10px] flex-shrink-0 border ${
                        selectedFoodCat === fc ? 'bg-[#EA580C] text-white border-[#EA580C]' : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >
                      {fc}
                    </button>
                  ))}
                </div>

                <h2 className="text-sm font-extrabold text-slate-900">Hotels & Restaurants Menu ({filteredFoodItems.length})</h2>
                {filteredFoodItems.map(renderFoodMenuCard)}
              </section>
            )}
          </main>
        )}

        {activeTab === 'cart' && (
          <main className="p-4 space-y-3 text-xs">
            <h2 className="text-base font-extrabold text-slate-900">
              {isFoodMode ? 'Food Delivery Cart' : 'Fresh Mart Cart'} ({activeCartUnits})
            </h2>
            {activeCartUnits === 0 ? (
              <div className="bg-white rounded-3xl p-8 text-center font-bold text-slate-400">Your cart is empty.</div>
            ) : (
              <>
                {isFoodMode
                  ? Object.entries(foodCart).map(([id, qty]) => {
                      const f = foodMenu.find((x) => x.id === id);
                      if (!f) return null;
                      return (
                        <div key={id} className="bg-white rounded-2xl p-3 border flex justify-between items-center">
                          <div>
                            <p className="font-extrabold text-slate-900">{f.nameEn}</p>
                            <p className="text-[10px] text-slate-500">{f.farmerName}</p>
                            <p className="text-[#EA580C] font-extrabold">₹{f.retailPrice} × {qty}</p>
                          </div>
                          <span className="font-extrabold text-slate-900">₹{f.retailPrice * qty}</span>
                        </div>
                      );
                    })
                  : Object.entries(cart).map(([id, qty]) => {
                      const p = products.find((x) => x.id === id);
                      if (!p) return null;
                      return (
                        <div key={id} className="bg-white rounded-2xl p-3 border flex justify-between items-center">
                          <div>
                            <p className="font-extrabold text-slate-900">{p.nameEn}</p>
                            <p className="text-[#15803D] font-extrabold">₹{p.retailPrice} × {qty}</p>
                          </div>
                          <span className="font-extrabold text-slate-900">₹{p.retailPrice * qty}</span>
                        </div>
                      );
                    })}

                <div className="bg-white rounded-2xl p-4 border space-y-2">
                  <div className="flex justify-between"><span>Subtotal</span><span className="font-bold">₹{subtotal}</span></div>
                  <div className="flex justify-between"><span>Delivery Fee</span><span className="font-bold">{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span></div>
                  <div className="flex justify-between"><span>Handling Fee</span><span className="font-bold">₹{handlingFee}</span></div>
                  <div className="border-t pt-2 flex justify-between text-sm font-extrabold">
                    <span>Payable Total</span>
                    <span>₹{payableTotal}</span>
                  </div>
                  <button
                    type="button"
                    onClick={finalizeCustomerOrder}
                    className={`w-full text-white font-extrabold py-3.5 rounded-2xl shadow-md text-sm ${isFoodMode ? 'bg-[#EA580C]' : 'bg-[#15803D]'}`}
                  >
                    Place {isFoodMode ? 'Food Order' : 'Order'} • ₹{payableTotal}
                  </button>
                </div>
              </>
            )}
          </main>
        )}

        {activeTab === 'trackOrder' && trackingOrder && (
          <main className="p-4 space-y-3 text-xs">
            <div className="bg-[#0F5132] text-white p-4 rounded-3xl flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold">{trackingOrder.status}</h2>
                <p className="text-[11px] text-emerald-100">Order #{trackingOrder.id}</p>
              </div>
              <button type="button" onClick={() => setActiveTab('orders')} className="bg-white/15 px-3 py-1.5 rounded-xl font-extrabold">
                All Orders
              </button>
            </div>
            <div className="bg-white rounded-2xl p-3.5 border space-y-1.5">
              {(trackingOrder.items || []).map((it, idx) => (
                <div key={idx} className="flex justify-between font-bold">
                  <span>{it.name} ({it.qty} {it.unit})</span>
                  <span>₹{it.price * it.qty}</span>
                </div>
              ))}
              <div className="border-t pt-2 flex justify-between font-extrabold text-[#15803D]">
                <span>Total</span>
                <span>₹{trackingOrder.total}</span>
              </div>
            </div>
          </main>
        )}

        {activeTab === 'orders' && (
          <main className="p-4 space-y-3 text-xs">
            <h2 className="text-base font-extrabold text-slate-900">My Orders ({orders.filter((o) => o.buyerId === currentUser.id).length})</h2>
            {orders
              .filter((o) => o.buyerId === currentUser.id)
              .map((ord) => (
                <div key={ord.id} className="bg-white rounded-2xl p-3.5 border space-y-1.5">
                  <div className="flex justify-between font-extrabold">
                    <span>#{ord.id} • {ord.orderType === 'food_delivery' ? '🍽️ Food' : '🛒 Mart'}</span>
                    <span className="text-[#15803D]">{ord.status}</span>
                  </div>
                  <p className="text-[11px] font-bold text-slate-600">{(ord.items || []).map((i) => `${i.qty} ${i.unit} ${i.name}`).join(', ')}</p>
                  <div className="flex justify-between items-center pt-1">
                    <span className="font-extrabold">₹{ord.total}</span>
                    <button type="button" onClick={() => { setTrackingOrder(ord); setActiveTab('trackOrder'); }} className="text-[#15803D] font-extrabold">
                      Track &gt;
                    </button>
                  </div>
                </div>
              ))}
          </main>
        )}

        {activeTab === 'profile' && renderSharedProfileTab()}

        <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t px-3 py-2 grid grid-cols-4 items-center z-40">
          <button type="button" onClick={() => setActiveTab('home')} className={`flex flex-col items-center text-[10px] font-extrabold ${activeTab === 'home' ? 'text-[#15803D]' : 'text-slate-400'}`}>
            <Home className="h-5 w-5 mb-0.5" />
            <span>Home</span>
          </button>
          <button type="button" onClick={() => setActiveTab('cart')} className={`relative flex flex-col items-center text-[10px] font-extrabold ${activeTab === 'cart' ? 'text-[#15803D]' : 'text-slate-400'}`}>
            <ShoppingCart className="h-5 w-5 mb-0.5" />
            <span>Cart ({activeCartUnits})</span>
          </button>
          <button type="button" onClick={() => setActiveTab('orders')} className={`flex flex-col items-center text-[10px] font-extrabold ${activeTab === 'orders' ? 'text-[#15803D]' : 'text-slate-400'}`}>
            <ClipboardList className="h-5 w-5 mb-0.5" />
            <span>Orders</span>
          </button>
          <button type="button" onClick={() => setActiveTab('profile')} className={`flex flex-col items-center text-[10px] font-extrabold ${activeTab === 'profile' ? 'text-[#15803D]' : 'text-slate-400'}`}>
            <User className="h-5 w-5 mb-0.5" />
            <span>Profile</span>
          </button>
        </nav>
      </div>
    );
  }

  // =========================================================================
  // 4. HOTELS & RESTAURANTS ROLE PORTAL (MENU + ORDER ACCEPT/PICKUP FLOW)
  // =========================================================================
  if (currentUser.role === 'hotel') {
    const myMenuItems = foodMenu.filter((f) => f.sellerId === currentUser.id);
    const myHotelOrders = orders.filter(
      (o) =>
        o.orderType === 'food_delivery' ||
        (o.pickupStops || []).some((s) => s.sellerRole === 'hotel' || s.acceptedByUserId === currentUser.id)
    );

    const handlePublishFoodDish = (e) => {
      e.preventDefault();
      if (!foodNameEn.trim() || !foodPriceInput) return;
      const dishObj = {
        id: 'fd_' + Date.now(),
        postedByRole: 'hotel',
        sellerId: currentUser.id,
        farmerName: `${currentUser.name} • ${currentUser.address}`,
        sellerLat: currentUser.lat || mapPinCoords.lat,
        sellerLng: currentUser.lng || mapPinCoords.lng,
        distanceKm: 3.0,
        nameEn: foodNameEn.trim(),
        nameTe: foodNameTe.trim() || foodNameEn.trim(),
        foodCat: foodCatInput,
        dietType: foodDietType,
        unit: 'Plate',
        packLabel: '1 Plate',
        mrp: Number(foodPriceInput) + 25,
        retailPrice: Number(foodPriceInput),
        inStock: true,
        prepTimeMins: Number(foodPrepMins || 20),
        desc: foodDescInput.trim() || `${foodDietType} ${foodNameEn.trim()} prepared fresh at ${currentUser.name}.`,
        img: foodImgPreview || 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=500&q=80',
      };
      setFoodMenu((prev) => [dishObj, ...prev]);
      setDoc(doc(db, 'foodMenu', dishObj.id), dishObj).catch(() => {});
      setFoodNameEn('');
      setFoodNameTe('');
      setFoodDescInput('');
      notify(`Added "${dishObj.nameEn}" to Food Delivery Menu!`);
    };

    const handleAcceptHotelOrder = async (ord) => {
      const allStops = (ord.pickupStops || buildPickupStopsFromItems(ord.items || [])).map((st) =>
        st.sellerRole === 'hotel'
          ? {
              ...st,
              stopStatus: 'Accepted',
              acceptedByUserId: currentUser.id,
              acceptedByUserName: currentUser.name,
              sellerName: `${currentUser.name} • ${currentUser.address}`,
            }
          : st
      );
      const nextStatus = computeOrderAcceptanceStatus(allStops, ord.status);
      setOrders((prev) => prev.map((o) => (o.id === ord.id ? { ...o, status: nextStatus, pickupStops: allStops } : o)));
      await updateDoc(doc(db, 'orders', ord.id), { status: nextStatus, pickupStops: allStops }).catch(() => {});
      await notifyCustomerOrderStage(ord, 'Order Accepted', `${currentUser.name} accepted food order #${ord.id} & started cooking!`);
      notify(`Accepted Order #${ord.id}!`);
    };

    return (
      <div style={fontStyle} className="min-h-screen bg-[#FFFBEB]/40 max-w-md mx-auto relative pb-24 text-slate-800 shadow-2xl text-xs">
        <WelcomeSmileModal />
        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#0F5132] text-white font-extrabold px-4 py-2 rounded-full shadow-lg">
            {toast}
          </div>
        )}

        <header className="bg-gradient-to-r from-[#9A3412] to-[#EA580C] text-white px-4 py-3.5 flex items-center justify-between sticky top-0 z-30">
          <div>
            <span className="text-[9px] font-extrabold uppercase bg-white/15 px-2 py-0.5 rounded">Hotels & Restaurants</span>
            <h1 className="text-sm font-extrabold mt-0.5">{currentUser.name}</h1>
          </div>
          <span className="bg-[#FDE047] text-slate-900 font-extrabold px-3 py-1 rounded-full">
            {myMenuItems.length} Dishes
          </span>
        </header>

        {activeTab === 'home' && (
          <main className="p-4 space-y-3.5">
            <div className="bg-white rounded-3xl p-4 border border-orange-200 shadow-sm flex items-center justify-between">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">Food Delivery Kitchen & Menu</h2>
                <p className="text-[11px] text-slate-500 mt-0.5">Add dishes to Customer Food Delivery & accept live orders.</p>
              </div>
              <img src={HOTEL_HERO_IMG} alt="Hotel" className="h-16 w-16 rounded-2xl object-cover flex-shrink-0" />
            </div>

            <form onSubmit={handlePublishFoodDish} className="bg-white rounded-3xl p-4 border border-orange-200 shadow-sm space-y-2.5">
              <h3 className="font-extrabold text-sm text-[#EA580C]">+ Add Menu Dish</h3>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={foodNameEn}
                  onChange={(e) => {
                    setFoodNameEn(e.target.value);
                    const te = EN_TO_TE[e.target.value.trim().toLowerCase()];
                    if (te) setFoodNameTe(te);
                  }}
                  placeholder="Dish Name (EN) *"
                  className="bg-slate-50 border rounded-xl px-3 py-2 font-bold"
                />
                <input
                  type="text"
                  value={foodNameTe}
                  onChange={(e) => setFoodNameTe(e.target.value)}
                  placeholder="తెలుగు పేరు"
                  className="bg-orange-50/60 border border-orange-200 rounded-xl px-3 py-2 font-bold text-[#9A3412]"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <select value={foodCatInput} onChange={(e) => setFoodCatInput(e.target.value)} className="bg-slate-50 border rounded-xl px-2 py-2 font-extrabold">
                  {FOOD_CATEGORIES.map((fc) => (
                    <option key={fc} value={fc}>{fc}</option>
                  ))}
                </select>
                <select value={foodDietType} onChange={(e) => setFoodDietType(e.target.value)} className="bg-slate-50 border rounded-xl px-2 py-2 font-extrabold">
                  <option value="Veg">Veg</option>
                  <option value="Non-Veg">Non-Veg</option>
                </select>
                <input
                  type="number"
                  required
                  value={foodPriceInput}
                  onChange={(e) => setFoodPriceInput(e.target.value)}
                  placeholder="Price ₹ *"
                  className="bg-slate-50 border rounded-xl px-2.5 py-2 font-extrabold text-[#EA580C]"
                />
              </div>
              <button type="submit" className="w-full bg-[#EA580C] text-white font-extrabold py-3 rounded-2xl shadow text-sm">
                Publish Dish to Food Delivery Menu →
              </button>
            </form>

            <div className="space-y-2">
              <h3 className="font-extrabold text-slate-900">Your Menu Items ({myMenuItems.length})</h3>
              {myMenuItems.map((dish) => (
                <div key={dish.id} className="bg-white rounded-2xl p-3 border flex items-center justify-between">
                  <div>
                    <p className="font-extrabold text-slate-900">{dish.nameEn} ({dish.dietType})</p>
                    <p className="text-[10px] text-slate-500">{dish.foodCat} • ₹{dish.retailPrice}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFoodMenu((prev) => prev.filter((x) => x.id !== dish.id));
                      deleteDoc(doc(db, 'foodMenu', dish.id)).catch(() => {});
                    }}
                    className="p-2 text-rose-600 bg-rose-50 rounded-xl"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </main>
        )}

        {activeTab === 'orders' && (
          <main className="p-4 space-y-3">
            <h2 className="text-base font-extrabold text-slate-900">Food Delivery Orders ({myHotelOrders.length})</h2>
            {myHotelOrders.map((ord) => {
              const isAccepted = (ord.pickupStops || []).some((s) => s.stopStatus === 'Accepted');
              return (
                <div key={ord.id} className="bg-white rounded-2xl p-3.5 border space-y-2">
                  <div className="flex justify-between font-extrabold">
                    <span>#{ord.id} • {ord.buyerName}</span>
                    <span className="text-[#EA580C]">{ord.status}</span>
                  </div>
                  <p className="text-[11px] font-bold text-slate-700">{(ord.items || []).map((i) => `${i.qty} ${i.unit} ${i.name}`).join(', ')}</p>
                  <div className="flex justify-between items-center pt-1">
                    <span className="font-extrabold">₹{ord.total}</span>
                    {!isAccepted && ord.status !== 'Delivered' && (
                      <button
                        type="button"
                        onClick={() => handleAcceptHotelOrder(ord)}
                        className="bg-[#15803D] text-white font-extrabold px-3 py-1.5 rounded-xl text-[11px]"
                      >
                        ✓ Accept Food Order
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </main>
        )}

        {activeTab === 'profile' && renderSharedProfileTab()}

        <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t px-6 py-2 flex justify-between items-center z-40">
          <button type="button" onClick={() => setActiveTab('home')} className={`flex flex-col items-center text-[10px] font-extrabold ${activeTab === 'home' ? 'text-[#EA580C]' : 'text-slate-400'}`}>
            <Utensils className="h-5 w-5 mb-0.5" />
            <span>Menu</span>
          </button>
          <button type="button" onClick={() => setActiveTab('orders')} className={`flex flex-col items-center text-[10px] font-extrabold ${activeTab === 'orders' ? 'text-[#EA580C]' : 'text-slate-400'}`}>
            <ClipboardList className="h-5 w-5 mb-0.5" />
            <span>Orders</span>
          </button>
          <button type="button" onClick={() => setActiveTab('profile')} className={`flex flex-col items-center text-[10px] font-extrabold ${activeTab === 'profile' ? 'text-[#EA580C]' : 'text-slate-400'}`}>
            <User className="h-5 w-5 mb-0.5" />
            <span>Profile</span>
          </button>
        </nav>
      </div>
    );
  }

  // =========================================================================
  // 5. FALLBACK PORTAL FOR FARMER / RETAIL / WHOLESALE / DELIVERY / ADMIN
  // =========================================================================
  return (
    <div style={fontStyle} className="min-h-screen bg-[#F5F7F5] max-w-md mx-auto relative pb-24 text-slate-800 shadow-2xl text-xs">
      <WelcomeSmileModal />
      <header className="bg-[#0F5132] text-white px-4 py-3.5 flex items-center justify-between">
        <div>
          <h1 className="text-sm font-extrabold">{currentUser.name}</h1>
          <p className="text-[10px] text-emerald-200 uppercase">{currentUser.role}</p>
        </div>
        <button type="button" onClick={handleStrictLogout} className="bg-white/15 px-3 py-1.5 rounded-xl font-extrabold text-[10px]">
          Logout
        </button>
      </header>
      <main className="p-4 space-y-3">
        {activeTab === 'profile' ? (
          renderSharedProfileTab()
        ) : (
          <div className="bg-white rounded-2xl p-4 border space-y-2">
            <h2 className="font-extrabold text-sm">Active Orders ({orders.length})</h2>
            {orders.map((ord) => (
              <div key={ord.id} className="border-t pt-2 flex justify-between items-center">
                <div>
                  <p className="font-extrabold">#{ord.id} • {ord.buyerName}</p>
                  <p className="text-[10px] text-slate-500">{ord.status}</p>
                </div>
                <span className="font-extrabold text-[#15803D]">₹{ord.total}</span>
              </div>
            ))}
          </div>
        )}
      </main>
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t px-12 py-2.5 flex justify-between items-center z-40">
        <button type="button" onClick={() => setActiveTab('home')} className={`flex flex-col items-center text-[10px] font-extrabold ${activeTab === 'home' ? 'text-[#15803D]' : 'text-slate-400'}`}>
          <Home className="h-5 w-5 mb-0.5" />
          <span>Home</span>
        </button>
        <button type="button" onClick={() => setActiveTab('profile')} className={`flex flex-col items-center text-[10px] font-extrabold ${activeTab === 'profile' ? 'text-[#15803D]' : 'text-slate-400'}`}>
          <User className="h-5 w-5 mb-0.5" />
          <span>Profile</span>
        </button>
      </nav>
    </div>
  );
}
