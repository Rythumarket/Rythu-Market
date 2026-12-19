import React, { useState, useEffect, useCallback, useRef } from 'react';
import { db, requestFcmDeviceToken } from './firebase';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

import {
  Search, ShoppingCart, Plus, Home, ClipboardList, User, MapPin,
  Phone, MessageSquare, Sprout, Store, Truck, ShieldCheck, ChevronRight,
  ArrowLeft, CheckCircle2, Wallet, Sparkles, Bell, Globe,
  LocateFixed, LogOut, Printer, Warehouse, ChevronDown,
  Briefcase, Grid, Check, Tag, Edit3,
  TrendingUp, Package, HelpCircle, Navigation, Camera, Landmark, Volume2, VolumeX, Mic, MicOff, Trash2, Image,
  Heart, UserPlus, RefreshCw, Utensils
} from 'lucide-react';
import { collection, doc, setDoc, updateDoc, deleteDoc, onSnapshot, getDocs } from 'firebase/firestore';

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

// Smart Voice & Text Search Synonyms (Telugu transliterations + Telugu native + English)
const VOICE_SEARCH_SYNONYMS = {
  'మిల్క్': ['milk', 'పాలు', 'dairy', 'buffalo'],
  'పాలు': ['milk', 'పాలు', 'dairy'],
  'కర్డ్': ['curd', 'పెరుగు', 'dairy'],
  'పెరుగు': ['curd', 'పెరుగు'],
  'గీ': ['ghee', 'నెయ్యి'],
  'నెయ్యి': ['ghee', 'నెయ్యి'],
  'టమాటో': ['tomato', 'టమాటా'],
  'టొమాటో': ['tomato', 'టమాటా'],
  'టమాట': ['tomato', 'టమాటా'],
  'ఆనియన్': ['onion', 'ఉల్లిపాయలు', 'ఉల్లి'],
  'ఆనియన్స్': ['onion', 'ఉల్లిపాయలు'],
  'ఉల్లి': ['onion', 'ఉల్లిపాయలు'],
  'పొటాటో': ['potato', 'బంగాళాదుంప'],
  'బంగాళదుంప': ['potato', 'బంగాళాదుంప'],
  'ఆలూ': ['potato', 'బంగాళాదుంప'],
  'రైస్': ['rice', 'బియ్యం', 'sona masuri'],
  'బియ్యం': ['rice', 'బియ్యం'],
  'మ్యాంగో': ['mango', 'మామిడి', 'మామిడిపండు'],
  'మామిడి': ['mango', 'మామిడిపండు'],
  'బనానా': ['banana', 'అరటిపండు'],
  'స్పినాచ్': ['spinach', 'పాలకూర', 'palakura'],
  'పాలకూర': ['spinach', 'పాలకూర'],
  'బ్రింజాల్': ['brinjal', 'వంకాయ'],
  'ఓక్రా': ['okra', 'బెండకాయ'],
  'క్యారెట్': ['carrot', 'క్యారెట్'],
  'చిల్లీ': ['chilli', 'chillies', 'పచ్చిమిర్చి', 'కారం'],
  'ఆయిల్': ['oil', 'నూనె'],
  'దాల్': ['dal', 'పప్పు', 'toor', 'urad', 'chana', 'moong'],
  'పప్పు': ['dal', 'పప్పు', 'toor', 'urad', 'chana', 'moong'],
  'కందిపప్పు': ['toor dal', 'కందిపప్పు'],
  'మినపప్పు': ['urad dal', 'మినపప్పు'],
  'శనగపప్పు': ['chana dal', 'శనగపప్పు'],
  'పెసరపప్పు': ['moong dal', 'పెసరపప్పు'],
  'ఆటా': ['atta', 'పిండి'],
  'మసాలా': ['masala', 'spices', 'మసాలా'],
  'టర్మరిక్': ['turmeric', 'పసుపు'],
  'పసుపు': ['turmeric', 'పసుపు'],
  'కారం': ['chilli powder', 'కారం'],
  'జింజర్': ['ginger', 'అల్లం'],
  'అల్లం': ['ginger', 'అల్లం'],
  'గార్లిక్': ['garlic', 'వెల్లుల్లి'],
  'వెల్లుల్లి': ['garlic', 'వెల్లుల్లి'],
  'క్యాష్యూ': ['cashew', 'జీడిపప్పు'],
  'జీడిపప్పు': ['cashew', 'జీడిపప్పు'],
  'టీ': ['tea', 'టీ పొడి'],
  'కాఫీ': ['coffee', 'కాఫీ పొడి'],
  'జ్యూస్': ['juice', 'జ్యూస్'],
  'ఐస్ క్రీమ్': ['ice cream', 'icecream', 'ఐస్ క్రీమ్'],
  'ఐస్క్రీమ్': ['ice cream', 'icecream', 'ఐస్ క్రీమ్'],
  'బిస్కెట్': ['biscuit', 'biscuits', 'బిస్కెట్లు'],
  'బిస్కెట్లు': ['biscuit', 'biscuits', 'బిస్కెట్లు'],
  'స్నాక్స్': ['snacks', 'mixture', 'murukku', 'స్నాక్స్'],
  'మిక్చర్': ['mixture', 'మిక్చర్'],
  'మురుకులు': ['murukku', 'మురుకులు'],
  'సమోసా': ['samosa', 'సమోసా'],
  'బిర్యానీ': ['biryani', 'బిర్యానీ'],
  'దోశ': ['dosa', 'దోశ'],
  'దోస': ['dosa', 'దోశ'],
  'ఇడ్లీ': ['idli', 'ఇడ్లీ'],
  'వడ': ['vada', 'వడ'],
  'మీల్స్': ['meals', 'మీల్స్'],
  'ఫుడ్': ['food', 'meals', 'biryani', 'dosa', 'idli'],
  'వెజిటబుల్స్': ['vegetables', 'కూరగాయలు'],
  'కూరగాయలు': ['vegetables', 'కూరగాయలు'],
  'ఫ్రూట్స్': ['fruits', 'పండ్లు'],
  'పండ్లు': ['fruits', 'పండ్లు'],
  'డైరీ': ['dairy', 'milk', 'పాల ఉత్పత్తులు'],
};

const getExpandedSearchTerms = (rawQuery = '') => {
  const clean = String(rawQuery || '').trim();
  if (!clean) return [];
  const lower = clean.toLowerCase();
  const terms = new Set([lower]);
  Object.entries(VOICE_SEARCH_SYNONYMS).forEach(([key, vals]) => {
    if (clean.includes(key) || lower.includes(key.toLowerCase())) {
      vals.forEach((v) => terms.add(v.toLowerCase()));
    }
  });
  Object.entries(EN_TO_TE).forEach(([en, te]) => {
    if (lower.includes(en)) terms.add(te.toLowerCase());
    if (clean.includes(te)) terms.add(en.toLowerCase());
  });
  return Array.from(terms);
};

const doesProductMatchSearch = (p, rawQuery = '') => {
  const terms = getExpandedSearchTerms(rawQuery);
  if (terms.length === 0) return true;
  const en = String(p?.nameEn || '').toLowerCase();
  const te = String(p?.nameTe || '').toLowerCase();
  const cat = String(p?.cat || p?.cuisineCat || '').toLowerCase();
  const desc = String(p?.desc || '').toLowerCase();
  return terms.some((t) => en.includes(t) || te.includes(t) || cat.includes(t) || desc.includes(t));
};

const DEFAULT_CATEGORIES = [
  { id: 'Vegetables', labelEn: 'Vegetables', labelTe: 'కూరగాయలు', isDailyEssential: true, img: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=200&q=80' },
  { id: 'Fruits', labelEn: 'Fruits', labelTe: 'పండ్లు', isDailyEssential: true, img: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=200&q=80' },
  { id: 'Leafy Greens', labelEn: 'Leafy Greens', labelTe: 'ఆకుకూరలు', isDailyEssential: false, img: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=200&q=80' },
  { id: 'Dairy products', labelEn: 'Dairy products', labelTe: 'పాల ఉత్పత్తులు', isDailyEssential: true, img: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=200&q=80' },
  { id: 'Staples, Pulses & Spices', labelEn: 'Staples, Pulses & Spices', labelTe: 'పప్పు ధాన్యాలు & మసాలా దినుసులు', isDailyEssential: true, img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=200&q=80' },
  { id: 'Snacks & Savouries, Biscuits', labelEn: 'Snacks & Savouries, Biscuits', labelTe: 'స్నాక్స్, కారప్పూస & బిస్కెట్లు', isDailyEssential: false, img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=200&q=80' },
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
  { id: 'cat_sps_1', nameEn: 'Pigeon Pea (Toor Dal)', nameTe: 'కందిపప్పు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Kg', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_2', nameEn: 'Black Gram (Urad Dal)', nameTe: 'మినపప్పు (పొట్టు / గుండు)', cat: 'Staples, Pulses & Spices', defaultUnit: 'Kg', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_3', nameEn: 'Split Bengal Gram (Chana Dal)', nameTe: 'శనగపప్పు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Kg', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_4', nameEn: 'Chickpeas (Kabuli Chana)', nameTe: 'తెల్ల శనగలు / కాబూలీ శనగలు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Kg', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_5', nameEn: 'Black Chickpeas (Kala Chana)', nameTe: 'నల్ల శనగలు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Kg', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_6', nameEn: 'Green Gram (Moong Dal)', nameTe: 'పెసరపప్పు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Kg', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_7', nameEn: 'Whole Green Gram', nameTe: 'పెసలు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Kg', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_8', nameEn: 'Red Lentils (Masoor Dal)', nameTe: 'ఎర్ర కందిపప్పు / మైసూర్ పప్పు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Kg', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_9', nameEn: 'Horse Gram', nameTe: 'ఉలవలు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Kg', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_10', nameEn: 'Cowpea / Black-eyed Pea', nameTe: 'అలసందలు / బొబ్బర్లు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Kg', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_11', nameEn: 'Kidney Beans (Rajma)', nameTe: 'రాజ్మా', cat: 'Staples, Pulses & Spices', defaultUnit: 'Kg', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_12', nameEn: 'Green Peas (Dried)', nameTe: 'ఎండు బఠానీలు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Kg', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_13', nameEn: 'Peanuts / Groundnuts', nameTe: 'వేరుశనగలు / పల్లీలు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Kg', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_14', nameEn: 'Turmeric Powder', nameTe: 'పసుపు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_15', nameEn: 'Red Chilli Powder', nameTe: 'కారం పొడి', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_16', nameEn: 'Dried Red Chillies', nameTe: 'ఎండు మిరపకాయలు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_17', nameEn: 'Coriander Seeds', nameTe: 'ధనియాలు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_18', nameEn: 'Coriander Powder', nameTe: 'ధనియాల పొడి', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_19', nameEn: 'Cumin Seeds', nameTe: 'జీలకర్ర', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_20', nameEn: 'Mustard Seeds', nameTe: 'ఆవాలు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_21', nameEn: 'Fenugreek Seeds', nameTe: 'మెంతులు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_22', nameEn: 'Black Pepper', nameTe: 'మిరియాలు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_23', nameEn: 'Cloves', nameTe: 'లవంగాలు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_24', nameEn: 'Cinnamon', nameTe: 'దాల్చిన చెక్క', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_25', nameEn: 'Cardamom (Green)', nameTe: 'యాలకులు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_26', nameEn: 'Black Cardamom', nameTe: 'నల్ల యాలకులు / పెద్ద యాలకులు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_27', nameEn: 'Bay Leaf', nameTe: 'బిర్యానీ ఆకు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_28', nameEn: 'Star Anise', nameTe: 'అనాస పువ్వు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_29', nameEn: 'Nutmeg', nameTe: 'జాజికాయ', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_30', nameEn: 'Mace', nameTe: 'జాపత్రి', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_31', nameEn: 'Poppy Seeds', nameTe: 'గసగసాలు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_32', nameEn: 'Fennel Seeds', nameTe: 'సోంపు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_33', nameEn: 'Carom Seeds (Ajwain)', nameTe: 'వాము', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_34', nameEn: 'Asafoetida (Hing)', nameTe: 'ఇంగువ', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_35', nameEn: 'Sesame Seeds', nameTe: 'నువ్వులు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_36', nameEn: 'Dry Ginger', nameTe: 'సొంఠి', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_37', nameEn: 'Dry Coconut (Copra)', nameTe: 'ఎండు కొబ్బరి', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_38', nameEn: 'Saffron', nameTe: 'కుంకుమపువ్వు', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_39', nameEn: 'Garlic', nameTe: 'వెల్లుల్లి', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_sps_40', nameEn: 'Ginger', nameTe: 'అల్లం', cat: 'Staples, Pulses & Spices', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_1', nameEn: 'Potato Chips', nameTe: 'బంగాళాదుంప చిప్స్', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_2', nameEn: 'Banana Chips', nameTe: 'అరటికాయ చిప్స్', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_3', nameEn: 'Mixture / Namkeen', nameTe: 'మిక్చర్ / కారప్పూస', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_4', nameEn: 'Murukku / Chakli', nameTe: 'మురుకులు / జంతికలు', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_5', nameEn: 'Boondi (Spicy / Sweet)', nameTe: 'బూందీ (కారం / తీపి)', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_6', nameEn: 'Roasted Peanuts / Masala Peanuts', nameTe: 'వేయించిన పల్లీలు / మసాలా పల్లీలు', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_7', nameEn: 'Popcorn', nameTe: 'పాప్\u200cకార్న్ (మొక్కజొన్న పేలాలు)', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_8', nameEn: 'Corn Flakes / Chivda', nameTe: 'మొక్కజొన్న అటుకులు / మిక్చర్', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_9', nameEn: 'Samosa', nameTe: 'సమోసా', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_10', nameEn: 'Puff (Veg / Egg / Chicken)', nameTe: 'పఫ్ (వెజ్ / ఎగ్ / చికెన్)', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_11', nameEn: 'Bhujia / Sev', nameTe: 'భుజియా / సన్న కారప్పూస', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_12', nameEn: 'Khakhra', nameTe: 'ఖాక్రా', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_13', nameEn: 'Nachos / Tortilla Chips', nameTe: 'నాచోస్', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_14', nameEn: 'Puffed Rice / Murmura', nameTe: 'మరమరాలు / బొరుగులు', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_15', nameEn: 'Fox Nuts (Makhana)', nameTe: 'మఖానా (తామర గింజలు)', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_16', nameEn: 'Dry Fruits & Nuts', nameTe: 'డ్రై ఫ్రూట్స్ మరియు నట్స్', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_17', nameEn: 'Chikki (Peanut / Sesame)', nameTe: 'పల్లీ పట్టీ / నువ్వుల ఉండలు', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_18', nameEn: 'Instant Noodles', nameTe: 'ఇన్\u200cస్టంట్ నూడుల్స్', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_19', nameEn: 'Pasta / Macaroni', nameTe: 'పాస్తా / మాకరోనీ', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_20', nameEn: 'Cream Biscuits', nameTe: 'క్రీమ్ బిస్కెట్లు', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_21', nameEn: 'Marie Biscuits', nameTe: 'మేరీ బిస్కెట్లు', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_22', nameEn: 'Glucose Biscuits', nameTe: 'గ్లూకోజ్ బిస్కెట్లు', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_23', nameEn: 'Salt / Cracker Biscuits', nameTe: 'ఉప్పు బిస్కెట్లు (సాల్ట్ బిస్కెట్లు)', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_24', nameEn: 'Digestive / Oats Biscuits', nameTe: 'డైజెస్టివ్ / ఓట్స్ బిస్కెట్లు', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_25', nameEn: 'Chocolate Chip Cookies', nameTe: 'చాక్లెట్ చిప్ కుకీస్', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_26', nameEn: 'Butter Cookies', nameTe: 'బటర్ కుకీస్', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_27', nameEn: 'Osmania Biscuits', nameTe: 'ఉస్మానియా బిస్కెట్లు', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_28', nameEn: 'Fruit / Tutti Frutti Biscuits', nameTe: 'ఫ్రూట్ బిస్కెట్లు', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_29', nameEn: 'Coconut Biscuits', nameTe: 'కొబ్బరి బిస్కెట్లు', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_30', nameEn: 'Cashew / Almond Biscuits', nameTe: 'జీడిపప్పు / బాదం బిస్కెట్లు', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_31', nameEn: 'Wafer Biscuits', nameTe: 'వేఫర్ బిస్కెట్లు', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_32', nameEn: 'Rusk / Toast', nameTe: 'రస్క్ / టోస్ట్', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_33', nameEn: 'Bread / Bun', nameTe: 'బ్రెడ్ / బన్', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_34', nameEn: 'Cupcakes / Muffins', nameTe: 'కప్ కేకులు / మఫిన్స్', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_35', nameEn: 'Plum Cake / Sponge Cake', nameTe: 'ప్లమ్ కేక్ / స్పాంజ్ కేక్', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
  { id: 'cat_ssb_36', nameEn: 'Brownies', nameTe: 'బ్రౌనీస్', cat: 'Snacks & Savouries, Biscuits', defaultUnit: 'Grams', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80' },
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
  { id: 'p_sps_1', postedByRole: 'wholesale', farmerId: 'u_ws_1', farmerName: 'Nellore Heritage Wholesale Mills • Stonehousepet', sellerLat: 14.4510, sellerLng: 79.9910, distanceKm: 6, nameEn: 'Pigeon Pea (Toor Dal)', nameTe: 'కందిపప్పు', cat: 'Staples, Pulses & Spices', quality: 'Grade A', unit: 'Kg', packLabel: '1 Kg', mrp: 185, retailPrice: 158, farmerDirectPrice: 140, wholesalePrice: 148, minWholesaleQty: 15, stockKg: 600, inStock: true, desc: 'Unpolished farm-fresh Toor Dal (కందిపప్పు) cleaned and sorted.', availableFrom: 'Available Now', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=500&q=80' },
  { id: 'p_sps_2', postedByRole: 'wholesale', farmerId: 'u_ws_1', farmerName: 'Nellore Heritage Wholesale Mills • Stonehousepet', sellerLat: 14.4510, sellerLng: 79.9910, distanceKm: 6, nameEn: 'Black Gram (Urad Dal)', nameTe: 'మినపప్పు (పొట్టు / గుండు)', cat: 'Staples, Pulses & Spices', quality: 'Grade A', unit: 'Kg', packLabel: '1 Kg', mrp: 165, retailPrice: 142, farmerDirectPrice: 125, wholesalePrice: 132, minWholesaleQty: 15, stockKg: 500, inStock: true, desc: 'Premium white whole & split Urad Dal ideal for soft idli & dosa batter.', availableFrom: 'Available Now', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=500&q=80' },
  { id: 'p_sps_3', postedByRole: 'farmer', farmerId: 'u_farm_1', farmerName: 'Ramaiah Farm • Kovur, Nellore', sellerLat: 14.4920, sellerLng: 79.9850, distanceKm: 10, nameEn: 'Turmeric Powder & Red Chilli Powder Combo', nameTe: 'పసుపు & కారం పొడి', cat: 'Staples, Pulses & Spices', quality: 'Organic', unit: 'Grams', packLabel: '500 Grams', mrp: 220, retailPrice: 175, farmerDirectPrice: 150, wholesalePrice: 160, minWholesaleQty: 10, stockKg: 250, inStock: true, desc: 'Sun-dried Guntur chilli powder and high-curcumin farm turmeric powder.', availableFrom: 'Available Now', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=500&q=80' },
  { id: 'p_ssb_1', postedByRole: 'retail', farmerId: 'u_ret_1', farmerName: 'Sri Lakshmi Fresh Mart • Magunta Layout, Nellore', sellerLat: 14.4426, sellerLng: 79.9865, distanceKm: 4, nameEn: 'Murukku / Chakli & Mixture Pack', nameTe: 'మురుకులు / జంతికలు & మిక్చర్', cat: 'Snacks & Savouries, Biscuits', quality: 'Grade A', unit: 'Grams', packLabel: '500 Grams', mrp: 140, retailPrice: 115, farmerDirectPrice: 95, wholesalePrice: 102, minWholesaleQty: 12, stockKg: 200, inStock: true, desc: 'Crunchy traditional Nellore murukku, chakli & spicy mixture.', availableFrom: 'Available Now', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=500&q=80' },
  { id: 'p_ssb_2', postedByRole: 'retail', farmerId: 'u_ret_1', farmerName: 'Sri Lakshmi Fresh Mart • Magunta Layout, Nellore', sellerLat: 14.4426, sellerLng: 79.9865, distanceKm: 4, nameEn: 'Osmania & Cashew Almond Biscuits Box', nameTe: 'ఉస్మానియా & జీడిపప్పు / బాదం బిస్కెట్లు', cat: 'Snacks & Savouries, Biscuits', quality: 'Grade A', unit: 'Grams', packLabel: '400 Grams', mrp: 130, retailPrice: 105, farmerDirectPrice: 88, wholesalePrice: 94, minWholesaleQty: 12, stockKg: 180, inStock: true, desc: 'Freshly baked tea-time Osmania biscuits and roasted cashew-almond cookies.', availableFrom: 'Available Now', img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=500&q=80' },
];

const INITIAL_FOOD_MENU_ITEMS = [
  { id: 'fd_1', postedByRole: 'restaurant', restaurantId: 'u_rest_1', restaurantName: 'Nellore Grand Tiffins • Magunta Layout, Nellore', sellerLat: 14.4426, sellerLng: 79.9865, distanceKm: 3.5, nameEn: 'Ghee Karam Dosa (2 Pcs)', nameTe: 'నెయ్యి కారం దోశ', cuisineCat: 'Tiffins', foodType: 'Veg', prepMins: 15, unit: 'Plate', packLabel: '1 Plate', mrp: 95, price: 75, retailPrice: 75, inStock: true, desc: 'Hot crispy Nellore ghee karam dosa served with coconut chutney & sambar.', img: 'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=500&q=80' },
  { id: 'fd_2', postedByRole: 'restaurant', restaurantId: 'u_rest_1', restaurantName: 'Nellore Grand Tiffins • Magunta Layout, Nellore', sellerLat: 14.4426, sellerLng: 79.9865, distanceKm: 3.5, nameEn: 'Idli Vada Sambar Combo', nameTe: 'ఇడ్లీ వడ సాంబార్', cuisineCat: 'Tiffins', foodType: 'Veg', prepMins: 10, unit: 'Plate', packLabel: '1 Plate', mrp: 75, price: 60, retailPrice: 60, inStock: true, desc: 'Soft steamed idlis and crisp medu vada with hot Nellore sambar.', img: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=500&q=80' },
  { id: 'fd_3', postedByRole: 'restaurant', restaurantId: 'u_rest_2', restaurantName: 'Penna Spice Biryani House • Dargamitta, Nellore', sellerLat: 14.4385, sellerLng: 79.9810, distanceKm: 4.2, nameEn: 'Nellore Chicken Dum Biryani', nameTe: 'నెల్లూరు చికెన్ దమ్ బిర్యానీ', cuisineCat: 'Biryani', foodType: 'Non-Veg', prepMins: 25, unit: 'Pack', packLabel: 'Full Pack', mrp: 250, price: 210, retailPrice: 210, inStock: true, desc: 'Aromatic spice-rich Nellore style chicken dum biryani with raita & salna.', img: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=500&q=80' },
  { id: 'fd_4', postedByRole: 'restaurant', restaurantId: 'u_rest_2', restaurantName: 'Penna Spice Biryani House • Dargamitta, Nellore', sellerLat: 14.4385, sellerLng: 79.9810, distanceKm: 4.2, nameEn: 'Andhra Full Meals', nameTe: 'ఆంధ్ర ఫుల్ మీల్స్', cuisineCat: 'Meals', foodType: 'Veg', prepMins: 15, unit: 'Meal', packLabel: '1 Meal', mrp: 140, price: 120, retailPrice: 120, inStock: true, desc: 'Steamed rice, pappu, sambar, pulusu, curd, fry & papad.', img: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=500&q=80' },
  { id: 'fd_5', postedByRole: 'restaurant', restaurantId: 'u_rest_3', restaurantName: 'Nellore Mirchi & Samosa Corner • Trunk Road, Nellore', sellerLat: 14.4460, sellerLng: 79.9840, distanceKm: 2.8, nameEn: 'Hot Onion Samosa & Mirchi Bajji (4 Pcs)', nameTe: 'ఉల్లి సమోసా & మిర్చి బజ్జీ', cuisineCat: 'Snacks', foodType: 'Veg', prepMins: 12, unit: 'Plate', packLabel: '1 Plate', mrp: 65, price: 50, retailPrice: 50, inStock: true, desc: 'Crispy evening Nellore street-style onion samosas & stuffed mirchi bajji.', img: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=500&q=80' },
];

const DEFAULT_RESTAURANT_MENU_SECTIONS = [
  'Recommended for you',
  'Tiffins',
  'Meals',
  'Biryani',
  'Biryani Special',
  'Starters',
  'Non-veg Starters',
  'Veg Starters',
  'Seafood Starters (Fish)',
  'Seafood Starters (Prawns)',
  'Main Course',
  'Chinese Rice & Noodles',
  'Soups',
  'Kabab',
  'Roti',
  'Snacks',
  'Combo',
  'Party Combo',
  'Desserts',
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

// Helper: Check if a product is Farmer-published Milk (excluded from low stock alerts)
const isFarmerMilkProduct = (p) => {
  if (!p) return false;
  const role = String(p.postedByRole || '').toLowerCase();
  const txt = `${p.nameEn || ''} ${p.nameTe || ''} ${p.cat || ''}`.toLowerCase();
  const isMilk = ['milk', 'buffalo milk', 'cow milk', 'పాలు', 'గేదె పాలు'].some((k) => txt.includes(k));
  return role === 'farmer' && isMilk;
};

// Helper: Determine effective low-stock alert threshold for a product
const getProductLowStockThreshold = (p) => {
  if (isFarmerMilkProduct(p)) return 0; // No low stock alert for farmer milk
  if (p?.lowStockAlertQty !== undefined && p?.lowStockAlertQty !== null && p?.lowStockAlertQty !== '') {
    const custom = Number(p.lowStockAlertQty);
    if (!Number.isNaN(custom) && custom >= 0) return custom;
  }
  const unitLow = String(p?.unit || 'Kg').toLowerCase();
  if (unitLow.includes('litre') || unitLow === 'l') return 5;
  return 15;
};

// Helper: Check if a product is currently in Low Stock Alert state
const isProductLowStock = (p) => {
  if (!p || isFarmerMilkProduct(p)) return false;
  const thr = getProductLowStockThreshold(p);
  if (thr <= 0) return false;
  return Number(p.stockKg || 0) <= thr;
};

// Helper: Check if an ordered item is fresh produce (Fruits / Vegetables / Leafy Greens — no barcode)
const isFreshProduceItem = (itemName = '', catName = '') => {
  const combined = `${itemName} ${catName}`.toLowerCase();
  const produceKeys = [
    'tomato', 'onion', 'potato', 'spinach', 'palakura', 'mango', 'banana', 'brinjal', 'okra',
    'carrot', 'chilli', 'chillies', 'greens', 'leafy', 'fruit', 'vegetable', 'pomegranate',
    'apple', 'orange', 'lemon', 'cucumber', 'cabbage', 'cauliflower', 'garlic', 'ginger',
    'coriander', 'mint', 'gongura', 'drumstick', 'beans', 'peas', 'beetroot', 'radish',
    'టమాటా', 'ఉల్లి', 'బంగాళాదుంప', 'పాలకూర', 'మామిడి', 'అరటి', 'వంకాయ', 'బెండకాయ', 'కూరగాయలు', 'పండ్లు', 'ఆకుకూరలు'
  ];
  return produceKeys.some((k) => combined.includes(k));
};

// Helper: Parse Expiry / Best Before / Use By date from OCR text and compare with today's date
const parseExpiryDateFromText = (rawText = '') => {
  if (!rawText) return null;
  const text = String(rawText).toUpperCase().replace(/\s+/g, ' ');
  const monthMap = {
    JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5,
    JUL: 6, AUG: 7, SEP: 8, SEPT: 8, OCT: 9, NOV: 10, DEC: 11,
  };

  // Prioritize dates appearing right after EXP / BEST BEFORE / USE BY keywords
  const expContext = text.match(/(?:EXP|EXPIRY|EXPIRED|USE BY|BEST BEFORE|BB)[\s.:/-]*([0-9A-Z/\-. ]{4,18})/i);
  const searchPool = expContext ? `${expContext[1]} ${text}` : text;

  // Pattern 1: DD/MM/YYYY or DD-MM-YYYY or DD.MM.YY
  const dmy = searchPool.match(/\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](20\d{2}|\d{2})\b/);
  if (dmy) {
    const dd = Number(dmy[1]);
    const mm = Number(dmy[2]) - 1;
    const yy = Number(dmy[3].length === 2 ? `20${dmy[3]}` : dmy[3]);
    if (dd >= 1 && dd <= 31 && mm >= 0 && mm <= 11 && yy >= 2020 && yy <= 2035) {
      return { dateObj: new Date(yy, mm, dd, 23, 59, 59), rawStr: `${String(dd).padStart(2, '0')}/${String(mm + 1).padStart(2, '0')}/${yy}` };
    }
  }

  // Pattern 2: MM/YYYY or MM-YY (e.g., 12/2026)
  const my = searchPool.match(/\b(0?[1-9]|1[0-2])[\/\-.](20\d{2}|2[4-9]|3[0-5])\b/);
  if (my) {
    const mm = Number(my[1]) - 1;
    const yy = Number(my[2].length === 2 ? `20${my[2]}` : my[2]);
    // End of that month
    return { dateObj: new Date(yy, mm + 1, 0, 23, 59, 59), rawStr: `${String(mm + 1).padStart(2, '0')}/${yy}` };
  }

  // Pattern 3: MMM YYYY (e.g., DEC 2026 or NOV 26)
  const mmmY = searchPool.match(/\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEPT?|OCT|NOV|DEC)[A-Z]*[\s\-\/.,]*(20\d{2}|2[4-9]|3[0-5])\b/);
  if (mmmY) {
    const mm = monthMap[mmmY[1].slice(0, 3)];
    const yy = Number(mmmY[2].length === 2 ? `20${mmmY[2]}` : mmmY[2]);
    if (mm !== undefined) {
      return { dateObj: new Date(yy, mm + 1, 0, 23, 59, 59), rawStr: `${mmmY[1].slice(0, 3)} ${yy}` };
    }
  }

  return null;
};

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

        const tileUrl = MAPPLS_STATIC_KEY
          ? `https://apis.mappls.com/advancedmaps/v1/${encodeURIComponent(MAPPLS_STATIC_KEY)}/still_map_tile/{z}/{x}/{y}.png`
          : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
        const baseLayer = L.tileLayer(tileUrl, {
          maxZoom: 19,
          attribution: MAPPLS_STATIC_KEY ? '© Mappls MapmyIndia' : '© OpenStreetMap',
        }).addTo(map);
        if (MAPPLS_STATIC_KEY) {
          let fallbackDone = false;
          baseLayer.on('tileerror', () => {
            if (fallbackDone) return;
            fallbackDone = true;
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
              maxZoom: 19,
              attribution: '© OpenStreetMap',
            }).addTo(map);
          });
        }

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

const MapplsInteractivePinMap = ({ lat, lng, onSelectCoords }) => {
  const containerRef = useRef(null);
  const mapObjRef = useRef(null);
  const markerObjRef = useRef(null);
  const sdkLoadedRef = useRef(false);

  useEffect(() => {
    const numLat = Number(lat) || 14.4426;
    const numLng = Number(lng) || 79.9865;
    let cancelled = false;

    const initLeafletMappls = () => {
      const L = window.L;
      if (!L || !containerRef.current || cancelled) return false;

      if (!mapObjRef.current) {
        const m = L.map(containerRef.current, {
          zoomControl: true,
          attributionControl: false,
        }).setView([numLat, numLng], 17);

        const primaryTileUrl = MAPPLS_STATIC_KEY
          ? `https://apis.mappls.com/advancedmaps/v1/${encodeURIComponent(MAPPLS_STATIC_KEY)}/still_map_tile/{z}/{x}/{y}.png`
          : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

        const layer = L.tileLayer(primaryTileUrl, { maxZoom: 19 }).addTo(m);
        if (MAPPLS_STATIC_KEY) {
          let switched = false;
          layer.on('tileerror', () => {
            if (switched) return;
            switched = true;
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(m);
          });
        }

        const pinIcon = L.divIcon({
          className: 'rythu-mappls-pin',
          html: `<div style="width:36px;height:36px;border-radius:50%;background:#15803D;border:3px solid #ffffff;box-shadow:0 4px 12px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;color:#fff;font-size:18px;">📍</div>`,
          iconSize: [36, 36],
          iconAnchor: [18, 34],
        });

        const mk = L.marker([numLat, numLng], { icon: pinIcon, draggable: true }).addTo(m);
        mk.on('dragend', () => {
          const pos = mk.getLatLng();
          if (onSelectCoords) {
            onSelectCoords(Number(pos.lat.toFixed(5)), Number(pos.lng.toFixed(5)));
          }
        });

        m.on('click', (e) => {
          const cLat = Number(e.latlng.lat.toFixed(5));
          const cLng = Number(e.latlng.lng.toFixed(5));
          mk.setLatLng([cLat, cLng]);
          if (onSelectCoords) onSelectCoords(cLat, cLng);
        });

        mapObjRef.current = m;
        markerObjRef.current = mk;
      } else {
        mapObjRef.current.setView([numLat, numLng], mapObjRef.current.getZoom() || 17);
        if (markerObjRef.current) {
          markerObjRef.current.setLatLng([numLat, numLng]);
        }
      }
      return true;
    };

    const tryNativeMapplsSdk = () => {
      if (!MAPPLS_STATIC_KEY || sdkLoadedRef.current || !containerRef.current) return false;
      if (window.mappls && typeof window.mappls.Map === 'function') {
        try {
          if (!mapObjRef.current) {
            containerRef.current.innerHTML = '';
            const mSdk = new window.mappls.Map(containerRef.current, {
              center: [numLat, numLng],
              zoom: 17,
              zoomControl: true,
            });
            const mkSdk = new window.mappls.Marker({
              map: mSdk,
              position: { lat: numLat, lng: numLng },
              draggable: true,
            });
            if (mkSdk && typeof mkSdk.addListener === 'function') {
              mkSdk.addListener('dragend', () => {
                const p = mkSdk.getPosition ? mkSdk.getPosition() : null;
                if (p && onSelectCoords) {
                  onSelectCoords(Number(Number(p.lat).toFixed(5)), Number(Number(p.lng).toFixed(5)));
                }
              });
            }
            mapObjRef.current = mSdk;
            markerObjRef.current = mkSdk;
            sdkLoadedRef.current = true;
          } else if (typeof mapObjRef.current.setCenter === 'function') {
            mapObjRef.current.setCenter([numLat, numLng]);
            if (markerObjRef.current && typeof markerObjRef.current.setPosition === 'function') {
              markerObjRef.current.setPosition({ lat: numLat, lng: numLng });
            }
          }
          return true;
        } catch {
          return false;
        }
      }
      return false;
    };

    if (MAPPLS_STATIC_KEY && !document.getElementById('rythu-mappls-web-sdk')) {
      const sdkScript = document.createElement('script');
      sdkScript.id = 'rythu-mappls-web-sdk';
      sdkScript.src = `https://apis.mappls.com/advancedmaps/api/${encodeURIComponent(MAPPLS_STATIC_KEY)}/map_sdk?layer=vector&v=3.0`;
      sdkScript.async = true;
      sdkScript.onload = () => {
        if (!cancelled && !sdkLoadedRef.current && window.mappls && typeof window.mappls.Map === 'function') {
          if (mapObjRef.current && typeof mapObjRef.current.remove === 'function') {
            try { mapObjRef.current.remove(); } catch {}
            mapObjRef.current = null;
            markerObjRef.current = null;
          }
          tryNativeMapplsSdk();
        }
      };
      document.head.appendChild(sdkScript);
    }

    if (!tryNativeMapplsSdk()) {
      if (!initLeafletMappls()) {
        const t = setInterval(() => {
          if (tryNativeMapplsSdk() || initLeafletMappls()) clearInterval(t);
        }, 250);
        return () => {
          cancelled = true;
          clearInterval(t);
        };
      }
    }

    return () => {
      cancelled = true;
    };
  }, [lat, lng]);

  useEffect(() => {
    return () => {
      if (mapObjRef.current && typeof mapObjRef.current.remove === 'function') {
        try { mapObjRef.current.remove(); } catch {}
      }
      mapObjRef.current = null;
      markerObjRef.current = null;
      sdkLoadedRef.current = false;
    };
  }, []);

  return (
    <div className="relative w-full h-72 bg-emerald-50">
      <div ref={containerRef} style={{ width: '100%', height: '288px', zIndex: 1 }} />
      <span
        style={{ zIndex: 500 }}
        className="absolute top-2.5 left-2.5 bg-white/95 text-[#0F5132] border border-emerald-200 text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow flex items-center space-x-1"
      >
        <span>🇮🇳 Mappls India Map</span>
      </span>
    </div>
  );
};

const GOOGLE_MAPS_API_KEY =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_GOOGLE_MAPS_API_KEY) ||
  (typeof window !== 'undefined' && window.RYTHU_GOOGLE_MAPS_API_KEY) ||
  '';

const MAPPLS_STATIC_KEY =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_MAPPLS_STATIC_KEY) ||
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_MAPPLS_REST_KEY) ||
  (typeof window !== 'undefined' && window.RYTHU_MAPPLS_STATIC_KEY) ||
  '';

const MAPPLS_CACHE_STORAGE_KEY = 'rythu_mappls_geo_cache_v1';

function readMapplsCachedLocation(lat, lng) {
  try {
    const raw = localStorage.getItem(MAPPLS_CACHE_STORAGE_KEY);
    if (!raw) return null;
    const cacheList = JSON.parse(raw);
    if (!Array.isArray(cacheList)) return null;
    for (const entry of cacheList) {
      const distMeters = Math.round(calculateAccurateDistanceKm(lat, lng, entry.lat, entry.lng) * 1000);
      if (distMeters <= 35 && entry.details && entry.details.buildingName) {
        return entry.details;
      }
    }
  } catch {}
  return null;
}

function writeMapplsCachedLocation(lat, lng, details) {
  try {
    const raw = localStorage.getItem(MAPPLS_CACHE_STORAGE_KEY);
    const cacheList = raw ? JSON.parse(raw) : [];
    const filtered = Array.isArray(cacheList) ? cacheList.slice(0, 29) : [];
    filtered.unshift({ lat, lng, details, savedAt: Date.now() });
    localStorage.setItem(MAPPLS_CACHE_STORAGE_KEY, JSON.stringify(filtered));
  } catch {}
}

const PROPRIETARY_BUILDING_POI_DB = [
  // Nellore District Buildings, Apartments & Commercial Complexes
  { name: 'Magunta Towers', area: 'Magunta Layout', city: 'Nellore', pin: '524003', lat: 14.4426, lng: 79.9865 },
  { name: 'Penna Residency Apartments', area: 'Dargamitta', city: 'Nellore', pin: '524003', lat: 14.4385, lng: 79.9810 },
  { name: 'Vedayapalem Arcade & Enclave', area: 'Vedayapalem Main Road', city: 'Nellore', pin: '524004', lat: 14.4285, lng: 79.9692 },
  { name: 'Stonehousepet Heritage Complex', area: 'Stonehousepet', city: 'Nellore', pin: '524002', lat: 14.4510, lng: 79.9910 },
  { name: 'Kovur Green Meadows', area: 'Kovur', city: 'Nellore', pin: '524137', lat: 14.4920, lng: 79.9850 },
  // Hyderabad / Telangana Sample Apartments & Towers (e.g. Masjid Banda / Kondapur / Gachibowli)
  { name: 'Aparna HillPark Apartments', area: 'Masjid Banda', city: 'Hyderabad', pin: '500084', lat: 17.4795, lng: 78.3480 },
  { name: 'My Home Avatar / Masjid Banda Enclave', area: 'Ravi Colony, Masjid Banda', city: 'Hyderabad', pin: '500084', lat: 17.4820, lng: 78.3510 },
  { name: 'Botanical Garden Enclave', area: 'Kondapur', city: 'Hyderabad', pin: '500084', lat: 17.4650, lng: 78.3560 },
];

function findProprietaryBuildingMatch(lat, lng) {
  let best = null;
  let minMeters = Infinity;
  for (const entry of PROPRIETARY_BUILDING_POI_DB) {
    const dMeters = Math.round(calculateAccurateDistanceKm(lat, lng, entry.lat, entry.lng) * 1000);
    if (dMeters <= 250 && dMeters < minMeters) {
      minMeters = dMeters;
      best = { ...entry, distanceMeters: dMeters };
    }
  }
  return best;
}

// Multi-Provider Geocoder: Google Maps Geocoding + Google Places Nearby + Proprietary POI DB + Overpass + Nominatim
async function resolveRichLocationDetails(lat, lng) {
  const numLat = Number(lat);
  const numLng = Number(lng);
  let buildingOrApartment = '';
  let roadOrStreet = '';
  let subLocality = '';
  let cityOrTown = '';
  let districtName = '';
  let stateName = '';
  let pinCodeStr = '';
  let fullFormattedAddress = '';

  // 0. Check Local Cache first (avoids extra API calls when re-checking same spot)
  const cachedHit = readMapplsCachedLocation(numLat, numLng);
  if (cachedHit) {
    return cachedHit;
  }

  // 1. Check Proprietary Building / Apartment POI Database first
  const propMatch = findProprietaryBuildingMatch(numLat, numLng);
  if (propMatch) {
    buildingOrApartment = propMatch.name;
    roadOrStreet = propMatch.area;
    subLocality = propMatch.area;
    cityOrTown = propMatch.city;
    pinCodeStr = propMatch.pin;
  }

  // 1B. Mappls (MapmyIndia) Reverse Geocoding + Nearby Building/Apartment POI using Static Key
  if (MAPPLS_STATIC_KEY) {
    const applyMapplsPayload = (mpData) => {
      const r =
        (Array.isArray(mpData?.results) ? mpData.results[0] : mpData?.results) ||
        (Array.isArray(mpData?.data) ? mpData.data[0] : mpData?.data) ||
        mpData?.result ||
        {};
      const rawBldg =
        r.houseName ||
        r.building ||
        r.buildingName ||
        r.complexName ||
        r.poi ||
        '';
      if (rawBldg && String(rawBldg).trim().toLowerCase() !== 'na') {
        buildingOrApartment = String(rawBldg).trim();
      }
      if (!roadOrStreet && r.street) roadOrStreet = String(r.street).trim();
      if (!subLocality) {
        subLocality = String(r.subSubLocality || r.subLocality || r.locality || r.village || '').trim();
      }
      if (!cityOrTown && (r.city || r.town)) {
        cityOrTown = String(r.city || r.town).trim();
      }
      if (!districtName && r.district) districtName = String(r.district).trim();
      if (!stateName && r.state) stateName = String(r.state).trim();
      if (!pinCodeStr && r.pincode) pinCodeStr = String(r.pincode).trim();
      if (!fullFormattedAddress && r.formatted_address) {
        fullFormattedAddress = String(r.formatted_address).trim();
      }
    };

    try {
      const mpUrl = `https://apis.mappls.com/advancedmaps/v1/${encodeURIComponent(MAPPLS_STATIC_KEY)}/rev_geocode?lat=${numLat}&lng=${numLng}`;
      const mpRes = await fetch(mpUrl);
      if (mpRes.ok) {
        const mpData = await mpRes.json();
        applyMapplsPayload(mpData);
      } else {
        await new Promise((resolve) => {
          const cbName = '__rythuMapplsRevCb_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
          const scriptEl = document.createElement('script');
          const timer = setTimeout(() => {
            try { delete window[cbName]; scriptEl.remove(); } catch {}
            resolve();
          }, 3500);
          window[cbName] = (payload) => {
            clearTimeout(timer);
            try { applyMapplsPayload(payload); delete window[cbName]; scriptEl.remove(); } catch {}
            resolve();
          };
          scriptEl.src = `${mpUrl}&callback=${cbName}`;
          scriptEl.onerror = () => {
            clearTimeout(timer);
            try { delete window[cbName]; scriptEl.remove(); } catch {}
            resolve();
          };
          document.body.appendChild(scriptEl);
        });
      }
    } catch {}

    // Query Mappls Nearby Search with Static Key for nearby apartment / building / residency / complex
    if (!buildingOrApartment) {
      try {
        const nearUrl = `https://apis.mappls.com/advancedmaps/v1/${encodeURIComponent(MAPPLS_STATIC_KEY)}/nearby_search?keywords=apartment,building,residency,towers,enclave,complex&refLocation=${numLat},${numLng}&radius=150`;
        const nearRes = await fetch(nearUrl);
        if (nearRes.ok) {
          const nearData = await nearRes.json();
          const list = Array.isArray(nearData?.suggestedLocations)
            ? nearData.suggestedLocations
            : Array.isArray(nearData?.data)
            ? nearData.data
            : [];
          const topPoi = list[0] || null;
          if (topPoi?.placeName || topPoi?.poi || topPoi?.name) {
            buildingOrApartment = String(topPoi.placeName || topPoi.poi || topPoi.name).trim();
          }
        }
      } catch {}
    }
  }

  // 2. If Google Maps API Key is configured, query Google Geocoding API + Google Places Nearby Search
  if (GOOGLE_MAPS_API_KEY) {
    try {
      const gGeoRes = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${numLat},${numLng}&result_type=premise|street_address|subpremise|neighborhood|route&key=${encodeURIComponent(GOOGLE_MAPS_API_KEY)}`
      );
      if (gGeoRes.ok) {
        const gData = await gGeoRes.json();
        const firstRes = Array.isArray(gData?.results) ? gData.results[0] : null;
        if (firstRes) {
          fullFormattedAddress = String(firstRes.formatted_address || '').trim();
          const comps = Array.isArray(firstRes.address_components) ? firstRes.address_components : [];
          const pickComp = (types) =>
            comps.find((c) => Array.isArray(c.types) && types.some((t) => c.types.includes(t)))?.long_name || '';

          const gPremise = pickComp(['premise', 'subpremise', 'establishment', 'point_of_interest']);
          const gRoute = pickComp(['route']);
          const gSub = pickComp(['sublocality_level_1', 'sublocality', 'neighborhood']);
          const gCity = pickComp(['locality', 'administrative_area_level_2']);
          const gDist = pickComp(['administrative_area_level_2']);
          const gState = pickComp(['administrative_area_level_1']);
          const gPin = pickComp(['postal_code']);

          if (gPremise) buildingOrApartment = gPremise;
          if (gRoute) roadOrStreet = gRoute;
          if (gSub) subLocality = gSub;
          if (gCity) cityOrTown = gCity;
          if (gDist) districtName = gDist;
          if (gState) stateName = gState;
          if (gPin) pinCodeStr = gPin;
        }
      }
    } catch {}

    // Google Places Nearby Search (within 60m) for exact apartment / building / complex name
    if (!buildingOrApartment) {
      try {
        const placesRes = await fetch(
          `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${numLat},${numLng}&radius=60&key=${encodeURIComponent(GOOGLE_MAPS_API_KEY)}`
        );
        if (placesRes.ok) {
          const pData = await placesRes.json();
          const topPlace = (pData?.results || []).find(
            (pl) => pl.name && !(pl.types || []).includes('route')
          );
          if (topPlace?.name) {
            buildingOrApartment = String(topPlace.name).trim();
          }
        }
      } catch {}
    }
  }

  // 3. Overpass POI/Building Lookup (within 75m) as fallback/enrichment
  if (!buildingOrApartment) {
    try {
      const overpassQuery = `[out:json][timeout:6];(node(around:75,${numLat},${numLng})["name"]["building"];way(around:75,${numLat},${numLng})["name"]["building"];relation(around:75,${numLat},${numLng})["name"]["building"];node(around:75,${numLat},${numLng})["name"]["amenity"];way(around:75,${numLat},${numLng})["name"]["landuse"="residential"];);out center 8;`;
      const ovRes = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: 'data=' + encodeURIComponent(overpassQuery),
      });
      if (ovRes.ok) {
        const ovData = await ovRes.json();
        const els = Array.isArray(ovData?.elements) ? ovData.elements : [];
        const bestEl =
          els.find((e) => e.tags && (e.tags['building:name'] || e.tags.name)) || null;
        if (bestEl?.tags) {
          buildingOrApartment = (bestEl.tags['building:name'] || bestEl.tags.name || '').trim();
        }
      }
    } catch {}
  }

  // 4. Nominatim Reverse Geocoding (zoom=18) for road / locality / city / PIN
  if (!fullFormattedAddress || !roadOrStreet || !subLocality) {
    try {
      const nomRes = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${numLat}&lon=${numLng}&zoom=18&addressdetails=1`
      );
      if (nomRes.ok) {
        const nomData = await nomRes.json();
        const addr = nomData?.address || {};
        const candidateBuilding =
          addr.building ||
          addr.apartments ||
          addr.residential ||
          addr.mall ||
          addr.hotel ||
          addr.house_name ||
          addr.amenity ||
          '';
        if (!buildingOrApartment && candidateBuilding) {
          buildingOrApartment = String(candidateBuilding).trim();
        }
        if (!roadOrStreet) {
          roadOrStreet = String(addr.road || addr.pedestrian || addr.footway || addr.street || '').trim();
        }
        if (!subLocality) {
          subLocality = String(
            addr.neighbourhood || addr.suburb || addr.quarter || addr.village || addr.hamlet || ''
          ).trim();
        }
        if (!cityOrTown) {
          cityOrTown = String(addr.city || addr.town || addr.municipality || addr.county || '').trim();
        }
        if (!districtName) {
          districtName = String(addr.state_district || addr.district || cityOrTown || '').trim();
        }
        if (!stateName) {
          stateName = String(addr.state || '').trim();
        }
        if (!pinCodeStr) {
          pinCodeStr = String(addr.postcode || '').trim();
        }
        if (!fullFormattedAddress) {
          fullFormattedAddress = String(nomData?.display_name || '').trim();
        }
      }
    } catch {}
  }

  const titleParts = [];
  if (buildingOrApartment) titleParts.push(buildingOrApartment);
  if (roadOrStreet && roadOrStreet !== buildingOrApartment) titleParts.push(roadOrStreet);
  if (titleParts.length === 0 && subLocality) titleParts.push(subLocality);
  if (titleParts.length === 0 && cityOrTown) titleParts.push(cityOrTown);

  const shortTitle =
    titleParts.slice(0, 2).join(', ') ||
    `Current Location (${numLat.toFixed(4)}, ${numLng.toFixed(4)})`;

  const composedFull =
    fullFormattedAddress ||
    [buildingOrApartment, roadOrStreet, subLocality, cityOrTown, districtName, stateName, pinCodeStr]
      .filter(Boolean)
      .join(', ') ||
    `Lat ${numLat.toFixed(5)}, Lng ${numLng.toFixed(5)}`;

  const finalResult = {
    title: shortTitle,
    fullAddress: composedFull,
    buildingName: buildingOrApartment,
    roadName: roadOrStreet,
    locality: subLocality,
    city: cityOrTown,
    district: districtName,
    state: stateName,
    pinCode: pinCodeStr,
  };
  writeMapplsCachedLocation(numLat, numLng, finalResult);
  return finalResult;
}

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

class RythuErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errMsg: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, errMsg: error?.message || 'Unexpected app error' };
  }
  componentDidCatch(error) {
    try { console.error('RythuBasket ErrorBoundary:', error); } catch {}
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F7F5] flex items-center justify-center p-5 text-center text-slate-800">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-xl border border-emerald-200 space-y-3 text-xs">
            <h2 className="text-base font-extrabold text-[#0F5132]">Rythu Basket Recovery</h2>
            <p className="text-slate-600 font-semibold">{this.state.errMsg}</p>
            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.removeItem('rythu_active_session_user');
                } catch {}
                this.setState({ hasError: false, errMsg: '' });
                window.location.reload();
              }}
              className="w-full bg-[#15803D] text-white font-extrabold py-3 rounded-2xl shadow"
            >
              Reset Session & Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <RythuErrorBoundary>
      <RythuBasketCoreApp />
    </RythuErrorBoundary>
  );
}

function RythuBasketCoreApp() {
  useEffect(() => {
    const animStyleId = 'rythu-global-role-animations';
    if (!document.getElementById(animStyleId)) {
      const styleEl = document.createElement('style');
      styleEl.id = animStyleId;
      styleEl.textContent = `\n        @keyframes rbFadeSlideUp {\n          from { opacity: 0; transform: translateY(14px) scale(0.985); }\n          to { opacity: 1; transform: translateY(0) scale(1); }}\n        @keyframes rbSoftFloat {\n          0%, 100% { transform: translateY(0px); }\n          50% { transform: translateY(-4px); }}\n        @keyframes rbCardPop {\n          from { opacity: 0; transform: scale(0.96); }\n          to { opacity: 1; transform: scale(1); }}\n        main { animation: rbFadeSlideUp 0.34s cubic-bezier(0.22, 1, 0.36, 1) both; }\n        main > div, main > section, main > form { animation: rbFadeSlideUp 0.38s cubic-bezier(0.22, 1, 0.36, 1) both; }\n        main > div:nth-child(2), main > section:nth-child(2) { animation-delay: 0.04s; }\n        main > div:nth-child(3), main > section:nth-child(3) { animation-delay: 0.08s; }\n        main > div:nth-child(4), main > section:nth-child(4) { animation-delay: 0.12s; }\n        main .grid > button, main .grid > div { animation: rbCardPop 0.35s ease-out both; }\n        main .grid > button:nth-child(2n), main .grid > div:nth-child(2n) { animation-delay: 0.04s; }\n        main .grid > button:nth-child(3n), main .grid > div:nth-child(3n) { animation-delay: 0.08s; }\n        button { transition: transform 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease; }\n        button:active { transform: scale(0.96); }\n        img { transition: transform 0.35s ease; }\n        .rb-pill-tab { display: inline-flex; align-items: center; justify-content: center; border-radius: 9999px; padding: 8px 11px; gap: 0px; transition: all 0.32s cubic-bezier(0.22, 1, 0.36, 1); color: #64748b; background: transparent; white-space: nowrap; }\n        .rb-pill-tab .rb-pill-label { max-width: 0; opacity: 0; overflow: hidden; margin-left: 0; font-size: 11px; font-weight: 800; transition: max-width 0.32s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease, margin-left 0.32s cubic-bezier(0.22, 1, 0.36, 1); }\n        .rb-pill-tab.rb-pill-active { background: linear-gradient(135deg, #15803D 0%, #16A34A 100%); color: #ffffff; padding: 8px 14px; gap: 6px; box-shadow: 0 4px 12px rgba(21, 128, 61, 0.28); }\n        .rb-pill-tab.rb-pill-active .rb-pill-label { max-width: 110px; opacity: 1; margin-left: 2px; }\n      `;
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
    if (!document.getElementById('tesseract-cdn')) {
      const tessJs = document.createElement('script');
      tessJs.id = 'tesseract-cdn';
      tessJs.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
      tessJs.async = true;
      document.head.appendChild(tessJs);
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
      const parsed = saved ? JSON.parse(saved) : null;
      return parsed && typeof parsed === 'object' && parsed.role ? parsed : null;
    } catch {
      return null;
    }
  });

  const [selectedRole, setSelectedRole] = useState(() => {
    try {
      const saved = localStorage.getItem('rythu_active_session_user');
      const parsed = saved ? JSON.parse(saved) : null;
      return parsed && typeof parsed === 'object' ? parsed.role || null : null;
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

  // Sync App Language with User Preferred Language (when switching roles/sessions)
  useEffect(() => {
    if (!currentUser?.preferredLanguage) return;
    const pref = String(currentUser.preferredLanguage).toLowerCase();
    if (pref.startsWith('en')) setLang('en');
    else if (pref.startsWith('te')) setLang('te');
  }, [currentUser?.id, currentUser?.preferredLanguage]);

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

  const doesOrderMatchSeller = useCallback((ord, userObj) => {
    if (!ord || !userObj) return false;
    const stops = ord.pickupStops || [];
    const uId = String(userObj.id || '').trim();
    const uMobile = String(userObj.mobile || '').replace(/\D/g, '');
    const uName = String(userObj.name || '').trim().toLowerCase();
    const uRole = String(userObj.role || '').trim().toLowerCase();

    if (uId && String(ord.sellerId || '').trim() === uId) return true;
    if (uMobile && String(ord.sellerMobile || '').replace(/\D/g, '') === uMobile) return true;

    return stops.some((st) => {
      const stAccId = String(st.acceptedByUserId || '').trim();
      const stSelId = String(st.sellerId || '').trim();
      const stMob = String(st.sellerMobile || '').replace(/\D/g, '');
      const stName = String(st.sellerName || '').trim().toLowerCase();
      const stRole = String(st.sellerRole || '').trim().toLowerCase();

      if (uId && (stAccId === uId || stSelId === uId)) return true;
      if (uMobile && stMob && stMob === uMobile) return true;
      if (uName && stName && (!uRole || stRole === uRole) && (stName.includes(uName) || uName.includes(stName))) {
        return true;
      }
      return false;
    });
  }, []);

  const doesPayoutMatchUser = useCallback((pr, userObj) => {
    if (!pr || !userObj) return false;
    const uId = String(userObj.id || '').trim();
    const uMobile = String(userObj.mobile || '').replace(/\D/g, '');
    const uName = String(userObj.name || '').trim().toLowerCase();

    if (uId && String(pr.sellerId || '').trim() === uId) return true;
    if (uMobile && String(pr.sellerMobile || '').replace(/\D/g, '') === uMobile) return true;
    const pName = String(pr.sellerName || '').trim().toLowerCase();
    if (uName && pName && (pName === uName || pName.includes(uName) || uName.includes(pName))) return true;
    return false;
  }, []);

  const doesOrderMatchCustomer = useCallback((ord, userObj) => {
    if (!ord || !userObj) return false;
    const uId = String(userObj.id || '').trim();
    const uMobile = String(userObj.mobile || '').replace(/\D/g, '');
    if (uId && String(ord.buyerId || '').trim() === uId) return true;
    if (uMobile && String(ord.buyerMobile || '').replace(/\D/g, '') === uMobile) return true;
    return false;
  }, []);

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
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const savedMap = new Map(parsed.map((c) => [c.id, c]));
          const merged = DEFAULT_MASTER_CATALOG.map((def) => savedMap.get(def.id) || def);
          parsed.forEach((p) => {
            if (!merged.some((m) => m.id === p.id)) merged.unshift(p);
          });
          return merged;
        }
      }
      return DEFAULT_MASTER_CATALOG;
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
  const [showAdminSubView, setShowAdminSubView] = useState(false);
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
  const [concernBarcodeValue, setConcernBarcodeValue] = useState('');
  const [concernBarcodeStatus, setConcernBarcodeStatus] = useState('');
  const [concernExpiryScanning, setConcernExpiryScanning] = useState(false);
  const [concernExpiryResult, setConcernExpiryResult] = useState(null); // { isExpired, rawStr, message }
  const [showAiAssistantModal, setShowAiAssistantModal] = useState(false);
  const [aiSelectedLang, setAiSelectedLang] = useState(null); // null | 'Telugu' | 'English' | 'Hindi'
  const [aiQueryInput, setAiQueryInput] = useState('');
  const [aiIsLoading, setAiIsLoading] = useState(false);
  const [martAiMessages, setMartAiMessages] = useState([]);
  const [foodAiMessages, setFoodAiMessages] = useState([]);
  const [showSellerAiModal, setShowSellerAiModal] = useState(false);
  const [sellerAiLang, setSellerAiLang] = useState(null);
  const [sellerAiQuery, setSellerAiQuery] = useState('');
  const [sellerAiLoading, setSellerAiLoading] = useState(false);
  const [sellerAiMessages, setSellerAiMessages] = useState([]);
  const [orderConcerns, setOrderConcerns] = useState(() => {
    try {
      const saved = localStorage.getItem('rythu_cached_concerns_v1');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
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
  const [customerVertical, setCustomerVertical] = useState('mart'); // 'mart' | 'food'
  const aiMessages = customerVertical === 'food' ? foodAiMessages : martAiMessages;
  const setAiMessages = useCallback(
    (updater) => {
      if (customerVertical === 'food') setFoodAiMessages(updater);
      else setMartAiMessages(updater);
    },
    [customerVertical]
  );
  const [foodMenuItems, setFoodMenuItems] = useState(INITIAL_FOOD_MENU_ITEMS);
  const [restTab, setRestTab] = useState('home'); // 'home' | 'menu' | 'orders' | 'profile'
  const [dishNameEn, setDishNameEn] = useState('');
  const [dishNameTe, setDishNameTe] = useState('');
  const [dishFoodType, setDishFoodType] = useState('Veg');
  const [dishCuisineCat, setDishCuisineCat] = useState('Tiffins');
  const [dishPrepMins, setDishPrepMins] = useState('20');
  const [dishPrice, setDishPrice] = useState('120');
  const [dishPortion, setDishPortion] = useState('Full'); // 'Half' | 'Full'
  const [dishAvailSlot, setDishAvailSlot] = useState('Available Now');
  const [restGrocerySubTab, setRestGrocerySubTab] = useState('shop'); // 'shop' | 'orders'
  const [restTrackingGroceryOrder, setRestTrackingGroceryOrder] = useState(null);
  const [foodSearch, setFoodSearch] = useState('');
  const [foodVegFilter, setFoodVegFilter] = useState('All'); // 'All' | 'Veg' | 'Non-Veg'
  const [foodSelectedCat, setFoodSelectedCat] = useState('All'); // 'All' | 'Tiffins' | 'Meals' | 'Biryani'
  const [selectedHotelId, setSelectedHotelId] = useState(null);
  const [hotelMenuSearch, setHotelMenuSearch] = useState('');
  const [customMenuSections, setCustomMenuSections] = useState(() => {
    try {
      const saved = localStorage.getItem('rythu_restaurant_menu_sections');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return DEFAULT_RESTAURANT_MENU_SECTIONS;
  });
  const [isCreatingNewSection, setIsCreatingNewSection] = useState(false);
  const [newSectionNameInput, setNewSectionNameInput] = useState('');
  const [dishRecommended, setDishRecommended] = useState(true);
  const [dishPhotoPreview, setDishPhotoPreview] = useState('');
  const [showRestaurantMenuIndexModal, setShowRestaurantMenuIndexModal] = useState(false);
  const [collapsedMenuSections, setCollapsedMenuSections] = useState({});
  const [restDetailVegFilter, setRestDetailVegFilter] = useState('All');
  const [restOffersList, setRestOffersList] = useState([
    { id: 'ro_1', code: 'TIFFIN20', title: 'Flat ₹20 OFF on Morning Tiffins', minOrder: 99, discount: 20, active: true },
  ]);
  const [newOfferCode, setNewOfferCode] = useState('');
  const [newOfferTitle, setNewOfferTitle] = useState('');
  const [newOfferDiscount, setNewOfferDiscount] = useState('25');
  const [newOfferMinOrder, setNewOfferMinOrder] = useState('149');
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

  // Scratch Card & Orders (Cached in localStorage + Live Firestore Sync)
  const [scratchCard, setScratchCard] = useState(null);
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('rythu_cached_orders_v1');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

// Broadcast Offer Notifications
  const [broadcastOffers, setBroadcastOffers] = useState(() => {
    try {
      const saved = localStorage.getItem('rythu_cached_broadcasts_v1');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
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
  const [fLowStockAlert, setFLowStockAlert] = useState('15');
  const [fUnit, setFUnit] = useState('Kg');
  const [fPrice, setFPrice] = useState('22');
  const [fImg, setFImg] = useState('https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80');
  const [fAvailTime, setFAvailTime] = useState('Available Now');

  // Admin Management Tabs & Form States
  const [adminTab, setAdminTab] = useState('catalogue');
  const [editingCatalogItemId, setEditingCatalogItemId] = useState(null);
  const [adminCatalogFilter, setAdminCatalogFilter] = useState('All');
  const [adminCatalogSearch, setAdminCatalogSearch] = useState('');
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
  const [selectedDeliveryOrderId, setSelectedDeliveryOrderId] = useState(null);
  const [deliverySubScreen, setDeliverySubScreen] = useState('dashboard'); // 'dashboard' | 'newOrderModal' | 'orderDetails' | 'onTheWay' | 'deliverySuccess'
  const [deliverySuccessData, setDeliverySuccessData] = useState(null);
  const [earningsPeriodFilter, setEarningsPeriodFilter] = useState('today'); // 'today' | 'week' | 'month'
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
  const [payoutRecords, setPayoutRecords] = useState(() => {
    try {
      const saved = localStorage.getItem('rythu_cached_payouts_v1');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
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
      if (!currentUser || !['farmer', 'wholesale', 'retail', 'restaurant'].includes(currentUser.role)) return [];
      if (ord.buyerId === currentUser.id || ord.status === 'Delivered' || ord.status === 'Cancelled by Customer') return [];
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
    if (!currentUser) {
      stopAlertRingtone();
      return;
    }
    if (currentUser.role === 'restaurant') {
      const pendingRestOrders = orders.filter(
        (o) =>
          o.buyerId !== currentUser.id &&
          o.status === 'Order Placed' &&
          (o.isFoodOrder || (o.items || []).some((it) => it.postedByRole === 'restaurant'))
      );
      if (pendingRestOrders.length > 0) {
        const newestRest = pendingRestOrders[0];
        const ringKey = `${newestRest.id}_restaurant`;
        if (lastRungKeyRef.current !== ringKey) {
          lastRungKeyRef.current = ringKey;
          play15SecondAlertTone();
        }
      } else {
        stopAlertRingtone();
      }
      return;
    }
    if (!['farmer', 'wholesale', 'retail'].includes(currentUser.role)) {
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

  const triggerAppNotification = useCallback((title, body, tag = 'rythu_app_notif') => {
    if (!body) return;
    if ('Notification' in window) {
      const dispatchNative = () => {
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker.ready
            .then((reg) => {
              reg.showNotification(title || 'Rythu Basket', {
                body,
                icon: '/icon-512.png',
                badge: '/icon-192.png',
                vibrate: [200, 100, 200],
                tag,
              });
            })
            .catch(() => {
              try {
                new Notification(title || 'Rythu Basket', { body, icon: '/icon-512.png' });
              } catch {}
            });
        } else {
          try {
            new Notification(title || 'Rythu Basket', { body, icon: '/icon-512.png' });
          } catch {}
        }
      };

      if (Notification.permission === 'granted') {
        dispatchNative();
      } else if (Notification.permission === 'default') {
        Notification.requestPermission()
          .then((perm) => {
            if (perm === 'granted') dispatchNative();
          })
          .catch(() => {});
      }
    }
  }, []);

  const isOrderOrPaymentNotification = useCallback((text = '', category = '', tag = '') => {
    const combined = `${text} ${category} ${tag}`.toLowerCase();
    const excludeKeywords = [
      'wishlist',
      'location',
      'profile',
      'voice',
      'coupon',
      'permission',
      'welcome',
      'photo',
      'offline',
      'online',
      'mandi',
      'agmarknet',
      'skipped',
      'not supported',
      'could not hear',
      'microphone',
      'gps',
      'catalog',
      'category',
      'banner',
      'poster',
      'sub-admin',
      'login',
      'otp',
      'deleted',
      'in stock',
      'out of stock',
      'edit price',
      'update stock',
    ];
    if (excludeKeywords.some((ex) => combined.includes(ex))) {
      return false;
    }
    const allowKeywords = [
      'order #',
      'order placed',
      'order accepted',
      'order rejected',
      'order cancelled',
      'order delivered',
      'order picked up',
      'order arrived',
      'out for delivery',
      'navigating to pickup',
      'navigating to customer',
      'reached pickup',
      'reached customer',
      'delivery completed',
      'delivery earning',
      'not delivered',
      'pickup confirmed',
      'new food order',
      'new order',
      'payment',
      'paid',
      'payout',
      'refund',
      'wallet credited',
      'withdrawal',
      'settled',
      'invoice',
      'cod',
      'qr',
      'cash ₹',
      'earned',
    ];
    return allowKeywords.some((kw) => combined.includes(kw));
  }, []);

  const notify = useCallback(
    (m) => {
      if (!m) return;
      const msgStr = String(m);
      if (!isOrderOrPaymentNotification(msgStr)) return;
      triggerAppNotification('Rythu Basket', msgStr, 'rythu_notify_' + Date.now());
    },
    [triggerAppNotification, isOrderOrPaymentNotification]
  );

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
      if (currentUser.role === 'delivery') {
        if (deliverySubScreen === 'onTheWay') {
          setDeliverySubScreen('orderDetails');
          window.history.pushState({ rythuNav: true }, '');
          return;
        }
        if (deliverySubScreen === 'orderDetails' || deliverySubScreen === 'newOrderModal') {
          setDeliverySubScreen('dashboard');
          window.history.pushState({ rythuNav: true }, '');
          return;
        }
        if (deliverySubScreen === 'deliverySuccess') {
          setDeliverySuccessData(null);
          setDeliverySubScreen('dashboard');
          setActiveTab('home');
          window.history.pushState({ rythuNav: true }, '');
          return;
        }
      }
      if (currentUser.role === 'restaurant') {
        if (restTab === 'restCart') {
          setRestTab('buyGroceries');
          window.history.pushState({ rythuNav: true }, '');
          return;
        }
        if (restTab === 'buyGroceries' && restGrocerySubTab !== 'shop') {
          setRestGrocerySubTab('shop');
          window.history.pushState({ rythuNav: true }, '');
          return;
        }
        if (restTab !== 'home') {
          setRestTab('home');
          window.history.pushState({ rythuNav: true }, '');
          return;
        }
        setCurrentUser(null);
        setSelectedRole(null);
        window.history.pushState({ rythuNav: true }, '');
        return;
      }
      if (activeTab === 'restaurantMenu') {
        if (showRestaurantMenuIndexModal) {
          setShowRestaurantMenuIndexModal(false);
          window.history.pushState({ rythuNav: true }, '');
          return;
        }
        setSelectedHotelId(null); setHotelMenuSearch(''); setActiveTab('home');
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

  useEffect(() => {
    try { localStorage.setItem('rythu_cached_orders_v1', JSON.stringify(orders)); } catch {}
  }, [orders]);

  useEffect(() => {
    try { localStorage.setItem('rythu_cached_payouts_v1', JSON.stringify(payoutRecords)); } catch {}
  }, [payoutRecords]);

  useEffect(() => {
    try { localStorage.setItem('rythu_cached_concerns_v1', JSON.stringify(orderConcerns)); } catch {}
  }, [orderConcerns]);

  useEffect(() => {
    try { localStorage.setItem('rythu_cached_broadcasts_v1', JSON.stringify(broadcastOffers)); } catch {}
  }, [broadcastOffers]);

  // Real-Time Cloud Firestore Sync (Runs once on mount & stays active across login/logout/refresh)
  useEffect(() => {
    const mergeByIdSorted = (cloudList, localList, sortField) => {
      const mergedMap = new Map();
      (localList || []).forEach((item) => {
        if (item && item.id) mergedMap.set(item.id, item);
      });
      (cloudList || []).forEach((item) => {
        if (item && item.id) mergedMap.set(item.id, item);
      });
      const arr = Array.from(mergedMap.values());
      arr.sort((a, b) => (Number(b[sortField]) || 0) - (Number(a[sortField]) || 0));
      return arr;
    };

    // Immediate one-time fetch on app boot/refresh so previous orders & payouts populate right away
    Promise.all([
      getDocs(collection(db, 'orders')).catch(() => null),
      getDocs(collection(db, 'sellerPayouts')).catch(() => null),
      getDocs(collection(db, 'users')).catch(() => null),
      getDocs(collection(db, 'orderConcerns')).catch(() => null),
    ]).then(([ordSnap, paySnap, usrSnap, conSnap]) => {
      if (ordSnap && !ordSnap.empty) {
        const fetchedOrders = ordSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setOrders((prev) => mergeByIdSorted(fetchedOrders, prev, 'createdAt'));
      }
      if (paySnap && !paySnap.empty) {
        const fetchedPayouts = paySnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setPayoutRecords((prev) => mergeByIdSorted(fetchedPayouts, prev, 'paidAt'));
      }
      if (usrSnap && !usrSnap.empty) {
        const fetchedUsers = usrSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setUsers((prev) => {
          const ids = new Set(fetchedUsers.map((u) => u.id));
          return [...fetchedUsers, ...prev.filter((u) => !ids.has(u.id))];
        });
      }
      if (conSnap && !conSnap.empty) {
        const fetchedConcerns = conSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setOrderConcerns((prev) => mergeByIdSorted(fetchedConcerns, prev, 'createdAt'));
      }
    });

    const unsubOrders = onSnapshot(
      collection(db, 'orders'),
      (snapshot) => {
        const liveOrders = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setOrders((prev) => {
          const merged = mergeByIdSorted(liveOrders, prev, 'createdAt');
          setTrackingOrder((tPrev) => (tPrev ? merged.find((o) => o.id === tPrev.id) || tPrev : null));
          setB2bTrackingOrder((bPrev) => (bPrev ? merged.find((o) => o.id === bPrev.id) || bPrev : null));
          setRestTrackingGroceryOrder((rPrev) => (rPrev ? merged.find((o) => o.id === rPrev.id) || rPrev : null));
          return merged;
        });
      },
      () => {}
    );

    const unsubProducts = onSnapshot(
      collection(db, 'products'),
      (snapshot) => {
        const liveProds = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        if (liveProds.length > 0) {
          setProducts(liveProds);
        } else if (snapshot.metadata && !snapshot.metadata.fromCache) {
          setProducts([]);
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
        const liveCategories = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        if (liveCategories.length > 0) {
          setCategoriesList(liveCategories);
        } else if (snapshot.metadata && !snapshot.metadata.fromCache) {
          setCategoriesList([]);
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
          if (isForMe && isOrderOrPaymentNotification(latest.message, latest.category, latest.tag)) {
            triggerAppNotification(`Rythu Basket • ${latest.tag || 'Order & Payment Update'}`, latest.message, latest.id);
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
        setPayoutRecords((prev) => mergeByIdSorted(list, prev, 'paidAt'));
      },
      () => {}
    );

    const unsubConcerns = onSnapshot(
      collection(db, 'orderConcerns'),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setOrderConcerns((prev) => mergeByIdSorted(list, prev, 'createdAt'));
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
  }, []);

  useEffect(() => {
    try { localStorage.setItem('rythu_saved_addresses', JSON.stringify(savedAddresses)); } catch {}
  }, [savedAddresses]);

  useEffect(() => {
    try { localStorage.setItem('rythu_active_addr_id', activeAddrId); } catch {}
  }, [activeAddrId]);
  useEffect(() => { try { localStorage.setItem('rythu_restaurant_menu_sections', JSON.stringify(customMenuSections)); } catch {} }, [customMenuSections]);

  // Automatic High-Accuracy Current Location Fetch on App Open (Customer & Delivery Partner)
  useEffect(() => {
    if (!navigator.geolocation) return;
    if (currentUser && !['customer', 'delivery'].includes(currentUser.role)) return;

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        setMapPinCoords({ lat, lng });

        const resolved = await resolveRichLocationDetails(lat, lng);
        const areaTitle = resolved.title;
        const fullAddr = resolved.fullAddress;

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
          const shouldAutoSyncCustomer = currentUser.role === 'customer' && activeAddrId === 'live_gps';
          if (shouldAutoSyncCustomer) {
            setCurrentUser((prev) => (prev ? { ...prev, address: areaTitle, lat, lng } : prev));
          }
          updateDoc(doc(db, 'users', currentUser.id), {
            lat,
            lng,
            ...((currentUser.role === 'delivery' || shouldAutoSyncCustomer) ? { address: areaTitle } : {}),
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

    if (currentUser?.id === ord.buyerId) {
      triggerAppNotification(`Rythu Basket • ${stageTitle}`, stageBody, `ord_stage_${ord.id}_${stageTitle}`);
    }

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
    setMartAiMessages([]);
    setFoodAiMessages([]);
    setShowSellerAiModal(false);
    setSellerAiLang(null);
    setSellerAiQuery('');
    setSellerAiMessages([]);
    setCurrentUser(existing);
    setActiveTab('home');
    window.history.pushState({ rythuNav: true }, '');
    getDocs(collection(db, 'orders'))
      .then((snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setOrders((prev) => {
            const m = new Map(prev.map((o) => [o.id, o]));
            list.forEach((o) => m.set(o.id, o));
            return Array.from(m.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          });
        }
      })
      .catch(() => {});
    getDocs(collection(db, 'sellerPayouts'))
      .then((snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setPayoutRecords((prev) => {
            const m = new Map(prev.map((p) => [p.id, p]));
            list.forEach((p) => m.set(p.id, p));
            return Array.from(m.values()).sort((a, b) => (b.paidAt || 0) - (a.paidAt || 0));
          });
        }
      })
      .catch(() => {});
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
        setMartAiMessages([]);
    setFoodAiMessages([]);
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
    const needsApproval = ['farmer', 'wholesale', 'retail', 'restaurant'].includes(selectedRole);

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
    setMartAiMessages([]);
    setFoodAiMessages([]);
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
    const resolved = await resolveRichLocationDetails(lat, lng);
    setMapPinTitle(resolved.title);
    setMapPinFullAddress(resolved.fullAddress);
    const liveEntry = {
      id: 'live_gps',
      tag: 'Current GPS (Live)',
      title: resolved.title,
      full: resolved.fullAddress,
      distance: 'Auto GPS',
      lat: Number(lat),
      lng: Number(lng),
      isLiveCurrent: true,
    };
    setLiveGpsLocation(liveEntry);
    if (currentUser?.role === 'customer') {
      setActiveAddrId('live_gps');
      setCurrentUser((prev) =>
        prev ? { ...prev, address: resolved.title, lat: Number(lat), lng: Number(lng) } : prev
      );
      if (currentUser?.id) {
        updateDoc(doc(db, 'users', currentUser.id), {
          address: resolved.title,
          lat: Number(lat),
          lng: Number(lng),
        }).catch(() => {});
      }
    }
  };

  const handleUseCurrentLocationMap = () => {
    try { localStorage.removeItem(MAPPLS_CACHE_STORAGE_KEY); } catch {}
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
      lowStockAlertQty:
        roleSource === 'farmer' &&
        ['milk', 'పాలు'].some((k) => `${fNameEn} ${fNameTe}`.toLowerCase().includes(k))
          ? 0
          : Math.max(0, Number(fLowStockAlert !== '' ? fLowStockAlert : fUnit === 'Litres' ? 5 : 15)),
      inStock: Number(fQty) > 0,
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
              <select value={fUnit} onChange={(e) => { const u = e.target.value; setFUnit(u); setFLowStockAlert(u === 'Litres' ? '5' : '15'); }} className="bg-emerald-50 border border-emerald-200 text-[#15803D] rounded-xl px-2.5 py-2.5 font-extrabold">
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

        <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-2.5 space-y-1">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-extrabold text-amber-900">
              Low Stock Alert Threshold ({fUnit})
            </label>
            <span className="text-[9px] font-bold text-amber-700">
              {fUnit === 'Litres' ? 'Default: 5 Litres' : 'Default: 15 Kg'}
            </span>
          </div>
          <div className="flex items-center space-x-1.5">
            <input
              type="number"
              min="0"
              value={fLowStockAlert}
              onChange={(e) => setFLowStockAlert(e.target.value)}
              placeholder={fUnit === 'Litres' ? 'e.g., 5' : 'e.g., 15'}
              className="w-full bg-white border border-amber-300 rounded-xl px-3 py-2 font-bold text-xs text-slate-800"
            />
            <span className="text-[10px] font-extrabold text-amber-900 px-2 flex-shrink-0">
              {fUnit}
            </span>
          </div>
          <p className="text-[9px] font-semibold text-amber-800">
            స్టాక్ ఈ {fUnit} కి తగ్గగానే Low Stock Alert వస్తుంది. (Farmer Milk కి ఆటోమేటిక్‌గా alert ఆఫ్‌లో ఉంటుంది.)
          </p>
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
      {isListeningVoice ? <Mic className="h-4 w-4 animate-bounce" /> : <Mic className="h-4 w-4" />}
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
      {
        id: 'customer',
        te: 'వినియోగదారుడు',
        en: 'Customer',
        subTe: 'తాజా ఉత్పత్తుల కోసం',
        subEn: 'Shop Fresh Produce',
        bg: 'from-[#F1FBE9] via-[#E4F7D5] to-[#D2F0BC] border-[#B6E295]',
        badgeBg: 'bg-white/90 text-[#15803D] border-[#B6E295]',
        arrowBg: 'bg-gradient-to-b from-[#6CC437] to-[#3B9316] text-white',
        divider: 'border-[#9AD171]',
        icon: ShoppingCart,
      },
      {
        id: 'farmer',
        te: 'రైతు విభాగం',
        en: 'Farmers',
        subTe: 'నేరుగా పంటలు అమ్మండి',
        subEn: 'Sell Fresh Produce',
        bg: 'from-[#FFFBEB] via-[#FEF3C7] to-[#FDE68A] border-[#F8CF58]',
        badgeBg: 'bg-white/90 text-[#B45309] border-[#F8CF58]',
        arrowBg: 'bg-gradient-to-b from-[#F59E0B] to-[#D97706] text-white',
        divider: 'border-[#EBB839]',
        icon: Sprout,
      },
      {
        id: 'retail',
        te: 'రిటైల్ షాపులు',
        en: 'Retail Shops',
        subTe: 'దుకాణ నిర్వహణ',
        subEn: 'Retail Stores',
        bg: 'from-[#FFF7ED] via-[#FFEDD5] to-[#FED7AA] border-[#FBBF77]',
        badgeBg: 'bg-white/90 text-[#C2410C] border-[#FBBF77]',
        arrowBg: 'bg-gradient-to-b from-[#FB923C] to-[#EA580C] text-white',
        divider: 'border-[#F2AA61]',
        icon: Store,
      },
      {
        id: 'restaurant',
        te: 'హోటల్ & ఫుడ్',
        en: 'Hotels & Food',
        subTe: 'టిఫిన్స్, భోజనం & బిర్యానీ',
        subEn: 'Food Delivery',
        bg: 'from-[#FFF1F2] via-[#FFE4E6] to-[#FECDD3] border-[#FBA4B4]',
        badgeBg: 'bg-white/90 text-[#BE123C] border-[#FBA4B4]',
        arrowBg: 'bg-gradient-to-b from-[#F43F5E] to-[#E11D48] text-white',
        divider: 'border-[#EE93A5]',
        icon: Utensils,
      },
      {
        id: 'wholesale',
        te: 'హోల్‌సేల్ మండీ',
        en: 'Wholesale',
        subTe: 'బల్క్ మండీ వ్యాపారం',
        subEn: 'Bulk Mandi Trade',
        bg: 'from-[#EFF6FF] via-[#DBEAFE] to-[#BFDBFE] border-[#93C5FD]',
        badgeBg: 'bg-white/90 text-[#1D4ED8] border-[#93C5FD]',
        arrowBg: 'bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white',
        divider: 'border-[#7FB4F7]',
        icon: Warehouse,
      },
      {
        id: 'delivery',
        te: 'డెలివరీ ఫ్లీట్',
        en: 'Delivery',
        subTe: 'డెలివరీ & ట్రాకింగ్',
        subEn: 'Track & Deliver',
        bg: 'from-[#F5F3FF] via-[#EDE9FE] to-[#DDD6FE] border-[#C4B5FD]',
        badgeBg: 'bg-white/90 text-[#6D28D9] border-[#C4B5FD]',
        arrowBg: 'bg-gradient-to-b from-[#8B5CF6] to-[#6D28D9] text-white',
        divider: 'border-[#B39DF8]',
        icon: Truck,
      },
      {
        id: 'admin',
        te: 'అడ్మిన్ లాగిన్',
        en: 'Admin HQ',
        subTe: 'నిర్వహణ పోర్టల్',
        subEn: 'Admin Login',
        bg: 'from-[#ECFEFF] via-[#CCFBF1] to-[#99F6E4] border-[#5EEAD4]',
        badgeBg: 'bg-white/90 text-[#0F766E] border-[#5EEAD4]',
        arrowBg: 'bg-gradient-to-b from-[#14B8A6] to-[#0F766E] text-white',
        divider: 'border-[#4FD1C5]',
        icon: ShieldCheck,
      },
    ];

    return (
      <div
        style={fontStyle}
        className="min-h-screen bg-gradient-to-b from-[#EFF9EC] via-[#F7FCF4] to-[#E8F6E1] max-w-md mx-auto text-slate-800 shadow-2xl pb-24 relative overflow-x-hidden"
      >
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

        {/* TOP LUSH GREEN HEADER */}
        <div className="bg-gradient-to-b from-[#138A07] via-[#0E6D07] to-[#084D06] text-white rounded-b-[42px] px-4 pt-4 pb-16 shadow-lg relative overflow-hidden">
          <div className="absolute -top-6 -right-6 h-24 w-24 rounded-full bg-[#4ADE80]/20 blur-xl" />
          <div className="absolute top-6 left-1/3 h-16 w-16 rounded-full bg-[#A3E635]/15 blur-lg" />

          <div className="flex items-center justify-between relative z-10 gap-2">
            <div className="flex items-center space-x-2.5 min-w-0">
              <div className="h-14 w-14 rounded-full bg-white p-0.5 border-2 border-[#D9F99D] shadow-md overflow-hidden flex-shrink-0 flex items-center justify-center">
                <img src="/icon-512.png" alt="Rythu Basket" className="h-full w-full object-cover rounded-full" />
              </div>
              <div className="min-w-0">
                <h1 className="text-[20px] font-extrabold leading-tight tracking-tight drop-shadow-sm">రైతు బాస్కెట్</h1>
                <p className="text-[13px] font-extrabold text-[#ECFCCB] leading-tight">Rythu Basket</p>
                <p className="text-[10px] font-semibold text-emerald-100 truncate">రైతు నుండి వినియోగదారుడి వరకు...</p>
              </div>
            </div>

            <div className="flex items-center space-x-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => {
                  const nextLang = lang === 'te' ? 'en' : 'te';
                  setLang(nextLang);
                  if (currentUser?.id) {
                    const prefLabel = nextLang === 'te' ? 'Telugu' : 'English';
                    setCurrentUser((prev) => (prev ? { ...prev, preferredLanguage: prefLabel } : prev));
                    updateDoc(doc(db, 'users', currentUser.id), { preferredLanguage: prefLabel }).catch(() => {});
                  }
                }}
                className="bg-white text-[#0E5A2B] px-3 py-1.5 rounded-full text-xs font-extrabold flex items-center space-x-1 shadow-md border border-[#D9F99D]"
              >
                <Globe className="h-3.5 w-3.5 text-[#15803D]" />
                <span>{lang === 'te' ? 'తెలుగు ▾' : 'English ▾'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* FLOATING WHITE HERO BANNER */}
        <div className="px-3.5 -mt-12 relative z-20">
          <div className="bg-gradient-to-r from-white via-[#FAFFF6] to-[#ECFCCB] rounded-[30px] p-3.5 shadow-xl border-2 border-white flex items-center justify-between overflow-hidden">
            <div className="space-y-2 max-w-[56%] pl-1">
              <p className="text-[13px] font-extrabold text-[#166534] leading-snug">
                మా రైతు ఉత్పత్తులు
              </p>
              <h2 className="text-[18px] font-extrabold text-[#0B5D1E] leading-tight">
                మీ ఇంటి వద్దకు!
              </h2>
              <button
                type="button"
                onClick={() => {
                  setSelectedRole('customer');
                  setAuthScreen('login');
                  window.history.pushState({ rythuNav: true }, '');
                }}
                className="bg-gradient-to-b from-[#FDE047] via-[#FACC15] to-[#EAB308] hover:brightness-105 text-[#064E3B] text-[12px] font-extrabold px-4 py-2 rounded-full shadow-md border border-[#FEF08A] flex items-center space-x-1 transition"
              >
                <span>ఇప్పుడు ఆర్డర్ చేయండి</span>
                <ChevronRight className="h-3.5 w-3.5 stroke-[3]" />
              </button>
            </div>

            <div className="w-[44%] flex justify-end">
              <img
                src={FARMER_HERO_IMG}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/icon-512.png';
                }}
                alt="Farmer in fresh green field"
                className="h-28 w-full rounded-[22px] object-cover object-center border-2 border-white shadow-md bg-emerald-50"
              />
            </div>
          </div>
        </div>

        {/* 2-COLUMN ILLUSTRATED ROLE CARDS */}
        <div className="px-3.5 pt-4 grid grid-cols-2 gap-3">
          {roleCards.map((r) => {
            const RoleIcon = r.icon;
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
                className={`bg-gradient-to-b ${r.bg} border-2 rounded-[22px] p-2.5 shadow-md hover:shadow-lg flex items-center justify-between text-left transition active:scale-[0.97]`}
              >
                <div className="flex items-center space-x-2 min-w-0 flex-1">
                  <div className={`h-10 w-10 rounded-2xl ${r.badgeBg} flex items-center justify-center flex-shrink-0 shadow-sm border`}>
                    <RoleIcon className="h-5 w-5 stroke-[2.25]" />
                  </div>
                  <div className={`border-l-2 ${r.divider} pl-2 min-w-0 flex-1`}>
                    <h3 className="text-[11px] font-extrabold text-slate-900 leading-snug line-clamp-2">{lang === 'te' ? r.te : r.en}</h3>
                    <p className="text-[9.5px] font-bold text-slate-700 leading-tight mt-0.5 line-clamp-2">{lang === 'te' ? r.subTe : r.subEn}</p>
                  </div>
                </div>
                <span className={`h-6 w-6 rounded-full ${r.arrowBg} flex items-center justify-center flex-shrink-0 ml-1 shadow-sm`}>
                  <ChevronRight className="h-3.5 w-3.5 stroke-[3]" />
                </span>
              </button>
            );
          })}
        </div>

        {/* SUPPORT PILL BANNER */}
        <div className="px-3.5 pt-4">
          <div className="bg-gradient-to-r from-[#137A08] via-[#0E6A08] to-[#15803D] text-white rounded-full p-2.5 pr-3.5 shadow-lg border-2 border-[#A3E635]/60 flex items-center justify-between">
            <div className="flex items-center space-x-2.5 min-w-0">
              <div className="h-12 w-12 rounded-full bg-gradient-to-b from-[#DCFCE7] to-[#86EFAC] border-2 border-white flex items-center justify-center flex-shrink-0 shadow-md text-2xl">
                <span role="img" aria-label="Support">👩‍💼</span>
              </div>
              <div className="border-l border-[#A3E635]/70 pl-2.5 min-w-0">
                <h3 className="text-[13px] font-extrabold leading-tight">సహాయం కావాలా?</h3>
                <p className="text-[11px] font-bold text-[#ECFCCB] truncate">Contact Support</p>
              </div>
            </div>
            <a
              href="tel:8328261103"
              className="bg-gradient-to-b from-[#FEF08A] via-[#FDE047] to-[#EAB308] text-[#064E3B] font-extrabold text-xs px-4 py-2.5 rounded-full shadow-md border border-white flex items-center space-x-1.5 flex-shrink-0"
            >
              <Phone className="h-3.5 w-3.5 fill-[#064E3B]/15" />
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
            <div className="px-3.5 mt-3 space-y-2.5">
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

        {/* BOTTOM PILL HOME BAR */}
        <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-gradient-to-t from-[#E8F6E1] via-[#F2FBE9]/95 to-transparent px-6 pt-2 pb-3 flex justify-center items-center z-40">
          <button
            type="button"
            onClick={() => setSelectedRole(null)}
            className="bg-gradient-to-b from-[#6CC437] via-[#3A9A14] to-[#1D6B09] text-white px-14 py-2.5 rounded-full flex items-center space-x-2 text-sm font-extrabold shadow-xl border-2 border-[#D9F99D]"
          >
            <Home className="h-5 w-5 fill-white" />
            <span>Home</span>
          </button>
        </nav>
      </div>
    );
  }


  // 2. ROLE-SPECIFIC REGISTRATION & DIRECT LOGIN
  // =========================================================================
  if (!currentUser) {
    const roleMeta = {
      farmer: { title: 'Farmer Registration', subtitle: 'Sell your fresh produce directly to buyers', cta: 'Register as Farmer →', hero: FARMER_HERO_IMG, icon: Sprout },
      wholesale: { title: 'Wholesale Business Registration', subtitle: 'Buy & sell in bulk across Nellore', cta: 'Register Wholesale Business →', hero: WHOLESALE_HERO_IMG, icon: Warehouse },
      retail: { title: 'Retail Store Registration', subtitle: 'Grow your shop with Rythu Basket', cta: 'Register Retail Store →', hero: RETAIL_HERO_IMG, icon: Store },
      restaurant: { title: 'Hotel & Restaurant Registration', subtitle: 'Deliver fresh Tiffins, Meals & Biryani via Rythu Basket', cta: 'Register Hotel / Restaurant →', hero: RETAIL_HERO_IMG, icon: Store },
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

              {selectedRole === 'restaurant' && (
                <>
                  <input type="text" required value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="Hotel / Restaurant Name *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <input type="text" required value={regOwnerName} onChange={(e) => setRegOwnerName(e.target.value)} placeholder="Owner / Manager Name *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <input type="tel" maxLength={10} required value={regMobile} onChange={(e) => setRegMobile(e.target.value.replace(/\D/g, ''))} placeholder="Mobile Number *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <input type="email" required value={regEmail} onChange={(e) => { setRegEmail(e.target.value); setRegOtpSent(false); }} placeholder="Email ID (Mandatory for OTP) *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <input type="text" required value={regStoreType} onChange={(e) => setRegStoreType(e.target.value)} placeholder="FSSAI License No & Cuisine (e.g., FSSAI1234 • Tiffins, Meals, Biryani) *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <input type="text" required value={regAddress} onChange={(e) => setRegAddress(e.target.value)} placeholder="Hotel / Kitchen Address *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" required value={regVillage} onChange={(e) => setRegVillage(e.target.value)} placeholder="Area / Town *" className="bg-white border rounded-xl px-3 py-2.5 font-bold" />
                    <input type="text" required value={regPinCode} onChange={(e) => setRegPinCode(e.target.value.replace(/\D/g, ''))} placeholder="PIN Code *" className="bg-white border rounded-xl px-3 py-2.5 font-bold" />
                  </div>
                  {renderPinGpsWidget('Kitchen Pickup Location')}
                  <input type="text" required value={regOperatingHours} onChange={(e) => setRegOperatingHours(e.target.value)} placeholder="Kitchen Timings (e.g., 6:30 AM - 10:30 PM) *" className="w-full bg-white border rounded-xl px-3.5 py-2.5 font-bold" />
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
    const needsApproval = ['farmer', 'wholesale', 'retail', 'restaurant'].includes(selectedRole);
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

    const sellerDeliveredOrders = orders.filter(
      (o) => (o.status === 'Delivered' || o.status === 'Delivery Completed') && doesOrderMatchSeller(o, currentUser)
    );

    const riderDeliveredOrders = orders.filter(
      (o) =>
        (o.status === 'Delivered' || o.status === 'Delivery Completed') &&
        (!o.driverMobile ||
          String(o.driverMobile).replace(/\D/g, '') === String(currentUser.mobile || '').replace(/\D/g, '') ||
          String(o.driverName || '').trim().toLowerCase() === String(currentUser.name || '').trim().toLowerCase())
    );

    const riderPickupHistoryOrders = orders.filter(
      (o) =>
        ['Partner Assigned', 'Navigating to Pickup', 'Reached Pickup', 'Order Picked Up', 'Navigating to Customer', 'Reached Customer', 'Out for Delivery', 'Delivered', 'Delivery Completed'].includes(o.status) &&
        (!o.driverMobile ||
          String(o.driverMobile).replace(/\D/g, '') === String(currentUser.mobile || '').replace(/\D/g, '') ||
          String(o.driverName || '').trim().toLowerCase() === String(currentUser.name || '').trim().toLowerCase())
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
            { label: `Inventory Management (${products.filter((p) => p.farmerId === currentUser.id).length})`, action: () => setProfileSubView('Inventory Management') },
            { label: `Low Stock Alerts (${products.filter((p) => p.farmerId === currentUser.id && isProductLowStock(p)).length})`, action: () => setProfileSubView('Stock Alerts') },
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
            { label: `Inventory Management (${products.filter((p) => p.farmerId === currentUser.id).length})`, action: () => setProfileSubView('Inventory Management') },
            { label: 'My Products', action: () => setActiveTab('sellStock') },
            { label: `Stock Alerts (${products.filter((p) => p.farmerId === currentUser.id && isProductLowStock(p)).length})`, action: () => setProfileSubView('Stock Alerts') },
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
            {['farmer', 'wholesale', 'retail', 'restaurant', 'delivery'].includes(r) && (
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
                {products.filter((p) => wishlistIds.includes(p.id)).map((wp) => (
                  <div key={wp.id} className="bg-white p-2 rounded-xl flex justify-between items-center">
                    <span className="font-bold">{wp.nameEn} (₹{wp.retailPrice})</span>
                    <button onClick={() => { setCart({ ...cart, [wp.id]: 1 }); notify('Moved to Cart!'); }} className="bg-[#15803D] text-white px-2.5 py-1 rounded-lg font-extrabold text-[10px]">Add to Cart</button>
                  </div>
                ))}
              </div>
            ) : profileSubView === 'Sales History' ? (
              <div className="space-y-1.5">
                {sellerDeliveredOrders.length === 0 ? (
                  <p className="text-slate-500 font-bold">No delivered orders recorded yet.</p>
                ) : (
                  sellerDeliveredOrders.map((ord) => (
                    <div key={ord.id} className="bg-white p-2.5 rounded-xl flex justify-between items-center">
                      <div>
                        <p className="font-extrabold">#{ord.id} • {ord.buyerName}</p>
                        <p className="text-[10px] text-slate-500">{formatOrderDateLabel(ord)}</p>
                      </div>
                      <span className="font-extrabold text-[#15803D]">+₹{ord.total}</span>
                    </div>
                  ))
                )}
              </div>
            ) : profileSubView === 'Payment History' || profileSubView === 'Payments & Wallet' ? (() => {
              const myPayouts = payoutRecords.filter((pr) => doesPayoutMatchUser(pr, currentUser));
              const myStatements = broadcastOffers.filter(
                (bo) => bo.targetUserId === currentUser.id && bo.category === 'seller_statement'
              );
              const totalPayoutReceived = myPayouts.reduce((s, p) => s + Number(p.netPaidAmount || 0), 0);
              const grossDeliveredSales = sellerDeliveredOrders.reduce((s, ord) => {
                const myStop = (ord.pickupStops || []).find((st) => doesOrderMatchSeller({ pickupStops: [st] }, currentUser));
                return s + Number(myStop?.stopSubtotal || ord.total || 0);
              }, 0);
              const settledIdsSet = new Set(myPayouts.flatMap((py) => py.orderIds || []));
              const pendingSettlementOrders = sellerDeliveredOrders.filter((o) => !settledIdsSet.has(o.id));

              return (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-3 gap-1.5 text-center">
                    <div className="bg-white p-2 rounded-xl border border-emerald-200">
                      <span className="text-[9px] font-bold text-slate-400 block">Total Sales</span>
                      <strong className="text-xs font-extrabold text-slate-900">₹{grossDeliveredSales}</strong>
                    </div>
                    <div className="bg-white p-2 rounded-xl border border-emerald-200">
                      <span className="text-[9px] font-bold text-slate-400 block">Payouts Received</span>
                      <strong className="text-xs font-extrabold text-[#15803D]">₹{totalPayoutReceived}</strong>
                    </div>
                    <div className="bg-white p-2 rounded-xl border border-amber-200">
                      <span className="text-[9px] font-bold text-slate-400 block">Wallet</span>
                      <strong className="text-xs font-extrabold text-amber-700">₹{currentUser.wallet || 0}</strong>
                    </div>
                  </div>

                  <div className="bg-white p-2.5 rounded-2xl border border-slate-200 space-y-2">
                    <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
                      <Search className="h-3.5 w-3.5 text-slate-400 mr-1.5" />
                      <input
                        type="text"
                        value={ledgerSearch}
                        onChange={(e) => setLedgerSearch(e.target.value)}
                        placeholder="Search Order ID, Payout ID, Buyer, Date..."
                        className="w-full bg-transparent text-[11px] font-bold focus:outline-none"
                      />
                      {ledgerSearch && (
                        <button type="button" onClick={() => setLedgerSearch('')} className="text-slate-400 font-extrabold">✕</button>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'pending', label: `Pending Payments (₹${Math.max(0, grossDeliveredSales - totalPayoutReceived)})` },
                        { id: 'settled', label: `Settled (${myPayouts.length})` },
                        { id: 'orders', label: `Orders (${sellerDeliveredOrders.length})` },
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setLedgerFilter(f.id)}
                          className={`py-1.5 px-1 rounded-xl font-extrabold text-[10px] ${(ledgerFilter === 'settled' ? 'settled' : ledgerFilter === 'orders' ? 'orders' : 'pending') === f.id ? 'bg-[#15803D] text-white' : 'bg-slate-100 text-slate-600'}`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {(ledgerFilter !== 'settled' && ledgerFilter !== 'orders') && (
                    <div className="space-y-1.5">
                      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 flex justify-between items-center">
                        <span className="text-[10px] font-bold text-[#0F5132]">Pending Settlement from Admin ({pendingSettlementOrders.length} Orders)</span>
                        <strong className="text-xs font-extrabold text-[#15803D]">₹{Math.max(0, grossDeliveredSales - totalPayoutReceived)}</strong>
                      </div>
                      {pendingSettlementOrders.map((ord) => {
                        const myStop = (ord.pickupStops || []).find((st) => doesOrderMatchSeller({ pickupStops: [st] }, currentUser));
                        const amt = Number(myStop?.stopSubtotal || ord.total || 0);
                        return (
                          <div key={ord.id} className="bg-white p-2 rounded-xl flex justify-between items-center border border-amber-200/80">
                            <div>
                              <p className="font-extrabold text-slate-900">#{ord.id} • {ord.buyerName}</p>
                              <p className="text-[9px] text-slate-500">{formatOrderDateLabel(ord)}</p>
                            </div>
                            <span className="font-extrabold text-amber-700">₹{amt} Pending</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {ledgerFilter === 'settled' && (
                    <>
                  <p className="text-[10px] font-extrabold text-[#0F5132] uppercase">
                    Admin Payout Settlements ({myPayouts.length})
                  </p>
                  {myPayouts.length === 0 ? (
                    <div className="bg-white p-3 rounded-xl border border-slate-100 text-slate-500 font-bold">
                      No payouts settled by Admin yet. Once Admin pays your balance, the receipt & PDF statement will appear here.
                    </div>
                  ) : (
                    myPayouts
                    .filter((py) => {
                      const q = ledgerSearch.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        (py.id || '').toLowerCase().includes(q) ||
                        (py.paidDateStr || '').toLowerCase().includes(q) ||
                        (py.bankOrUpiMasked || '').toLowerCase().includes(q)
                      );
                    })
                    .map((py) => {
                      const matchingStmt = myStatements.find(
                        (st) => st.statementData?.payoutId === py.id
                      );
                      return (
                        <div key={py.id} className="bg-white p-3 rounded-xl border border-emerald-200 space-y-1.5 shadow-sm">
                          <div className="flex justify-between items-center">
                            <span className="font-extrabold text-slate-900">{py.id}</span>
                            <span className="font-extrabold text-[#15803D] text-xs">+₹{py.netPaidAmount} Paid</span>
                          </div>
                          <p className="text-[10px] font-bold text-slate-600">
                            To: <strong>{py.bankOrUpiMasked}</strong> • {py.paidDateStr}
                          </p>
                          <p className="text-[9px] text-slate-500">
                            Sales: ₹{py.grossSales} | Refunds: -₹{py.refundDeducted} | Comm ({py.commissionPct}%): -₹{py.commissionDeducted}
                          </p>
                          {matchingStmt?.statementData && (
                            <button
                              type="button"
                              onClick={() => setSharedSellerStatementData(matchingStmt.statementData)}
                              className="w-full bg-[#0F5132] text-[#FDE047] font-extrabold py-1.5 rounded-lg text-[10px]"
                            >
                              📄 View / Save Statement PDF
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}

                    </>
                  )}

                  {ledgerFilter === 'orders' && (
                    <>
                  <p className="text-[10px] font-extrabold text-slate-600 uppercase pt-1">
                    Order-Wise Earnings ({sellerDeliveredOrders.length})
                  </p>
                  {sellerDeliveredOrders.length === 0 ? (
                    <p className="text-slate-500 font-bold">No delivered orders recorded yet.</p>
                  ) : (
                    sellerDeliveredOrders.map((ord) => {
                      const myStop = (ord.pickupStops || []).find(
                        (st) => st.acceptedByUserId === currentUser.id || st.sellerId === currentUser.id
                      );
                      const earnedAmt = Number(myStop?.stopSubtotal || ord.total || 0);
                      return (
                        <div key={ord.id} className="bg-white p-2.5 rounded-xl flex justify-between items-center border border-slate-100">
                          <div>
                            <p className="font-extrabold">#{ord.id} • {ord.buyerName}</p>
                            <p className="text-[10px] text-slate-500">{ord.date}</p>
                          </div>
                          <div className="text-right space-y-1">
                            <span className="font-extrabold text-[#15803D] block">+₹{earnedAmt}</span>
                            <button
                              type="button"
                              onClick={() => openOrderInvoiceReceipt(ord)}
                              className="text-[9px] font-extrabold text-[#0F5132] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded"
                            >
                              📄 Receipt
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                    </>
                  )}
                </div>
              );
            })()
             : profileSubView === 'My Wallet' ? (
              <div className="space-y-2">
                <div className="bg-white p-3 rounded-xl border border-emerald-200 flex items-center justify-between">
                  <span className="font-bold text-slate-600">Available Wallet Balance</span>
                  <span className="text-base font-extrabold text-[#15803D]">₹{currentUser.wallet || 0}</span>
                </div>
                {(() => {
                  const walletCredits = broadcastOffers.filter(
                    (b) => b.targetUserId === currentUser.id && (b.category === 'wallet_credit' || (b.tag || '').startsWith('WALLET CREDITED'))
                  );
                  const walletRefunds = orderConcerns.filter(
                    (c) => c.customerId === currentUser.id && c.status === 'Refunded' && c.refundMethod === 'wallet'
                  );
                  if (walletCredits.length === 0 && walletRefunds.length === 0) {
                    return <p className="text-[10px] text-slate-500 font-bold">No wallet credit or refund transactions yet.</p>;
                  }
                  return (
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-extrabold text-slate-600 uppercase">Recent Wallet Credits & Refunds</p>
                      {walletRefunds.map((rf) => (
                        <div key={rf.id} className="bg-white p-2 rounded-xl flex justify-between items-center border border-emerald-100">
                          <div>
                            <p className="font-extrabold text-slate-900">Refund: {rf.itemName} (#{rf.orderId})</p>
                            <p className="text-[9px] text-slate-400">{rf.issueType}</p>
                          </div>
                          <span className="font-extrabold text-[#15803D]">+₹{rf.refundedAmount}</span>
                        </div>
                      ))}
                      {walletCredits.map((wc) => (
                        <div key={wc.id} className="bg-white p-2 rounded-xl flex justify-between items-center border border-emerald-100">
                          <div className="pr-2">
                            <p className="font-extrabold text-slate-900">{wc.tag}</p>
                            <p className="text-[9px] text-slate-500">{wc.date}</p>
                          </div>
                          <span className="font-extrabold text-[#15803D] text-[10px]">Credited</span>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            ) : profileSubView === 'Inventory Management' || profileSubView === 'Available Stock' ? (
              <div className="space-y-2">
                {products.filter((p) => p.farmerId === currentUser.id).length === 0 ? (
                  <p className="text-slate-500 font-bold">No items listed in your stock yet.</p>
                ) : (
                  products
                    .filter((p) => p.farmerId === currentUser.id)
                    .map((p) => (
                      <div key={p.id} className="bg-white p-2.5 rounded-xl border border-slate-100 space-y-1.5">
                        <div className="flex justify-between items-center">
                          <div>
                            <span className="font-extrabold text-slate-900">{p.nameEn}</span>
                            <p className="text-[10px] text-slate-500">
                              Stock: <strong>{p.stockKg} {p.unit}</strong> • Price: ₹{p.retailPrice}/{p.unit}
                              {!isFarmerMilkProduct(p) && (
                                <span className="ml-1 text-[9px] text-amber-700">
                                  (Alert ≤ {getProductLowStockThreshold(p)} {p.unit})
                                </span>
                              )}
                            </p>
                            {isProductLowStock(p) && (
                              <span className="inline-block mt-0.5 bg-rose-50 text-rose-700 border border-rose-200 text-[9px] font-extrabold px-2 py-0.5 rounded-full">
                                ⚠️ Low Stock ({p.stockKg} {p.unit} left)
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const nextInStock = !p.inStock;
                              setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, inStock: nextInStock } : x)));
                              updateDoc(doc(db, 'products', p.id), { inStock: nextInStock }).catch(() => {});
                              notify(`${p.nameEn} marked ${nextInStock ? 'In Stock' : 'Out of Stock'}!`);
                            }}
                            className={`px-2.5 py-1 rounded-lg font-extrabold text-[10px] ${p.inStock ? 'bg-emerald-100 text-[#15803D]' : 'bg-rose-100 text-rose-700'}`}
                          >
                            {p.inStock ? '● In Stock' : '○ Out of Stock'}
                          </button>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              const newRate = window.prompt(`Enter new price (₹/${p.unit}) for ${p.nameEn}:`, String(p.retailPrice));
                              const num = Number(newRate);
                              if (num > 0) {
                                setProducts((prev) =>
                                  prev.map((x) =>
                                    x.id === p.id
                                      ? { ...x, retailPrice: num, farmerDirectPrice: num, wholesalePrice: num }
                                      : x
                                  )
                                );
                                updateDoc(doc(db, 'products', p.id), {
                                  retailPrice: num,
                                  farmerDirectPrice: num,
                                  wholesalePrice: num,
                                }).catch(() => {});
                                notify(`Updated ${p.nameEn} price to ₹${num}/${p.unit}`);
                              }
                            }}
                            className="flex-1 bg-slate-100 text-slate-800 font-extrabold py-1 rounded-lg text-[10px]"
                          >
                            Edit Price
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const newQty = window.prompt(`Enter updated stock (${p.unit}) for ${p.nameEn}:`, String(p.stockKg));
                              const qNum = Number(newQty);
                              if (!isNaN(qNum) && qNum >= 0) {
                                setProducts((prev) =>
                                  prev.map((x) => (x.id === p.id ? { ...x, stockKg: qNum, inStock: qNum > 0 } : x))
                                );
                                updateDoc(doc(db, 'products', p.id), { stockKg: qNum, inStock: qNum > 0 }).catch(() => {});
                                notify(`Updated ${p.nameEn} stock to ${qNum} ${p.unit}`);
                              }
                            }}
                            className="flex-1 bg-emerald-50 text-[#15803D] font-extrabold py-1 rounded-lg text-[10px]"
                          >
                            Update Stock
                          </button>
                        </div>
                      </div>
                    ))
                )}
              </div>
            ) : profileSubView === 'Pickup History' ? (
              <div className="space-y-1.5">
                {riderPickupHistoryOrders.length === 0 ? (
                  <p className="text-slate-500 font-bold">No pickups recorded yet.</p>
                ) : (
                  riderPickupHistoryOrders.map((o) => (
                    <div key={o.id} className="bg-white p-2.5 rounded-xl flex justify-between">
                      <span className="font-extrabold">#{o.id} • {o.buyerName}</span>
                      <span className="font-extrabold text-[#15803D]">{o.status}</span>
                    </div>
                  ))
                )}
              </div>
            ) : profileSubView === 'Delivery History' ? (
              <div className="space-y-1.5">
                {riderDeliveredOrders.length === 0 ? (
                  <p className="text-slate-500 font-bold">No completed deliveries yet.</p>
                ) : (
                  riderDeliveredOrders.map((o) => (
                    <div key={o.id} className="bg-white p-2.5 rounded-xl flex justify-between">
                      <span className="font-extrabold">#{o.id} • {o.buyerName}</span>
                      <span className="font-extrabold text-[#15803D]">+₹{o.totalRiderPayout || calculateRiderDistanceFee(o.distanceKm || 2.4)}</span>
                    </div>
                  ))
                )}
              </div>
            ) : profileSubView === 'Incentives' ? (
              <div className="space-y-1.5">
                <p className="font-extrabold">Weekly Progress: {currentUser.weeklyOrders || 0} / 100 Deliveries</p>
                <div className="w-full bg-white h-2.5 rounded-full overflow-hidden border">
                  <div className="bg-[#15803D] h-full" style={{ width: `${Math.min(100, currentUser.weeklyOrders || 0)}%` }} />
                </div>
                <p className="text-[10px] text-slate-600">Complete 100 weekly deliveries to earn ₹500 Bonus!</p>
              </div>
            ) : profileSubView === 'Refer & Earn' ? (
              <p className="text-slate-700 font-bold">Share your referral code <span className="bg-white px-2 py-0.5 rounded border font-mono text-[#15803D]">RYTHU{currentUser.mobile?.slice(-4)}</span> with friends in Nellore and earn ₹50 Wallet Cashback!</p>
            ) : profileSubView === 'Help & Support' ? (
              <div className="space-y-2">
                <p className="text-slate-700">24/7 Nellore Support Helpline: <strong>8328261103</strong></p>
                <a href="tel:8328261103" className="inline-block bg-[#15803D] text-white font-extrabold px-4 py-2 rounded-xl">Call Now</a>
              </div>
            ) : profileSubView === 'Bank Withdrawals' || profileSubView === 'Earnings' || profileSubView === 'Wallet' ? (() => {
              const myDelivered = orders.filter(
                (o) => o.status === 'Delivered' && o.driverMobile === currentUser.mobile
              );
              const totalRiderEarned = myDelivered.reduce(
                (sum, o) => sum + Number(o.totalRiderPayout || calculateRiderDistanceFee(o.distanceKm || 2.4)),
                0
              );
              const myRiderPayouts = payoutRecords.filter(
                (pr) => pr.sellerId === currentUser.id || pr.sellerMobile === currentUser.mobile
              );
              const alreadyWithdrawn = myRiderPayouts.reduce(
                (sum, pr) => sum + Number(pr.netPaidAmount || 0),
                0
              );
              const codGrossCollected = myDelivered
                .filter((o) => (o.payMode === 'cod' || o.paymentMethod === 'cod') && o.collectionMethod !== 'qr')
                .reduce((sum, o) => sum + Number(o.total || 0), 0);
              const codAlreadyDeducted = myRiderPayouts.reduce(
                (sum, pr) => sum + Number(pr.codCashDeducted || 0),
                0
              );
              const codCashInHand = Math.max(0, codGrossCollected - codAlreadyDeducted);
              const netAfterCod = totalRiderEarned - alreadyWithdrawn - codCashInHand;
              const pendingWithdrawal = Math.max(0, netAfterCod);

              return (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-1.5 text-center">
                    <div className="bg-white p-2 rounded-xl border border-emerald-200">
                      <span className="text-[9px] font-bold text-slate-400 block">Total Earned</span>
                      <strong className="text-xs font-extrabold text-slate-900">₹{totalRiderEarned}</strong>
                    </div>
                    <div className="bg-amber-50 p-2 rounded-xl border border-amber-300">
                      <span className="text-[9px] font-bold text-amber-800 block">COD Cash in Hand (-)</span>
                      <strong className="text-xs font-extrabold text-amber-900">₹{codCashInHand}</strong>
                    </div>
                    <div className="bg-white p-2 rounded-xl border border-emerald-200">
                      <span className="text-[9px] font-bold text-slate-400 block">Already Paid</span>
                      <strong className="text-xs font-extrabold text-[#15803D]">₹{alreadyWithdrawn}</strong>
                    </div>
                    <div className="bg-emerald-50 p-2 rounded-xl border border-emerald-300">
                      <span className="text-[9px] font-bold text-[#0F5132] block">Net Payable</span>
                      <strong className="text-xs font-extrabold text-[#15803D]">₹{pendingWithdrawal}</strong>
                    </div>
                  </div>

                  <div className="bg-white p-2.5 rounded-xl border border-slate-100 text-[10px] space-y-1">
                    <p>
                      Bank / UPI: <strong>{currentUser.bankAccount || currentUser.upiId || 'Not set in Profile'}</strong>
                    </p>
                    <p>
                      Deliveries Completed: <strong>{myDelivered.length}</strong> • COD Cash in Hand: <strong className="text-amber-800">₹{codCashInHand}</strong>
                    </p>
                    {netAfterCod < 0 && (
                      <p className="text-rose-700 font-extrabold">
                        Note: COD Cash in Hand exceeds earnings by ₹{Math.abs(netAfterCod)} (to deposit with Admin).
                      </p>
                    )}
                  </div>

                  {pendingWithdrawal > 0 && (
                    <button
                      type="button"
                      onClick={async () => {
                        const reqId = 'wreq_' + Date.now();
                        const reqObj = {
                          id: reqId,
                          category: 'rider_withdrawal_request',
                          tag: `RIDER WITHDRAWAL • ₹${pendingWithdrawal}`,
                          targetUserId: null,
                          message: `Delivery Partner ${currentUser.name} (+91 ${currentUser.mobile}) requested bank withdrawal of ₹${pendingWithdrawal} (after deducting ₹${codCashInHand} COD cash in hand).`,
                          createdAt: Date.now(),
                          date: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
                        };
                        setBroadcastOffers((prev) => [reqObj, ...prev]);
                        await setDoc(doc(db, 'broadcastOffers', reqId), reqObj).catch(() => {});
                        notify(`Withdrawal request for ₹${pendingWithdrawal} sent to Admin!`);
                      }}
                      className="w-full bg-[#15803D] text-white font-extrabold py-2.5 rounded-xl text-[11px] shadow-sm"
                    >
                      Request Net Withdrawal (₹{pendingWithdrawal}) →
                    </button>
                  )}

                  {myDelivered.length > 0 && (
                    <div className="space-y-1">
                      <p className="text-[9.5px] font-extrabold text-slate-600 uppercase">
                        Recent Delivery Earnings ({myDelivered.length})
                      </p>
                      {myDelivered.slice(0, 6).map((o) => {
                        const earned = Number(o.totalRiderPayout || calculateRiderDistanceFee(o.distanceKm || 2.4));
                        return (
                          <div key={o.id} className="bg-white p-2 rounded-xl flex justify-between items-center border border-slate-100 text-[10px]">
                            <div>
                              <span className="font-extrabold">#{o.id}</span> • {o.distanceKm || 2.4} km
                            </div>
                            <span className="font-extrabold text-[#15803D]">+₹{earned}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()
            : profileSubView === 'Wholesale Buyers' || profileSubView === 'Retail Buyers' ? (
              <div className="space-y-1.5">
                {orders.filter((o) => o.buyerRole === (profileSubView === 'Wholesale Buyers' ? 'wholesale' : 'retail')).length === 0 ? (
                  <p className="text-slate-500 font-bold">No {profileSubView.toLowerCase()} orders yet.</p>
                ) : (
                  orders
                    .filter((o) => o.buyerRole === (profileSubView === 'Wholesale Buyers' ? 'wholesale' : 'retail'))
                    .map((bo) => (
                      <div key={bo.id} className="bg-white p-2 rounded-xl flex justify-between">
                        <span className="font-extrabold">#{bo.id} • {bo.buyerName}</span>
                        <span className="font-extrabold text-[#15803D]">₹{bo.total}</span>
                      </div>
                    ))
                )}
              </div>
            ) : profileSubView === 'Stock Alerts' ? (
              <div className="space-y-1.5">
                {products.filter((p) => p.farmerId === currentUser.id && isProductLowStock(p)).length === 0 ? (
                  <p className="text-emerald-700 font-bold">All your listed products have healthy stock levels (Farmer Milk excluded from alerts).</p>
                ) : (
                  products
                    .filter((p) => p.farmerId === currentUser.id && isProductLowStock(p))
                    .map((lp) => (
                      <div key={lp.id} className="bg-white p-2.5 rounded-xl flex justify-between items-center border border-rose-200">
                        <div>
                          <span className="font-extrabold text-slate-900">{lp.nameEn}</span>
                          <p className="text-[9px] text-slate-500">Alert Limit: ≤ {getProductLowStockThreshold(lp)} {lp.unit}</p>
                        </div>
                        <span className="font-extrabold text-rose-600">{lp.stockKg || 0} {lp.unit} left</span>
                      </div>
                    ))
                )}
              </div>
            ) : (
              <p className="text-slate-700">
                <strong>{profileSubView}</strong> is active for <strong>{currentUser.name}</strong> ({currentUser.address || 'Nellore'}). Need help? Call <strong>8328261103</strong>.
              </p>
            )}
          </div>
        )}

<div className="bg-white rounded-3xl p-2 shadow-sm border border-slate-100 divide-y divide-slate-100">
          {roleMenuOptions.map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={opt.action}
              className="w-full px-3.5 py-3 flex items-center justify-between text-left hover:bg-slate-50 transition"
            >
              <span className="font-extrabold text-slate-800">{opt.label}</span>
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </button>
          ))}
        </div>

        <button onClick={handleStrictLogout} className="w-full bg-slate-900 text-white font-extrabold py-3.5 rounded-2xl shadow-md flex items-center justify-center space-x-2">
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>

        <div className="space-y-2 pt-1">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setShowPrivacyModal(true)}
              className="w-full bg-white border border-slate-200 text-slate-800 font-extrabold py-3 rounded-2xl shadow-sm flex items-center justify-center space-x-1.5"
            >
              <ShieldCheck className="h-4 w-4 text-[#15803D]" />
              <span>Privacy Policy</span>
            </button>

            <button
              type="button"
              onClick={() => setShowTermsModal(true)}
              className="w-full bg-white border border-slate-200 text-slate-800 font-extrabold py-3 rounded-2xl shadow-sm flex items-center justify-center space-x-1.5"
            >
              <ClipboardList className="h-4 w-4 text-[#15803D]" />
              <span>Terms & Conditions</span>
            </button>
          </div>

          {r !== 'admin' && (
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
              className="w-full bg-rose-50 border border-rose-200 text-rose-700 font-extrabold py-3 rounded-2xl shadow-sm flex items-center justify-center space-x-1.5"
            >
              <Trash2 className="h-4 w-4" />
              <span>Delete Account</span>
            </button>
          )}
        </div>

        {renderLegalModals()}

        {/* DELETE ACCOUNT MODAL (REASON SELECTION -> EMAIL OTP -> PERMANENT DELETE) */}
        {showDeleteAccountModal && r !== 'admin' && (
          <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-5 max-w-sm w-full space-y-3.5 shadow-2xl border border-rose-200 text-xs">
              <div className="flex items-start justify-between border-b pb-2.5">
                <div>
                  <span className="bg-rose-100 text-rose-700 text-[9px] font-extrabold px-2 py-0.5 rounded uppercase">
                    Permanent Action
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900 mt-1">Delete Account</h3>
                  <p className="text-[10px] font-bold text-slate-500">
                    {currentUser.name} ({currentUser.email})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDeleteAccountModal(false)}
                  className="h-7 w-7 rounded-full bg-slate-100 text-slate-600 font-extrabold flex items-center justify-center"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-extrabold text-slate-600 uppercase block">
                  1. Select Reason for Deleting Account *
                </label>
                <div className="space-y-1.5">
                  {[
                    'No longer using the app',
                    'Delivery / Service not available in my area',
                    'Created a duplicate account',
                    'Privacy or data concerns',
                    'Other reason',
                  ].map((rs) => (
                    <button
                      key={rs}
                      type="button"
                      onClick={() => {
                        setDeleteReason(rs);
                        setDeleteErrorMsg('');
                      }}
                      className={`w-full p-2.5 rounded-xl border text-left font-bold flex items-center justify-between transition ${deleteReason === rs ? 'border-rose-500 bg-rose-50 text-rose-800' : 'border-slate-200 bg-slate-50 text-slate-700'}`}
                    >
                      <span>{rs}</span>
                      {deleteReason === rs && <Check className="h-4 w-4 text-rose-600" />}
                    </button>
                  ))}
                </div>

                {deleteReason === 'Other reason' && (
                  <input
                    type="text"
                    value={deleteCustomReason}
                    onChange={(e) => setDeleteCustomReason(e.target.value)}
                    placeholder="Please specify your reason..."
                    className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-bold mt-1"
                  />
                )}
              </div>

              {deleteErrorMsg && (
                <p className="text-rose-700 bg-rose-50 border border-rose-200 p-2.5 rounded-xl font-bold">
                  {deleteErrorMsg}
                </p>
              )}

              {!deleteOtpSent ? (
                <button
                  type="button"
                  disabled={sendingEmail}
                  onClick={async () => {
                    setDeleteErrorMsg('');
                    if (!currentUser.email || !isValidEmail(currentUser.email)) {
                      setDeleteErrorMsg('No valid registered email found on this account.');
                      return;
                    }
                    if (deleteReason === 'Other reason' && !deleteCustomReason.trim()) {
                      setDeleteErrorMsg('Please enter your reason before continuing.');
                      return;
                    }
                    const sent = await triggerEmailOtp(currentUser.email, currentUser.name);
                    if (sent) {
                      setDeleteOtpSent(true);
                      setDeleteOtpInput('');
                    } else {
                      setDeleteErrorMsg('Could not send OTP to registered email. Please try again.');
                    }
                  }}
                  className="w-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white font-extrabold py-3.5 rounded-2xl shadow-md text-xs"
                >
                  {sendingEmail ? 'Sending OTP to Registered Email...' : 'Delete Account (Send Email OTP)'}
                </button>
              ) : (
                <div className="space-y-2.5 bg-rose-50/70 p-3 rounded-2xl border-2 border-rose-400">
                  <div className="flex items-center justify-between text-[10px] font-bold text-rose-900">
                    <span>OTP sent to {currentUser.email}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        const sent = await triggerEmailOtp(currentUser.email, currentUser.name);
                        if (sent) setDeleteErrorMsg('');
                      }}
                      className="underline font-extrabold"
                    >
                      Resend OTP
                    </button>
                  </div>
                  <input
                    type="tel"
                    maxLength={6}
                    value={deleteOtpInput}
                    onChange={(e) => {
                      setDeleteOtpInput(e.target.value.replace(/\D/g, ''));
                      setDeleteErrorMsg('');
                    }}
                    placeholder="Enter 6-Digit Email OTP"
                    className="w-full bg-white border border-rose-300 rounded-xl py-2.5 text-center text-base font-extrabold tracking-[0.4em]"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!generatedEmailOtp || Date.now() > emailOtpExpiry) {
                        setDeleteErrorMsg('OTP expired. Tap Resend OTP.');
                        return;
                      }
                      if (deleteOtpInput.trim() !== generatedEmailOtp) {
                        setDeleteErrorMsg('Incorrect OTP! Enter the 6-digit code sent to your registered email.');
                        return;
                      }

                      const finalReason =
                        deleteReason === 'Other reason' ? deleteCustomReason.trim() : deleteReason;
                      const deletedUserId = currentUser.id;

                      // Log deletion audit record & permanently remove user + their active products from Firestore
                      await setDoc(doc(db, 'deletedAccountsLog', 'del_' + Date.now()), {
                        userId: deletedUserId,
                        name: currentUser.name,
                        role: currentUser.role,
                        mobile: currentUser.mobile,
                        email: currentUser.email,
                        reason: finalReason,
                        deletedAt: Date.now(),
                      }).catch(() => {});

                      await deleteDoc(doc(db, 'users', deletedUserId)).catch(() => {});
                      const myListedProds = products.filter((p) => p.farmerId === deletedUserId || p.sellerId === deletedUserId);
                      for (const mp of myListedProds) {
                        await deleteDoc(doc(db, 'products', mp.id)).catch(() => {});
                      }

                      setProducts((prev) => prev.filter((p) => p.farmerId !== deletedUserId && p.sellerId !== deletedUserId));
                      setUsers((prev) => {
                        const nextUsers = prev.filter((u) => u.id !== deletedUserId);
                        try { localStorage.setItem('rythu_registered_users', JSON.stringify(nextUsers)); } catch {}
                        return nextUsers;
                      });

                      setShowDeleteAccountModal(false);
                      setGeneratedEmailOtp('');
                      notify('Your account has been permanently deleted.');
                      handleStrictLogout();
                    }}
                    className="w-full bg-rose-700 hover:bg-rose-800 text-white font-extrabold py-3 rounded-xl shadow text-xs"
                  >
                    Submit & Permanently Delete Account
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

const getSellerBuiltInAiReply = (qText, targetLang, roleName) => {
    const lower = (qText || '').toLowerCase().trim();
    const todayStr = new Date().toDateString();
    const myMob = String(currentUser.mobile || '').replace(/\D/g, '');
    const myNameLow = String(currentUser.name || '').trim().toLowerCase();

    // Live Delivery Partner Stats
    const isDeliveryRole = currentUser.role === 'delivery';
    const myRiderDelivered = orders.filter(
      (o) =>
        (o.status === 'Delivered' || o.status === 'Delivery Completed') &&
        (!o.driverMobile ||
          String(o.driverMobile).replace(/\D/g, '') === myMob ||
          String(o.driverName || '').trim().toLowerCase() === myNameLow)
    );
    const riderTodayDelivered = myRiderDelivered.filter(
      (o) => new Date(o.deliveredAt || o.createdAt || Date.now()).toDateString() === todayStr
    );
    const riderTodayEarn = riderTodayDelivered.reduce(
      (s, o) => s + Number(o.totalRiderPayout || calculateRiderDistanceFee(o.distanceKm || 2.4)),
      0
    );
    const riderTotalEarn = myRiderDelivered.reduce(
      (s, o) => s + Number(o.totalRiderPayout || calculateRiderDistanceFee(o.distanceKm || 2.4)),
      0
    );
    const riderCodInHand = myRiderDelivered
      .filter((o) => {
        const pm = String(o.paymentMethod || o.payMode || '').toLowerCase();
        return (pm === 'cod' || pm.includes('cash')) && o.collectionMethod !== 'qr';
      })
      .reduce((s, o) => s + Number(o.total || 0), 0);
    const riderActiveCount = orders.filter(
      (o) =>
        !['Delivered', 'Delivery Completed', 'Not Delivered', 'Order Rejected', 'Cancelled by Customer'].includes(o.status) &&
        ((o.pickupStops || []).some((st) => st.stopStatus === 'Accepted') ||
          ['Order Accepted', 'Order Partially Accepted', 'Order Fully Accepted', 'Partner Assigned', 'Out for Delivery', 'Navigating to Pickup', 'Reached Pickup', 'Order Picked Up', 'Navigating to Customer', 'Reached Customer'].includes(o.status))
    ).length;

    // Live Seller (Farmer / Retail / Wholesale / Restaurant) Stats
    const mySellerDelivered = orders.filter(
      (o) => (o.status === 'Delivered' || o.status === 'Delivery Completed') && doesOrderMatchSeller(o, currentUser)
    );
    const sellerTodayDelivered = mySellerDelivered.filter(
      (o) => new Date(o.deliveredAt || o.createdAt || Date.now()).toDateString() === todayStr
    );
    const sellerTodayEarn = sellerTodayDelivered.reduce((s, o) => {
      const st = (o.pickupStops || []).find((x) => doesOrderMatchSeller({ pickupStops: [x] }, currentUser));
      return s + Number(st?.stopSubtotal || o.total || 0);
    }, 0);
    const sellerTotalEarn = mySellerDelivered.reduce((s, o) => {
      const st = (o.pickupStops || []).find((x) => doesOrderMatchSeller({ pickupStops: [x] }, currentUser));
      return s + Number(st?.stopSubtotal || o.total || 0);
    }, 0);
    const myPayoutsList = (payoutRecords || []).filter((pr) => doesPayoutMatchUser(pr, currentUser));
    const totalSettledPaid = myPayoutsList.reduce((s, p) => s + Number(p.netPaidAmount || 0), 0);
    const pendingSettlement = Math.max(0, (isDeliveryRole ? riderTotalEarn : sellerTotalEarn) - totalSettledPaid);

    // Actionable Navigation Commands
    if (lower.includes('open earnings') || lower.includes('go to earnings') || lower.includes('earnings page') || lower.includes('earnings open')) {
      setShowSellerAiModal(false);
      if (currentUser.role === 'restaurant') setRestTab('payments');
      else setActiveTab('earnings');
      return targetLang === 'English'
        ? `Opening your Earnings & Payments screen now.`
        : `మీ Earnings & Payments పేజీని ఓపెన్ చేస్తున్నాను.`;
    }
    if (lower.includes('open orders') || lower.includes('go to orders') || lower.includes('orders page') || lower.includes('orders open')) {
      setShowSellerAiModal(false);
      if (currentUser.role === 'restaurant') setRestTab('orders');
      else setActiveTab('orders');
      return targetLang === 'English'
        ? `Opening your Orders screen now.`
        : `మీ Orders పేజీని ఓపెన్ చేస్తున్నాను.`;
    }

    // Matches singular "earning" AND plural "earnings", "sampadana", "aadayam", "income", "payout", "payment", "wallet", "cod", "cash"
    const isEarningsQuery = [
      'earning', 'income', 'salary', 'profit', 'payout', 'payment', 'settled', 'pending', 'balance', 'wallet', 'withdraw',
      'sampadana', 'aadayam', 'dabbu', 'karchu', 'cod', 'cash', 'paisa',
      'సంపాదన', 'ఆదాయం', 'డబ్బు', 'వాలెట్', 'పేమెంట్', 'कमाई', 'आय', 'पेमेंट', 'बैलेंस'
    ].some((k) => lower.includes(k));

    if (isEarningsQuery) {
      if (isDeliveryRole) {
        if (targetLang === 'English') {
          return `Live Delivery Partner Earnings (${currentUser.name}):\n• Today's Earnings: ₹${riderTodayEarn} (${riderTodayDelivered.length} deliveries today)\n• Total Delivered Earnings: ₹${riderTotalEarn} (${myRiderDelivered.length} total)\n• Already Paid Out: ₹${totalSettledPaid}\n• Pending Settlement: ₹${pendingSettlement}\n• COD Cash in Hand: ₹${riderCodInHand}\n• Active Orders Available: ${riderActiveCount}`;
        }
        if (targetLang === 'Hindi') {
          return `आपकी लाइव कमाई (${currentUser.name}):\n• आज की कमाई: ₹${riderTodayEarn} (${riderTodayDelivered.length} डिलीवरी)\n• कुल कमाई: ₹${riderTotalEarn} (${myRiderDelivered.length} डिलीवरी)\n• भुगतान हो चुका: ₹${totalSettledPaid}\n• बकाया राशि: ₹${pendingSettlement}\n• COD कैश हाथ में: ₹${riderCodInHand}`;
        }
        return `మీ ఈ రోజు డెలివరీ సంపాదన (${currentUser.name}):\n• ఈ రోజు Earnings: ₹${riderTodayEarn} (${riderTodayDelivered.length} డెలివరీలు)\n• మొత్తం సంపాదన: ₹${riderTotalEarn} (${myRiderDelivered.length} డెలివరీలు)\n• ఇప్పటికే చెల్లించినవి: ₹${totalSettledPaid}\n• పెండింగ్ పేమెంట్: ₹${pendingSettlement}\n• మీ వద్ద ఉన్న COD Cash: ₹${riderCodInHand}\n• యాక్టివ్ ఆర్డర్లు: ${riderActiveCount}`;
      }
      if (targetLang === 'English') {
        return `Live ${roleName} Earnings (${currentUser.name}):\n• Today's Sales: ₹${sellerTodayEarn} (${sellerTodayDelivered.length} orders today)\n• Total Delivered Sales: ₹${sellerTotalEarn} (${mySellerDelivered.length} orders)\n• Settled / Paid Out: ₹${totalSettledPaid}\n• Pending Settlement: ₹${pendingSettlement}\n• Wallet Balance: ₹${currentUser.wallet || 0}`;
      }
      if (targetLang === 'Hindi') {
        return `आपकी लाइव बिक्री और कमाई (${currentUser.name}):\n• आज की बिक्री: ₹${sellerTodayEarn} (${sellerTodayDelivered.length} ऑर्डर)\n• कुल बिक्री: ₹${sellerTotalEarn} (${mySellerDelivered.length} ऑर्डर)\n• सेटल हो चुका: ₹${totalSettledPaid}\n• बकाया भुगतान: ₹${pendingSettlement}`;
      }
      return `మీ ఈ రోజు ${roleName} సంపాదన (${currentUser.name}):\n• ఈ రోజు అమ్మకాలు: ₹${sellerTodayEarn} (${sellerTodayDelivered.length} ఆర్డర్లు)\n• మొత్తం అమ్మకాలు: ₹${sellerTotalEarn} (${mySellerDelivered.length} ఆర్డర్లు)\n• ఇప్పటికే సెటిల్ అయినవి: ₹${totalSettledPaid}\n• పెండింగ్ పేమెంట్: ₹${pendingSettlement}\n• వాలెట్ బ్యాలెన్స్: ₹${currentUser.wallet || 0}`;
    }

    if (lower.includes('order') || lower.includes('accept') || lower.includes('ఆర్డర్') || lower.includes('ऑर्डर')) {
      if (isDeliveryRole) {
        return targetLang === 'English'
          ? `You currently have ${riderActiveCount} active order(s) ready in My Orders, and ${myRiderDelivered.length} completed delivery(ies) (${riderTodayDelivered.length} today). Open the My Orders tab to accept and navigate.`
          : `ప్రస్తుతం మీకు ${riderActiveCount} యాక్టివ్ ఆర్డర్(లు) సిద్ధంగా ఉన్నాయి. మీరు మొత్తం ${myRiderDelivered.length} డెలివరీలు (ఈ రోజు ${riderTodayDelivered.length}) పూర్తి చేశారు. My Orders ట్యాబ్ ఓపెన్ చేసి ఆర్డర్ తీసుకోండి.`;
      }
      return targetLang === 'English'
        ? `As a ${roleName}, you have ${mySellerDelivered.length} delivered order(s) (${sellerTodayDelivered.length} today). New order alerts appear at the top of your Home screen.`
        : `మీ ${roleName} ఖాతాలో మొత్తం ${mySellerDelivered.length} ఆర్డర్లు పూర్తయ్యాయి (ఈ రోజు ${sellerTodayDelivered.length}). కొత్త ఆర్డర్ అలర్ట్స్ Home స్క్రీన్‌లో వస్తాయి.`;
    }

    if (lower.includes('rate') || lower.includes('price') || lower.includes('ధర') || lower.includes('మండి') || lower.includes('मंडी')) {
      return targetLang === 'English'
        ? 'Check Market Rates for live Nellore APMC crop prices or update your product price/stock anytime from Inventory Management.'
        : 'నెల్లూరు APMC మార్కెట్ ధరలను Market Rates లో చూడవచ్చు లేదా మీ ఐటమ్ ధర/స్టాక్‌ను Inventory Management నుండి అప్‌డేట్ చేయవచ్చు.';
    }

    return targetLang === 'English'
      ? `Hi ${currentUser.name}! Ask me: "Today earnings", "Active orders", "COD cash in hand", "Pending settlement", or "Open orders".`
      : `నమస్తే ${currentUser.name}! మీరు "ఈ రోజు నా సంపాదన ఎంత?", "యాక్టివ్ ఆర్డర్లు ఎన్ని?", "COD క్యాష్ ఎంత?", "పెండింగ్ పేమెంట్ ఎంత?" అని అడగవచ్చు.`;
  };

  const handleAskSellerAi = async (rawPrompt) => {
    const promptText = (rawPrompt ?? sellerAiQuery).trim();
    const chosenLang = sellerAiLang || 'Telugu';
    if (!promptText || sellerAiLoading) return;
    const lower = promptText.toLowerCase();
    const hasSensitive =
      /[a-z0-9._-]{2,}@[a-z]{2,}/i.test(promptText) ||
      / [a-z]{4}0[a-z0-9]{6} /i.test(promptText) ||
      / \d{9,18} /.test(promptText.replace(/[\s-]/g, '')) ||
      ['bank account', 'account number', 'ifsc', 'upi', 'cvv', 'pin', 'otp', 'బ్యాంక్', 'అకౌంట్', 'యూపీఐ'].some((k) => lower.includes(k));

    if (hasSensitive) {
      setSellerAiQuery('');
      setSellerAiMessages((prev) => [
        ...prev,
        {
          id: 'sai_sec_' + Date.now(),
          sender: 'ai',
          text:
            chosenLang === 'English'
              ? '🔒 Security Notice: Please do NOT enter Bank Account, IFSC, UPI ID, or OTP here.'
              : chosenLang === 'Hindi'
              ? '🔒 सुरक्षा सूचना: कृपया यहाँ बैंक खाता, IFSC, UPI ID या OTP न लिखें।'
              : '🔒 భద్రతా సూచన: మీ Bank Account, IFSC, UPI ID, లేదా OTP వివరాలు ఇక్కడ ఎంటర్ చేయకండి.',
        },
      ]);
      return;
    }

    setSellerAiMessages((prev) => [...prev, { id: 'su_' + Date.now(), sender: 'user', text: promptText }]);
    setSellerAiQuery('');
    const instantSellerReply = getSellerBuiltInAiReply(promptText, chosenLang, currentUser.role.toUpperCase());
    const isGenericSellerReply =
      instantSellerReply.includes('అని అడగవచ్చు.') ||
      instantSellerReply.includes('Ask me: "Today earnings"');
    if (!isGenericSellerReply) {
      setSellerAiMessages((prev) => [...prev, { id: 'sai_' + Date.now(), sender: 'ai', text: instantSellerReply }]);
      return;
    }
    setSellerAiLoading(true);
    try {
      const res = await fetch('/api/ai-help', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: `[Respond ONLY in ${chosenLang} language. NEVER ask for Bank Account, IFSC, UPI ID, or OTP. Active role is strictly ${currentUser.role.toUpperCase()}, NOT any previous role.] ${promptText}`,
          role: currentUser.role,
          preferredLanguage: chosenLang,
          customerName: `${currentUser.name} (${currentUser.role})`,
          walletBalance: currentUser.wallet || 0,
        }),
      });
      if (!res.ok) throw new Error('fallback');
      const data = await res.json();
      const reply = data?.reply?.trim() || getSellerBuiltInAiReply(promptText, chosenLang, currentUser.role.toUpperCase());
      setSellerAiMessages((prev) => [...prev, { id: 'sai_' + Date.now(), sender: 'ai', text: reply }]);
    } catch {
      const reply = getSellerBuiltInAiReply(promptText, chosenLang, currentUser.role.toUpperCase());
      setSellerAiMessages((prev) => [...prev, { id: 'sai_' + Date.now(), sender: 'ai', text: reply }]);
    } finally {
      setSellerAiLoading(false);
    }
  };

  const renderSellerAiAssistantWidget = () => (
    <>
      {!showSellerAiModal && (
        <button
          type="button"
          onClick={() => setShowSellerAiModal(true)}
          style={{ position: 'fixed', right: '12px', bottom: '78px', zIndex: 45 }}
          className="bg-gradient-to-r from-[#0F5132] to-[#15803D] text-white border-2 border-[#FDE047] px-3.5 py-2.5 rounded-full shadow-xl flex items-center space-x-1.5 text-[11px] font-extrabold active:scale-95 transition"
        >
          <Sparkles className="h-4 w-4 text-[#FDE047]" />
          <span>AI Assist</span>
        </button>
      )}

      {showSellerAiModal && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-3">
          <div className="bg-white rounded-3xl w-full max-w-md max-h-[82vh] flex flex-col shadow-2xl border border-emerald-200 overflow-hidden text-xs">
            <div className="bg-gradient-to-r from-[#0F5132] to-[#15803D] text-white p-4 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="h-9 w-9 rounded-2xl bg-white/15 flex items-center justify-center">
                  <Sparkles className="h-5 w-5 text-[#FDE047]" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm">Rythu Basket AI Assist ({currentUser.role.toUpperCase()})</h3>
                  <p className="text-[10px] text-emerald-100">
                    {sellerAiLang ? `Language: ${sellerAiLang}` : 'Select your language to start'}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-1.5">
                {sellerAiLang && (
                  <button
                    type="button"
                    onClick={() => setSellerAiLang(null)}
                    className="bg-white/15 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full"
                  >
                    Language ▾
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowSellerAiModal(false)}
                  className="h-8 w-8 rounded-full bg-white/15 text-white font-extrabold flex items-center justify-center"
                >
                  ✕
                </button>
              </div>
            </div>

            {!sellerAiLang ? (
              <div className="p-5 space-y-4 bg-[#F8FAFC] text-center">
                <div className="space-y-1">
                  <Globe className="h-8 w-8 text-[#15803D] mx-auto" />
                  <h4 className="text-base font-extrabold text-slate-900">Select your language</h4>
                  <p className="text-[11px] font-bold text-slate-500">మీ భాషను ఎంచుకోండి • अपनी भाषा चुनें</p>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { id: 'Telugu', title: 'తెలుగు', sub: 'Telugu' },
                    { id: 'English', title: 'English', sub: 'English' },
                    { id: 'Hindi', title: 'हिंदी', sub: 'Hindi' },
                  ].map((lOpt) => (
                    <button
                      key={lOpt.id}
                      type="button"
                      onClick={() => {
                        setSellerAiLang(lOpt.id);
                        setSellerAiMessages([
                          {
                            id: 'sw_' + lOpt.id,
                            sender: 'ai',
                            text:
                              lOpt.id === 'English'
                                ? `Hello ${currentUser.name}! Ask me about orders, stock/produce listing, APMC rates, or earnings.`
                                : lOpt.id === 'Hindi'
                                ? `नमस्ते ${currentUser.name}! ऑर्डर, स्टॉक लिस्टिंग या कमाई के बारे में पूछें।`
                                : `నమస్తే ${currentUser.name}! ఆర్డర్లు, ప్రొడక్ట్ లిస్టింగ్, మార్కెట్ ధరలు లేదా Earnings గురించి అడగండి.`,
                          },
                        ]);
                      }}
                      className="bg-white hover:bg-emerald-50 border-2 border-emerald-200 hover:border-[#15803D] rounded-2xl p-3.5 shadow-sm transition space-y-1"
                    >
                      <p className="text-sm font-extrabold text-[#0F5132]">{lOpt.title}</p>
                      <p className="text-[10px] font-bold text-slate-500">{lOpt.sub}</p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className="p-3.5 space-y-2.5 overflow-y-auto flex-1 bg-[#F8FAFC]">
                  {sellerAiMessages.map((m) => (
                    <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 font-semibold leading-relaxed shadow-sm ${m.sender === 'user' ? 'bg-[#15803D] text-white rounded-br-sm' : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'}`}
                      >
                        {m.text}
                      </div>
                    </div>
                  ))}
                  {sellerAiLoading && (
                    <div className="flex justify-start">
                      <div className="bg-white border border-slate-200 rounded-2xl px-3.5 py-2 text-[11px] font-bold text-[#15803D]">
                        Typing answer...
                      </div>
                    </div>
                  )}
                </div>

                <div className="px-3 py-2 bg-emerald-50/70 border-t border-emerald-100 flex space-x-1.5 overflow-x-auto">
                  {(sellerAiLang === 'English'
                    ? ['How to accept orders?', 'Today APMC market rates?', 'How to check earnings?']
                    : sellerAiLang === 'Hindi'
                    ? ['ऑर्डर कैसे स्वीकार करें?', 'आज के मार्केट रेट क्या हैं?', 'कमाई कैसे देखें?']
                    : ['ఆర్డర్స్ ఎలా Accept చేయాలి?', 'మార్కెట్ ధరలు ఎలా చూడాలి?', 'Earnings ఎలా చూడాలి?']
                  ).map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => handleAskSellerAi(chip)}
                      className="flex-shrink-0 bg-white border border-emerald-200 text-[#0F5132] font-extrabold text-[10px] px-2.5 py-1.5 rounded-full shadow-sm"
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAskSellerAi();
                  }}
                  className="p-3 bg-white border-t border-slate-200 flex items-center space-x-2"
                >
                  <input
                    type="text"
                    value={sellerAiQuery}
                    onChange={(e) => setSellerAiQuery(e.target.value)}
                    placeholder="Ask your question..."
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 font-bold text-xs focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sellerAiLoading || !sellerAiQuery.trim()}
                    className="bg-[#15803D] disabled:opacity-50 text-white font-extrabold px-4 py-2.5 rounded-2xl text-xs shadow"
                  >
                    Send
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );

  // =========================================================================
  // 3. CUSTOMER STOREFRONT
  // =========================================================================
  if (currentUser.role === 'customer') {
    const registeredSavedAddr = currentUser.address
      ? [
          {
            id: 'reg_saved_addr',
            tag: 'Saved Profile Address',
            title: currentUser.village || currentUser.streetArea || currentUser.address.split(',')[0],
            full: currentUser.address,
            distance: 'Saved',
            lat: currentUser.lat || 14.4426,
            lng: currentUser.lng || 79.9865,
          },
        ]
      : [];
    const allCustomerAddresses = [
      ...(liveGpsLocation ? [liveGpsLocation] : []),
      ...registeredSavedAddr,
      ...savedAddresses.filter((a) => a.id !== 'live_gps'),
    ];
    const activeAddr =
      allCustomerAddresses.find((a) => a.id === activeAddrId) ||
      liveGpsLocation ||
      allCustomerAddresses[0] || {
        id: 'default_nellore',
        tag: 'Home',
        title: mapPinTitle || 'Nellore',
        full: mapPinFullAddress || 'Nellore, Andhra Pradesh - 524001',
        distance: '2.0 km',
        lat: mapPinCoords.lat || 14.4426,
        lng: mapPinCoords.lng || 79.9865,
      };
    const orderNum = (currentUser.ordersCompleted || 0) + 1;
    const martCartEntries = Object.entries(cart).filter(([id]) => !foodMenuItems.some((fm) => fm.id === id));
    const foodCartEntries = Object.entries(cart).filter(([id]) => foodMenuItems.some((fm) => fm.id === id));
    const isFoodView = customerVertical === 'food';
    const activeCartEntries = isFoodView ? foodCartEntries : martCartEntries;
    const totalUnits = activeCartEntries.reduce((a, [, b]) => a + Number(b || 0), 0);
    const subtotal = activeCartEntries.reduce((sum, [id, qty]) => {
      const p = products.find((x) => x.id === id) || foodMenuItems.find((x) => x.id === id);
      return sum + (p ? Number(p.retailPrice ?? p.price ?? 0) * Number(qty || 0) : 0);
    }, 0);

    let autoTierDiscount = 0;
    let autoTierLabel = '';
    if (offersEnabled && subtotal > 0) {
      if (orderNum <= 2) {
        autoTierDiscount = Math.min(100, Math.round(subtotal * 0.5));
        autoTierLabel = `1st 2 Orders 50% OFF`;
      } else if (orderNum <= 5) {
        autoTierDiscount = Math.min(80, Math.round(subtotal * 0.25));
        autoTierLabel = `Orders 3-5 25% OFF`;
      }
    }

const deliveryFee = subtotal === 0 ? 0 : subtotal >= 149 ? 0 : 20;
    const handlingFee = subtotal === 0 ? 0 : 5;
    const promoDeduction =
      appliedCouponObj && subtotal >= (appliedCouponObj.minOrder || 0)
        ? Number(appliedCouponObj.discount || 0)
        : 0;
    const afterOffersTotal = Math.max(0, subtotal + deliveryFee + handlingFee - autoTierDiscount - promoDeduction);
    const availableWallet = Number(currentUser.wallet || 0);
    const walletDeduction =
      useWalletBalance && availableWallet > 0
        ? Math.min(availableWallet, afterOffersTotal)
        : 0;
    const payableTotal = Math.max(0, afterOffersTotal - walletDeduction);

    const estimatedCashback =
      payMode === 'cred'
        ? Math.max(10, Math.round(payableTotal * 0.08))
        : payMode === 'paytm' || payMode === 'card'
        ? Math.max(5, Math.round(payableTotal * 0.05))
        : orderNum >= 5 && orderNum <= 10
        ? 20
        : 5;

    const paymentAppLaunchUrl = buildPaymentLaunchUrl(payMode, merchantUpiId, payableTotal);

    const handleApplyCouponCode = (codeStr) => {
      const clean = codeStr.trim().toUpperCase();
      const found = couponsList.find((c) => c.active && c.code.toUpperCase() === clean);
      if (!found) {
        notify('Invalid or inactive coupon code.');
        return;
      }
      if (subtotal < (found.minOrder || 0)) {
        notify(`Add ₹${found.minOrder - subtotal} more to apply ${found.code}!`);
        return;
      }
      setAppliedCouponObj(found);
      setPromoInput(found.code);
      notify(`Coupon ${found.code} Applied (-₹${found.discount})!`);
    };

    const getAiWelcomeByLang = (selectedLng) => {
      if (selectedLng === 'English') {
        return `Hello ${currentUser.name}! I am Rythu Basket AI Assistant. Ask me anything about your orders, delivery charges, coupons, wallet balance, or refunds.`;
      }
      if (selectedLng === 'Hindi') {
        return `नमस्ते ${currentUser.name}! मैं Rythu Basket AI Assistant हूँ। आप अपने ऑर्डर, डिलीवरी, कूपन, वॉलेट या रिफंड के बारे में कुछ भी पूछ सकते हैं।`;
      }
      return `నమస్తే ${currentUser.name}! నేను Rythu Basket AI Assistant. డెలివరీ, కూపన్లు, వాలెట్, లేదా ఆర్డర్ సమస్యల గురించి ఏదైనా అడగండి!`;
    };

    const handleSelectAiLanguage = (selectedLng) => {
      setAiSelectedLang(selectedLng);
      setAiMessages([
        {
          id: 'ai_welcome_' + selectedLng,
          sender: 'ai',
          text: getAiWelcomeByLang(selectedLng),
        },
      ]);
    };

    const getBuiltInRythuReply = (questionText, targetLang = aiSelectedLang || 'Telugu') => {
      const qRaw = questionText.trim();
      const qLower = qRaw
        .toLowerCase()
        .replace(/\bhome to order\b/g, 'how to order')
        .replace(/\bhw\b/g, 'how')
        .replace(/\bordr(s)?\b/g, 'order$1')
        .replace(/\bprod(uct|ct)?\b/g, 'product')
        .replace(/\bpri(ce|ze|z)?\b/g, 'price')
        .replace(/\bdeliv(er)?y?\b/g, 'delivery')
        .replace(/\bwal(et|let)?\b/g, 'wallet')
        .replace(/\bcupon(s)?\b/g, 'coupon$1')
        .replace(/\brefnd\b/g, 'refund');

      const myCustOrders = orders.filter((o) => doesOrderMatchCustomer(o, currentUser));
      const latestOrd = myCustOrders[0];
      const activeCodes = couponsList
        .filter((c) => c.active)
        .map((c) => `${c.code} (₹${c.discount} OFF, Min ₹${c.minOrder})`)
        .join(', ');

      const uniqueFoodHotels = Array.from(
        new Map(
          foodMenuItems.map((fm) => {
            const hName = String(fm.restaurantName || 'Nellore Hotel').split('•')[0].trim();
            return [hName, hName];
          })
        ).values()
      );

      if (
        qLower.includes('food') || qLower.includes('restaurant') || qLower.includes('hotel') ||
        qLower.includes('biryani') || qLower.includes('dosa') || qLower.includes('idli') ||
        qLower.includes('tiffin') || qLower.includes('meals') || qLower.includes('snack') ||
        qLower.includes('samosa') || qLower.includes('non-veg') || qLower.includes('non veg') ||
        qRaw.includes('ఫుడ్') || qRaw.includes('రెస్టారెంట్') || qRaw.includes('హోటల్') ||
        qRaw.includes('బిర్యానీ') || qRaw.includes('టిఫిన్') || qRaw.includes('భోజనం')
      ) {
        const matchedDishes = foodMenuItems.filter((d) => {
          const dEn = (d.nameEn || '').toLowerCase();
          const dTe = d.nameTe || '';
          const dCat = (d.cuisineCat || '').toLowerCase();
          const dRest = (d.restaurantName || '').toLowerCase();
          const dType = (d.foodType || '').toLowerCase();
          if (qLower.includes('non-veg') || qLower.includes('non veg')) return dType.includes('non-veg');
          if (qLower.includes('biryani') || qRaw.includes('బిర్యానీ')) return dEn.includes('biryani') || dCat.includes('biryani');
          if (qLower.includes('dosa') || qLower.includes('idli') || qLower.includes('tiffin') || qRaw.includes('టిఫిన్')) return dCat.includes('tiffin') || dEn.includes('dosa') || dEn.includes('idli');
          if (qLower.includes('meals') || qRaw.includes('భోజనం')) return dCat.includes('meal') || dEn.includes('meal');
          if (qLower.includes('snack') || qLower.includes('samosa')) return dCat.includes('snack') || dEn.includes('samosa');
          const words = qLower.split(/[^a-z0-9\u0c00-\u0c7f]+/).filter((w) => w.length >= 3 && !['food', 'delivery', 'restaurant', 'restaurants', 'hotel', 'hotels', 'menu', 'price', 'rate'].includes(w));
          return words.some((w) => dEn.includes(w) || dTe.includes(w) || dCat.includes(w) || dRest.includes(w));
        });

        const dishSummaryList = (matchedDishes.length > 0 ? matchedDishes : foodMenuItems.slice(0, 5)).map((d) => {
          const rName = String(d.restaurantName || '').split('•')[0].trim();
          return `${d.nameEn} (${d.foodType || 'Veg'}, ₹${d.price}) from ${rName} [~${d.prepMins || 15} mins]`;
        });

        if (targetLang === 'English') {
          return `Food Delivery on Rythu Basket:\n• Restaurants: ${uniqueFoodHotels.join(', ')}\n• Available Dishes: ${dishSummaryList.join(' • ')}\n• Tip: Tap "Food Delivery" on Home, open any restaurant, use its search bar or "Menu" button, and order with code TIFFIN20 (₹20 OFF)!`;
        }
        if (targetLang === 'Hindi') {
          return `Rythu Basket Food Delivery:\n• उपलब्ध होटल/रेस्टोरेंट: ${uniqueFoodHotels.join(', ')}\n• डिशेज़: ${dishSummaryList.join(' • ')}\n• कूपन TIFFIN20 से ₹20 की छूट पाएं।`;
        }
        return `Rythu Basket Food Delivery వివరాలు:\n• అందుబాటులో ఉన్న హోటళ్లు/రెస్టారెంట్లు: ${uniqueFoodHotels.join(', ')}\n• డిష్ ధరలు & వివరాలు: ${dishSummaryList.join(' • ')}\n• Home లో "Food Delivery" నొక్కి మీకు నచ్చిన రెస్టారెంట్ ఓపెన్ చేసి ఆర్డర్ చేయవచ్చు (కోడ్ TIFFIN20 తో ₹20 OFF)!`;
      }

      if (
        qLower.includes('how to order') ||
        qLower.includes('how do i order') ||
        qLower.includes('order a product') ||
        qLower.includes('place order') ||
        qLower.includes('ela order') ||
        qLower.includes('order ela') ||
        qLower.includes('ఎలా ఆర్డర్') ||
        qLower.includes('ఆర్డర్ ఎలా') ||
        qLower.includes('कैसे ऑर्डर')
      ) {
        if (targetLang === 'English') {
          return `How to order on Rythu Basket:\n1. On the Home screen, search or tap any category/item or switch to Food Delivery.\n2. Tap "Add +" to add items to your Cart.\n3. Open Cart → tap "Proceed to Checkout".\n4. Confirm your Nellore delivery address, apply a coupon or Wallet balance if needed, choose payment (UPI / Card / COD), and place your order!`;
        }
        if (targetLang === 'Hindi') {
          return `Rythu Basket पर ऑर्डर कैसे करें:\n1. होम स्क्रीन पर आइटम या कैटेगरी चुनें।\n2. "Add +" दबाकर Cart में जोड़ें।\n3. Cart खोलें और "Proceed to Checkout" पर क्लिक करें।\n4. पता, कूपन/वॉलेट और पेमेंट विकल्प (UPI / Card / COD) चुनकर ऑर्डर पूरा करें।`;
        }
        return `Rythu Basket లో ఆర్డర్ చేసే విధానం:\n1. Home పేజీలో Fresh Mart లేదా Food Delivery లో మీకు కావాల్సిన ఐటమ్/డిష్ ఎంచుకోండి.\n2. "Add +" నొక్కి Cart లోకి చేర్చండి.\n3. Cart ఓపెన్ చేసి "Proceed to Checkout" నొక్కండి.\n4. Delivery Address కన్ఫర్మ్ చేసి, కూపన్ లేదా Wallet బ్యాలెన్స్ ఉంటే ఉపయోగించి, UPI / Card / COD ద్వారా పేమెంట్ చేసి ఆర్డర్ పూర్తి చేయండి!`;
      }

      if (qLower.includes('daily essential') || qLower.includes('essentials') || qLower.includes('రోజువారీ')) {
        const essentialNames = dailyEssentialCats.map((c) => `${c.labelEn} (${c.labelTe})`);
        const essentialItems = products
          .filter((p) => dailyEssentialCats.some((c) => c.labelEn === p.cat))
          .slice(0, 6)
          .map((p) => `${p.nameEn} (₹${p.retailPrice}/${p.packLabel || p.unit})`);
        if (targetLang === 'English') {
          return `Daily Essentials categories in Rythu Basket:\n• ${essentialNames.join('\n• ')}\n\nPopular items available right now: ${essentialItems.join(', ')}.`;
        }
        if (targetLang === 'Hindi') {
          return `Rythu Basket में Daily Essentials श्रेणियाँ:\n• ${essentialNames.join('\n• ')}\n\nउपलब्ध आइटम: ${essentialItems.join(', ')}.`;
        }
        return `Daily Essentials కింద ఈ విభాగాలు & ఐటమ్స్ ఉన్నాయి:\n• ${essentialNames.join('\n• ')}\n\nప్రస్తుతం అందుబాటులో ఉన్న ముఖ్యమైన ఐటమ్స్: ${essentialItems.join(', ')}.`;
      }

      if (qLower.includes('categor') || qLower.includes('కేటగిరీ') || qLower.includes('ఏమేమి ఉన్నాయి') || qLower.includes('em em unnayi')) {
        const allCatNames = categoriesList.map((c) => `${c.labelEn} (${c.labelTe})`);
        if (targetLang === 'English') {
          return `Available Categories in Rythu Basket (${categoriesList.length}):\n• ${allCatNames.join('\n• ')}`;
        }
        if (targetLang === 'Hindi') {
          return `Rythu Basket की श्रेणियाँ (${categoriesList.length}):\n• ${allCatNames.join('\n• ')}`;
        }
        return `Rythu Basket లో ఉన్న మొత్తం కేటగిరీలు (${categoriesList.length}):\n• ${allCatNames.join('\n• ')}`;
      }

      if (
        qLower.includes('support') ||
        qLower.includes('help') ||
        qLower.includes('contact') ||
        qLower.includes('call') ||
        qLower.includes('సహాయం') ||
        qLower.includes('सहायता')
      ) {
        if (targetLang === 'English') {
          return 'For customer support or order assistance, call our Rythu Basket Nellore helpline at 8328261103.';
        }
        if (targetLang === 'Hindi') {
          return 'सहायता या ऑर्डर सपोर्ट के लिए Rythu Basket हेल्पलाइन 8328261103 पर कॉल करें।';
        }
        return 'సహాయం లేదా ఆర్డర్ వివరాల కోసం Rythu Basket హెల్ప్‌లైన్ నంబర్ 8328261103 కు కాల్ చేయండి.';
      }

      if (
        qLower.includes('where is my order') ||
        qLower.includes('track') ||
        qLower.includes('status') ||
        qLower.includes('ఎక్కడ ఉంది') ||
        qLower.includes('ఆర్డర్ స్టేటస్') ||
        qLower.includes('ऑर्डर कहाँ')
      ) {
        if (targetLang === 'English') {
          return !latestOrd
            ? 'You have not placed any order yet. Browse fresh vegetables, fruits, food delivery, or daily essentials on the Home page to order!'
            : `Your latest order #${latestOrd.id} status is "${latestOrd.status}" (Total: ₹${latestOrd.total}). Open the Orders tab to track it live.`;
        }
        if (targetLang === 'Hindi') {
          return !latestOrd
            ? 'आपने अभी तक कोई ऑर्डर नहीं किया है। होम पेज से आइटम चुनकर ऑर्डर करें!'
            : `आपके नवीनतम ऑर्डर #${latestOrd.id} की स्थिति "${latestOrd.status}" है (कुल: ₹${latestOrd.total})। लाइव ट्रैक के लिए Orders टैब देखें।`;
        }
        return !latestOrd
          ? 'మీరు ఇంకా ఎలాంటి ఆర్డర్ ప్లేస్ చేయలేదు. Home పేజీ నుండి తాజా కూరగాయలు, పండ్లు, లేదా Food Delivery ఐటమ్స్ ఆర్డర్ చేసుకోవచ్చు!'
          : `మీ లేటెస్ట్ ఆర్డర్ #${latestOrd.id} ప్రస్తుత స్టేటస్: "${latestOrd.status}" (మొత్తం: ₹${latestOrd.total}). Orders ట్యాబ్‌లో Live Track చూడవచ్చు.`;
      }

      if (
        qLower.includes('coupon') ||
        qLower.includes('offer') ||
        qLower.includes('promo') ||
        qLower.includes('discount') ||
        qLower.includes('కూపన్') ||
        qLower.includes('ఆఫర్') ||
        qLower.includes('कूपन')
      ) {
        if (targetLang === 'English') {
          return activeCodes
            ? `Available coupons right now: ${activeCodes}. Also use TIFFIN20 (₹20 OFF) on Food Delivery!`
            : '50% OFF is automatically applied on your first 2 orders!';
        }
        if (targetLang === 'Hindi') {
          return activeCodes
            ? `उपलब्ध कूपन: ${activeCodes}। चेकआउट पेज पर कोड लागू करें!`
            : 'आपके पहले 2 ऑर्डर पर 50% की छूट अपने आप लागू होती है!';
        }
        return activeCodes
          ? `ప్రస్తుతం అందుబాటులో ఉన్న కూపన్లు: ${activeCodes} (మరియు Food Delivery కి TIFFIN20). Checkout పేజీలో ఈ కోడ్ Apply చేయండి!`
          : 'మొదటి 2 ఆర్డర్లపై 50% OFF ఆటోమేటిక్‌గా వర్తిస్తుంది!';
      }

      if (
        qLower.includes('wallet') ||
        qLower.includes('balance') ||
        qLower.includes('cashback') ||
        qLower.includes('వాలెట్') ||
        qLower.includes('बैलेंस') ||
        qLower.includes('वॉलेट')
      ) {
        if (targetLang === 'English') {
          return `Your Rythu Wallet balance is ₹${currentUser.wallet || 0}. Tap the Wallet button at the top or tick "Use Rythu Wallet Balance" at Checkout to redeem it.`;
        }
        if (targetLang === 'Hindi') {
          return `आपके Rythu Wallet में ₹${currentUser.wallet || 0} बैलेंस है। चेकआउट पर इसे उपयोग करें।`;
        }
        return `మీ Rythu Wallet లో ప్రస్తుతం ₹${currentUser.wallet || 0} బ్యాలెన్స్ ఉంది. పైన ఉన్న Wallet బటన్ నొక్కి వివరాలు చూడవచ్చు లేదా Checkout లో ఉపయోగించుకోవచ్చు.`;
      }

      if (
        qLower.includes('delivery') ||
        qLower.includes('free') ||
        qLower.includes('charge') ||
        qLower.includes('డెలివరీ') ||
        qLower.includes('डिलीवरी')
      ) {
        if (targetLang === 'English') {
          return 'Delivery is FREE on orders ₹149 and above! A ₹20 delivery charge applies below ₹149, plus ₹5 handling fee.';
        }
        if (targetLang === 'Hindi') {
          return '₹149 और उससे अधिक के ऑर्डर पर डिलीवरी बिल्कुल मुफ़्त है! ₹149 से कम पर ₹20 डिलीवरी शुल्क और ₹5 हैंडलिंग शुल्क लगता है।';
        }
        return '₹149 మరియు అంతకంటే ఎక్కువ ఆర్డర్లపై డెలివరీ పూర్తిగా FREE! ₹149 కంటే తక్కువ ఆర్డర్లకు ₹20 డెలివరీ ఛార్జ్ మరియు ₹5 హ్యాండ్లింగ్ ఫీజు వర్తిస్తుంది.';
      }

      if (
        qLower.includes('damage') ||
        qLower.includes('refund') ||
        qLower.includes('concern') ||
        qLower.includes('expired') ||
        qLower.includes('replace') ||
        qLower.includes('రీఫండ్') ||
        qLower.includes('డ్యామేజ్') ||
        qLower.includes('रिफंड') ||
        qLower.includes('खराब')
      ) {
        if (targetLang === 'English') {
          return 'For any damaged, expired, or missing item within 5 hours of delivery, open Orders → View Order Summary → tap "Raise a Concern" on that item, follow the steps, or call 8328261103.';
        }
        if (targetLang === 'Hindi') {
          return 'डिलीवरी के 5 घंटे के भीतर खराब, एक्सपायर या कम आइटम के लिए Orders → View Order Summary में जाकर "Raise a Concern" पर क्लिक करें या 8328261103 पर कॉल करें।';
        }
        return 'డెలివరీ అయిన 5 గంటల్లోపు ఏదైనా ఐటమ్ డ్యామేజ్/ఎక్స్‌పైర్/తక్కువగా వస్తే, Orders → View Order Summary లో ఆ ఐటమ్ కింద "Raise a Concern" నొక్కి రీఫండ్ లేదా రీప్లేస్‌మెంట్ పొందవచ్చు. సహాయం కోసం 8328261103 కు కాల్ చేయండి.';
      }

      const stopWords = new Set([
        'how', 'to', 'order', 'a', 'an', 'product', 'item', 'items', 'kinda', 'em', 'emi', 'unnayi', 'unnai',
        'entha', 'enti', 'ela', 'ekkada', 'eppudu', 'cheppu', 'cheppandi', 'rate', 'price', 'cost',
        'available', 'stock', 'in', 'the', 'what', 'are', 'is', 'for', 'and', 'of', 'to', 'me', 'my',
        'ధర', 'ఎంత', 'ఏమి', 'ఉన్నాయి', 'కింద', 'చెప్పండి', 'కావాలి'
      ]);
      const tokens = qLower
        .replace(/[^a-z0-9\u0c00-\u0c7f\s]/gi, ' ')
        .split(/\s+/)
        .filter((tk) => tk.length >= 3 && !stopWords.has(tk));

      const matchedProducts = tokens.length === 0 ? [] : products.filter((p) => {
        const enWords = (p.nameEn || '').toLowerCase().split(/[^a-z0-9]+/);
        const te = (p.nameTe || '').toLowerCase();
        const catWords = (p.cat || '').toLowerCase().split(/[^a-z0-9]+/);
        return tokens.some((tk) =>
          enWords.some((w) => w.startsWith(tk) || (tk.startsWith(w) && w.length >= 4)) ||
          te.includes(tk) ||
          catWords.some((w) => w.startsWith(tk) && w.length >= 4)
        );
      });

      if (matchedProducts.length > 0) {
        const itemLines = matchedProducts.slice(0, 5).map((p) => {
          const stockInfo = p.inStock ? `In Stock (${p.stockKg || 0} ${p.unit || 'Kg'})` : 'Out of Stock';
          return `${p.nameEn} (${p.nameTe}, ${p.packLabel || '1 ' + (p.unit || 'Kg')}): ₹${p.retailPrice} (MRP ₹${p.mrp}) • ${stockInfo}`;
        });
        if (targetLang === 'English') {
          return `Matching items & live prices in Rythu Basket:\n• ${itemLines.join('\n• ')}`;
        }
        if (targetLang === 'Hindi') {
          return `Rythu Basket में उपलब्ध आइटम और कीमतें:\n• ${itemLines.join('\n• ')}`;
        }
        return `మీరు అడిగిన ఐటమ్స్ ప్రస్తుత ధరలు & స్టాక్ వివరాలు:\n• ${itemLines.join('\n• ')}`;
      }

      if (targetLang === 'English') {
        return `I can help with Food Delivery & restaurants, how to order, order tracking, delivery charges, coupons, wallet balance, refunds, or specific item prices (like Biryani, Dosa, Milk, Tomato, Rice). Or call 8328261103 for support.`;
      }
      if (targetLang === 'Hindi') {
        return `मैं फूड डिलीवरी, ऑर्डर करने का तरीका, ऑर्डर ट्रैकिंग, डिलीवरी चार्ज, कूपन, वॉलेट या किसी आइटम की कीमत में मदद कर सकता हूँ। सहायता के लिए 8328261103 पर कॉल करें।`;
      }
      return `మీరు "${qRaw}" గురించి అడిగారు. Food Delivery & రెస్టారెంట్లు, ఆర్డర్ ఎలా చేయాలి, ఆర్డర్ స్టేటస్, డెలివరీ ఛార్జీలు, కూపన్లు, వాలెట్, రీఫండ్ లేదా ఐటమ్ ధరల గురించి అడగండి లేదా 8328261103 కు కాల్ చేయండి.`;
    };

    const containsSensitiveFinancialData = (txt) => {
      const lower = txt.toLowerCase();
      const hasUpi = /[a-z0-9._-]{2,}@[a-z]{2,}/i.test(txt);
      const hasIfsc = /[a-z]{4}0[a-z0-9]{6}/i.test(txt);
      const hasLongDigits = /\d{9,18}/.test(txt.replace(/[\s-]/g, ''));
      const sensitiveKeywords = [
        'bank account', 'account number', 'account no', 'a/c', 'ifsc', 'upi',
        'gpay id', 'phonepe id', 'paytm id', 'cvv', 'pin', 'otp', 'card number',
        'debit card', 'credit card', 'aadhaar', 'aadhar', 'pan card',
        'బ్యాంక్', 'అకౌంట్', 'యూపీఐ', 'పిన్', 'ఓటీపీ', 'కార్డు',
        'बैंक', 'खाता', 'यूपीआई', 'पिन', 'ओटीपी', 'कार्ड'
      ];
      return hasUpi || hasIfsc || hasLongDigits || sensitiveKeywords.some((k) => lower.includes(k));
    };

    const getSensitiveDataWarningReply = (targetLang) => {
      if (targetLang === 'English') {
        return '🔒 Security Notice: For your safety, please do NOT share your Bank Account Number, IFSC, UPI ID, Card details, CVV, or OTP here. Our AI Assist never asks for or stores sensitive financial details.';
      }
      if (targetLang === 'Hindi') {
        return '🔒 सुरक्षा सूचना: आपकी सुरक्षा के लिए कृपया यहाँ अपना बैंक खाता नंबर, IFSC, UPI ID, कार्ड विवरण, CVV या OTP साझा न करें। हमारा AI Assist कभी भी संवेदनशील जानकारी नहीं मांगता है।';
      }
      return '🔒 భద్రతా సూచన: మీ భద్రత కోసం దయచేసి మీ Bank Account Number, IFSC, UPI ID, Card వివరాలు, CVV, లేదా OTP ఇక్కడ ఎంటర్ చేయకండి. మా AI Assist ఎలాంటి సున్నితమైన బ్యాంక్/యూపీఐ వివరాలను తీసుకోదు లేదా సేవ్ చేయదు.';
    };

    const handleAskCustomerAi = async (rawPrompt) => {
      const promptText = (rawPrompt ?? aiQueryInput).trim();
      const chosenLang = aiSelectedLang || 'Telugu';
      if (!promptText || aiIsLoading) return;
      if (containsSensitiveFinancialData(promptText)) {
        setAiQueryInput('');
        setAiMessages((prev) => [
          ...prev,
          { id: 'ai_sec_' + Date.now(), sender: 'ai', text: getSensitiveDataWarningReply(chosenLang) },
        ]);
        return;
      }
      const userMsg = { id: 'u_' + Date.now(), sender: 'user', text: promptText };
      setAiMessages((prev) => [...prev, userMsg]);
      setAiQueryInput('');
      setAiIsLoading(true);

      // SMART AI ORDER-TO-CHECKOUT ACTION: detects specific items & navigates straight to Checkout so customer only completes payment
      const pLow = promptText.toLowerCase();
      const wantsAutoOrder = [
        'order ', 'add ', 'buy ', 'checkout', 'cart lo', 'order ches', 'order pett', 'kavale', 'kavali', 'theesko',
        'ఆర్డర్', 'కావాలి', 'చేర్చు', 'కొను'
      ].some((kw) => pLow.includes(kw));

      if (wantsAutoOrder && !pLow.includes('how to order') && !pLow.includes('ela order') && !pLow.includes('status') && !pLow.includes('where is')) {
        const allCatalog = [...(products || []), ...(foodMenuItems || [])];
        const qtyWords = { one: 1, okati: 1, two: 2, rendu: 2, three: 3, moodu: 3, four: 4, nalugu: 4, five: 5, aidu: 5, half: 1 };
        const matchedEntries = [];

        const expandedTerms = getExpandedSearchTerms(promptText).filter((t) => t.length >= 2);
        const isExactPool = customerVertical === 'food' ? (foodMenuItems || []) : (products || []);
        const searchPool = isExactPool.length > 0 ? isExactPool : allCatalog;

        searchPool.forEach((item) => {
          const enLow = String(item.nameEn || '').toLowerCase();
          const teStr = String(item.nameTe || '');
          const enWords = enLow.split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
          const isMatched =
            (enLow.length >= 3 && pLow.includes(enLow)) ||
            (teStr.length >= 2 && promptText.includes(teStr)) ||
            enWords.some((w) => pLow.includes(w) && !['fresh', 'pack', 'pure', 'farm', 'nellore', 'special', 'combo', 'powder', 'with', 'order', 'want', 'need'].includes(w)) ||
            expandedTerms.some((t) => !['order', 'buy', 'add', 'milkshake'].includes(t) && (enLow.includes(t) || teStr.toLowerCase().includes(t)));
          if (isMatched && item.inStock !== false) {
            const numMatch = pLow.match(/(\d+)\s*(?:kg|g|grams|l|litre|litres|plate|pack|pcs|x)?\s*/);
            let qtyNum = numMatch ? Math.max(1, Math.min(20, Number(numMatch[1]))) : 1;
            if (!numMatch) {
              Object.entries(qtyWords).forEach(([wk, wv]) => {
                if (pLow.includes(` ${wk} `)) qtyNum = wv;
              });
            }
            if (!matchedEntries.some((m) => m.item.id === item.id)) {
              matchedEntries.push({ item, qty: qtyNum });
            }
          }
        });

        // If user typed a very specific full product name (e.g. "Order milk Shake"), prefer exact match first
        const exactMatches = matchedEntries.filter(({ item }) => {
          const enLow = String(item.nameEn || '').toLowerCase();
          return enLow.length >= 4 && pLow.includes(enLow);
        });
        const finalMatches = exactMatches.length === 1 ? exactMatches : matchedEntries;

        if (finalMatches.length === 1) {
          const { item, qty } = finalMatches[0];
          const isFoodOrderPick = item.postedByRole === 'restaurant';
          setCart((prev) => ({
            ...prev,
            [item.id]: (Number(prev[item.id]) || 0) + qty,
          }));
          setCustomerVertical(isFoodOrderPick ? 'food' : 'mart');
          const lineTotal = Number(item.retailPrice ?? item.price ?? 0) * qty;
          const actionMsg =
            chosenLang === 'English'
              ? `✅ Added to your cart: ${qty} × ${item.nameEn} (₹${lineTotal}). Opening Checkout now — please complete your payment!`
              : `✅ మీ కార్ట్‌లో యాడ్ చేశాను: ${qty} × ${item.nameEn} (₹${lineTotal}). ఇప్పుడు Checkout పేజీ ఓపెన్ చేస్తున్నాను — మీరు Payment పూర్తి చేస్తే ఆర్డర్ ప్లేస్ అవుతుంది!`;
          setAiMessages((prev) => [...prev, { id: 'ai_act_' + Date.now(), sender: 'ai', text: actionMsg }]);
          setAiIsLoading(false);
          setTimeout(() => {
            setShowAiAssistantModal(false);
            setActiveTab('checkout');
          }, 550);
          return;
        }

        if (finalMatches.length > 1) {
          const choiceMsg =
            chosenLang === 'English'
              ? `I found ${finalMatches.length} matching products. Tap the one you want to order and go straight to Checkout:`
              : `మీరు అడిగిన దానికి సరిపోలే ${finalMatches.length} ఉత్పత్తులు ఉన్నాయి. మీకు కావాల్సిన ఐటమ్‌ను సెలెక్ట్ చేయగానే నేరుగా Checkout పేజీ ఓపెన్ అవుతుంది:`;
          setAiMessages((prev) => [
            ...prev,
            {
              id: 'ai_pick_' + Date.now(),
              sender: 'ai',
              text: choiceMsg,
              productChoices: finalMatches.map(({ item, qty }) => ({
                id: item.id,
                nameEn: item.nameEn,
                nameTe: item.nameTe || '',
                price: Number(item.retailPrice ?? item.price ?? 0),
                mrp: Number(item.mrp ?? item.retailPrice ?? item.price ?? 0),
                packLabel: item.packLabel || `1 ${item.unit || 'Unit'}`,
                stockKg: item.stockKg,
                unit: item.unit || 'Unit',
                img: item.img || '',
                postedByRole: item.postedByRole || 'farmer',
                qty,
              })),
            },
          ]);
          setAiIsLoading(false);
          return;
        }
      }

      if (pLow.includes('go to checkout') || pLow.includes('open checkout') || pLow.includes('checkout open')) {
        setAiMessages((prev) => [
          ...prev,
          { id: 'ai_chk_' + Date.now(), sender: 'ai', text: chosenLang === 'English' ? '✅ Opening Checkout screen now. Complete your payment to confirm the order!' : '✅ Checkout పేజీ ఓపెన్ చేస్తున్నాను. Payment పూర్తి చేసి ఆర్డర్ కన్ఫర్మ్ చేయండి!' },
        ]);
        setAiIsLoading(false);
        setTimeout(() => {
          setShowAiAssistantModal(false);
          setActiveTab('checkout');
        }, 500);
        return;
      }

      const localIntentReply = getBuiltInRythuReply(promptText, chosenLang);
      const isDedicatedIntent =
        !localIntentReply.includes('Matching items & live prices in Rythu Basket:') &&
        !localIntentReply.includes('మీరు అడిగిన ఐటమ్స్ ప్రస్తుత ధరలు') &&
        !localIntentReply.includes('उपलब्ध आइटम और कीमतें') &&
        !localIntentReply.startsWith('I can help with') &&
        !localIntentReply.startsWith('మీరు "') &&
        !localIntentReply.startsWith('मैं ऑर्डर');

      if (isDedicatedIntent) {
        setAiMessages((prev) => [...prev, { id: 'ai_' + Date.now(), sender: 'ai', text: localIntentReply }]);
        setAiIsLoading(false);
        return;
      }

      try {
        const myLatest = orders.filter((o) => o.buyerId === currentUser.id)[0];
        const res = await fetch('/api/ai-help', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: `[Respond ONLY in ${chosenLang} language, concisely and helpfully for Rythu Basket Nellore. Key facts: Free delivery on orders ₹149+ (₹20 below ₹99); first 2 orders get 50% OFF up to ₹100, orders 3-5 get 25% OFF up to ₹80; Raise a Concern is valid within 5 hours of delivery; helpline 8328261103. STRICT PRIVACY RULE: NEVER ask for, collect, or repeat Bank Account details, IFSC, UPI ID, Card numbers, CVV, or OTPs.] ${promptText}`,
            preferredLanguage: chosenLang,
            customerName: currentUser.name,
            walletBalance: currentUser.wallet || 0,
            latestOrder: myLatest
              ? { id: myLatest.id, status: myLatest.status, total: myLatest.total }
              : null,
            activeCoupons: couponsList
              .filter((c) => c.active)
              .map((c) => ({ code: c.code, discount: c.discount, minOrder: c.minOrder })),
            foodMenu: foodMenuItems.slice(0, 12).map((d) => ({ name: d.nameEn, price: d.price, restaurant: d.restaurantName, type: d.foodType })),
          }),
        });
        if (!res.ok) throw new Error('Fallback to built-in assistant');
        const data = await res.json();
        const replyText = data?.reply?.trim() || getBuiltInRythuReply(promptText, chosenLang);
        setAiMessages((prev) => [...prev, { id: 'ai_' + Date.now(), sender: 'ai', text: replyText }]);
      } catch {
        const fallbackReply = getBuiltInRythuReply(promptText, chosenLang);
        setAiMessages((prev) => [...prev, { id: 'ai_' + Date.now(), sender: 'ai', text: fallbackReply }]);
      } finally {
        setAiIsLoading(false);
      }
    };

    const finalizeAndOpenOrderTracking = () => {
      const itemsArr = activeCartEntries
        .map(([id, qty]) => {
          const p = products.find((x) => x.id === id) || foodMenuItems.find((x) => x.id === id);
          return p
            ? {
                id: p.id,
                name: p.nameEn,
                quality: p.quality || 'Grade A',
                unit: p.unit || 'Kg',
                qty: Number(qty) || 1,
                price: Number(p.retailPrice ?? p.price ?? 0),
                img: p.img,
                sellerId: p.restaurantId || p.farmerId || null,
                sellerName: p.restaurantName || p.farmerName || 'Rythu Basket Hub, Nellore',
                sellerLat: Number(p.sellerLat) || 14.4450,
                sellerLng: Number(p.sellerLng) || 79.9850,
                postedByRole: p.postedByRole || 'farmer',
              }
            : null;
        })
        .filter(Boolean);

      if (itemsArr.length === 0) {
        notify('Your cart is empty. Add items before placing order.');
        return;
      }

      const isFoodOrder = itemsArr.some((it) => it.postedByRole === 'restaurant');
      const pickupStops = buildPickupStopsFromItems(itemsArr);
      const extraStopsCount = Math.max(0, pickupStops.length - 1);
      const buyerLat = (activeAddr && activeAddr.lat) || mapPinCoords.lat;
      const buyerLng = (activeAddr && activeAddr.lng) || mapPinCoords.lng;
      const distKm = calculateAccurateDistanceKm(
        buyerLat,
        buyerLng,
        itemsArr[0].sellerLat,
        itemsArr[0].sellerLng
      );
      const riderBaseFee = calculateRiderDistanceFee(distKm);
      const riderMultiStopBonus = extraStopsCount * 15;
      const orderId = 'RB' + Math.floor(123450 + Math.random() * 800000);

      const newOrd = {
        id: orderId,
        isFoodOrder,
        buyerId: currentUser.id,
        buyerRole: 'customer',
        buyerName: currentUser.name,
        buyerMobile: currentUser.mobile,
        buyerEmail: currentUser.email,
        buyerFcmToken: currentUser.fcmToken || '',
        buyerAddress: (activeAddr && activeAddr.full) || mapPinFullAddress || 'Nellore, Andhra Pradesh',
        buyerLat,
        buyerLng,
        distanceKm: distKm,
        deliverySlot,
        items: itemsArr,
        pickupStops,
        handlingFee,
        deliveryFee,
        riderBaseFee,
        riderMultiStopBonus,
        totalRiderPayout: riderBaseFee + riderMultiStopBonus,
        payMode,
        paymentMethod: payMode,
        paymentStatus: payMode === 'cod' ? 'COD_PENDING' : 'PAID',
        total: payableTotal,
        cashback: estimatedCashback,
        status: 'Order Placed',
        declinedBy: [],
        driverName: null,
        driverMobile: null,
        driverLat: 14.4350,
        driverLng: 79.9780,
        driverCoords: '14.4350, 79.9780',
        b2bOtp: null,
        createdAt: Date.now(),
        date: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      const nextCustomerWallet = Math.max(0, (currentUser.wallet || 0) - walletDeduction);
      const updatedUser = {
        ...currentUser,
        wallet: nextCustomerWallet,
        ordersCompleted: (currentUser.ordersCompleted || 0) + 1,
      };
      setCurrentUser(updatedUser);
      setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
      updateDoc(doc(db, 'users', updatedUser.id), {
        wallet: nextCustomerWallet,
        ordersCompleted: updatedUser.ordersCompleted,
      }).catch(() => {});
      setOrders((prev) => [newOrd, ...prev]);
      setDoc(doc(db, 'orders', newOrd.id), newOrd).catch(() => {});

      // AUTOMATIC REAL-TIME STOCK DEDUCTION + LOW STOCK ALERT (Skips Farmer Milk)
      if (!isFoodOrder && itemsArr.length > 0) {
        const updatedStockMap = new Map();
        itemsArr.forEach((ordIt) => {
          const matchedProd = products.find((p) => p.id === ordIt.id);
          if (!matchedProd) return;
          const prevStock = Number(matchedProd.stockKg || 0);
          const nextStock = Math.max(0, Number((prevStock - Number(ordIt.qty || 1)).toFixed(2)));
          const nextInStock = nextStock > 0;
          updatedStockMap.set(matchedProd.id, { nextStock, nextInStock });
          updateDoc(doc(db, 'products', matchedProd.id), {
            stockKg: nextStock,
            inStock: nextInStock,
          }).catch(() => {});

          const updatedProdObj = { ...matchedProd, stockKg: nextStock, inStock: nextInStock };
          if (isProductLowStock(updatedProdObj) && matchedProd.farmerId) {
            const alertId = 'lowstk_' + matchedProd.id + '_' + Date.now();
            const alertObj = {
              id: alertId,
              category: 'low_stock_alert',
              tag: `LOW STOCK • ${matchedProd.nameEn}`,
              targetUserId: matchedProd.farmerId,
              message: `⚠️ Low Stock Alert: ${matchedProd.nameEn} has only ${nextStock} ${matchedProd.unit || 'Kg'} left! Please update stock in Inventory Management.`,
              createdAt: Date.now(),
              date: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
            };
            setBroadcastOffers((prev) => [alertObj, ...prev]);
            setDoc(doc(db, 'broadcastOffers', alertId), alertObj).catch(() => {});
          }
        });

        if (updatedStockMap.size > 0) {
          setProducts((prev) =>
            prev.map((p) => {
              const upd = updatedStockMap.get(p.id);
              if (!upd) return p;
              return { ...p, stockKg: upd.nextStock, inStock: upd.nextInStock };
            })
          );
        }
      }
      setLastPlacedOrder(newOrd);
      setTrackingOrder(newOrd);
      setCart((prev) => { const next = { ...prev }; activeCartEntries.forEach(([k]) => delete next[k]); return next; });
      setActiveTab('trackOrder');
      notify(`Order #${newOrd.id} placed! Sent to ${isFoodOrder ? 'Restaurant' : 'Seller'}.`);

      if (isFoodOrder) {
        notifyCustomerOrderStage(newOrd, 'Order Placed', `Order #${newOrd.id} placed! Waiting for restaurant confirmation.`);
        notifySellersOrderStage(newOrd, 'New Food Order Alert', `New food order #${newOrd.id} from ${newOrd.buyerName} (₹${newOrd.total}). Tap to Accept or Reject.`);
      }
    };
    const handlePayAndPlaceOrderTrigger = () => {
      setCardError('');
      if (payMode === 'card') {
        const digits = cardNo.replace(/\s+/g, '');
        if (digits.length < 12 || !cardExp.trim() || cardCvv.length < 3) {
          setCardError('Please enter valid 16-digit Card Number, Expiry (MM/YY) & CVV.');
          return;
        }
        finalizeAndOpenOrderTracking();
        return;
      }
      if (payMode === 'cod') {
        finalizeAndOpenOrderTracking();
        return;
      }
      finalizeAndOpenOrderTracking();
      try {
        const linkEl = document.createElement('a');
        linkEl.href = paymentAppLaunchUrl;
        linkEl.rel = 'noopener noreferrer';
        document.body.appendChild(linkEl);
        linkEl.click();
        document.body.removeChild(linkEl);
      } catch {}
    };

    const renderCustomerProductCard = (p) => {
      const q = cart[p.id] || 0;
      const isFarmerItem = (p.postedByRole || 'farmer') === 'farmer';
      const isWished = wishlistIds.includes(p.id);
      return (
        <div key={p.id} className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 flex items-center justify-between">
          <div
            onClick={() => {
              setDetailProduct(p);
              setDetailQty(q || 1);
              setActiveTab('productDetail');
            }}
            className="flex items-center space-x-3 flex-1 cursor-pointer"
          >
            <img src={p.img} alt={p.nameEn} className="h-16 w-16 rounded-2xl object-cover bg-slate-50" />
            <div>
              <div className="flex items-center flex-wrap gap-1 mb-0.5">
                {isFarmerItem && (
                  <span className="inline-flex items-center space-x-1 bg-emerald-100 text-[#15803D] text-[9px] font-extrabold px-2 py-0.5 rounded-full">
                    <Sprout className="h-2.5 w-2.5" />
                    <span>From Farmer</span>
                  </span>
                )}
                {p.quality && (
                  <span className="bg-amber-50 text-amber-800 text-[9px] font-extrabold px-1.5 py-0.5 rounded">
                    {p.quality}
                  </span>
                )}
              </div>
              <h4 className="text-xs font-extrabold text-slate-900">{p.nameEn}</h4>
              <p className="text-[11px] font-bold text-[#15803D]">{p.nameTe} • {p.packLabel}</p>
              <div className="mt-1">
                <span className="text-sm font-extrabold text-slate-900">₹{p.retailPrice}</span>
                <span className="text-[10px] text-slate-400 line-through ml-1.5">₹{p.mrp}</span>
              </div>
            </div>
          </div>

<div className="flex items-center space-x-1.5">
            <button
              type="button"
              onClick={() => {
                setWishlistIds((prev) => (prev.includes(p.id) ? prev.filter((x) => x !== p.id) : [...prev, p.id]));
                notify(isWished ? 'Removed from Wishlist' : 'Added to Wishlist!');
              }}
              className="p-2 rounded-xl bg-slate-50 text-rose-500"
            >
              <Heart className={`h-4 w-4 ${isWished ? 'fill-rose-500' : ''}`} />
            </button>

            {!p.inStock ? (
              <span className="text-[10px] font-extrabold text-rose-500 bg-rose-50 px-2.5 py-1.5 rounded-xl">Sold Out</span>
            ) : q === 0 ? (
              <button
                type="button"
                onClick={() => setCart({ ...cart, [p.id]: 1 })}
                className="bg-[#15803D] text-white font-extrabold px-4 py-2 rounded-xl shadow-sm"
              >
                Add +
              </button>
            ) : (
              <div className="flex items-center bg-[#15803D] text-white rounded-xl px-2.5 py-1.5 space-x-2.5 font-extrabold">
                <button
                  type="button"
                  onClick={() =>
                    setCart((c) => {
                      const n = { ...c };
                      if (n[p.id] <= 1) delete n[p.id];
                      else n[p.id]--;
                      return n;
                    })
                  }
                >
                  -
                </button>
                <span>{q}</span>
                <button type="button" onClick={() => setCart({ ...cart, [p.id]: q + 1 })}>+</button>
              </div>
            )}
          </div>
        </div>
      );
    };

    const renderHorizontalSuggestionsBox = () => (
      <section className="bg-emerald-50/80 border border-[#15803D]/30 rounded-2xl p-2.5 space-y-1.5 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-[11px] font-extrabold text-[#0F5132]">Suggested in {selectedCat}</h3>
          <button
            type="button"
            onClick={() => {
              setSelectedCat('All');
              setSelectedCatSource(null);
            }}
            className="text-[10px] font-extrabold text-rose-600"
          >
            Clear ✕
          </button>
        </div>
        <div className="flex space-x-2 overflow-x-auto pb-1">
          {products
            .filter((p) => p.cat === selectedCat)
            .map((item) => {
              const qItem = cart[item.id] || 0;
              return (
                <div key={item.id} className="flex-shrink-0 w-28 bg-white rounded-xl p-2 border border-emerald-100 shadow-sm space-y-1">
                  <img src={item.img} alt={item.nameEn} className="h-14 w-full rounded-lg object-cover bg-slate-50" />
                  <p className="text-[10px] font-extrabold text-slate-900 truncate">{item.nameEn}</p>
                  <div className="flex items-center justify-between pt-0.5">
                    <span className="text-[11px] font-extrabold text-[#15803D]">₹{item.retailPrice}</span>
                    {qItem === 0 ? (
                      <button
                        type="button"
                        onClick={() => setCart({ ...cart, [item.id]: 1 })}
                        className="bg-[#15803D] text-white text-[9px] font-extrabold px-2 py-0.5 rounded-md"
                      >
                        + Add
                      </button>
                    ) : (
                      <div className="flex items-center bg-[#15803D] text-white text-[9px] font-extrabold rounded-md px-1.5 py-0.5 space-x-1">
                        <button type="button" onClick={() => setCart((c) => { const n = { ...c }; if (n[item.id] <= 1) delete n[item.id]; else n[item.id]--; return n; })}>-</button>
                        <span>{qItem}</span>
                        <button type="button" onClick={() => setCart({ ...cart, [item.id]: qItem + 1 })}>+</button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </section>
    );

if (activeTab === 'selectLocation') {
      const filteredAddrs = allCustomerAddresses.filter(
        (a) =>
          a.title.toLowerCase().includes(locSearch.toLowerCase()) ||
          a.full.toLowerCase().includes(locSearch.toLowerCase())
      );

      return (
        <div style={fontStyle} className="min-h-screen bg-[#F8FAFC] max-w-md mx-auto text-slate-800 shadow-2xl pb-10">
          <div className="bg-[#0F5132] px-4 py-4 text-white flex items-center space-x-3 rounded-b-3xl shadow">
            <button type="button" onClick={() => setActiveTab('home')} className="p-2 rounded-full bg-white/15">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h1 className="text-sm font-extrabold tracking-wide uppercase">SELECT DELIVERY LOCATION</h1>
          </div>

          <div className="p-4 space-y-4">
            <div className="flex items-center border border-slate-200 rounded-2xl px-3.5 py-3 bg-white shadow-sm">
              <Search className="h-4 w-4 text-slate-400 mr-2.5" />
              <input
                type="text"
                value={locSearch}
                onChange={(e) => setLocSearch(e.target.value)}
                placeholder="Search area in Nellore..."
                className="w-full bg-transparent text-xs font-semibold focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleUseCurrentLocationMap}
              className="w-full border-2 border-[#15803D] bg-emerald-50 rounded-2xl py-3.5 px-4 flex items-center justify-center space-x-2 text-[#15803D] font-extrabold text-xs shadow-sm"
            >
              <LocateFixed className="h-4 w-4" />
              <span>Use current location (Capture GPS & Pin Map)</span>
            </button>

            <div className="space-y-2.5">
              {filteredAddrs.map((addr) => (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() => {
                    setActiveAddrId(addr.id);
                    setCurrentUser((prev) => ({ ...prev, address: addr.title }));
                    setActiveTab('home');
                    notify(`Selected Location - ${addr.title}`);
                  }}
                  className={`w-full text-left rounded-2xl p-3.5 border flex items-start space-x-3 transition ${activeAddrId === addr.id ? 'border-[#15803D] bg-emerald-50/60' : 'border-slate-200 bg-white shadow-sm'}`}
                >
                  <div className="h-9 w-9 rounded-xl bg-emerald-100 text-[#15803D] flex items-center justify-center flex-shrink-0">
                    {addr.tag === 'Office' ? <Briefcase className="h-4 w-4" /> : <Home className="h-4 w-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xs font-extrabold text-slate-900">{addr.tag} • {addr.distance}</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">{addr.full}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

if (activeTab === 'mapPin') {
      return (
        <div style={fontStyle} className="min-h-screen bg-[#F8FAFC] max-w-md mx-auto text-slate-800 shadow-2xl pb-10">
          <div className="bg-[#0F5132] px-4 py-4 text-white flex items-center space-x-3 rounded-b-3xl shadow">
            <button type="button" onClick={() => setActiveTab('selectLocation')} className="p-2 rounded-full bg-white/15">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h1 className="text-sm font-extrabold tracking-wide uppercase">PIN DELIVERY LOCATION</h1>
          </div>

          <div className="p-4 space-y-3.5">
            <div className="relative h-72 w-full rounded-3xl overflow-hidden border-2 border-emerald-200 bg-emerald-50 shadow-md">
              <MapplsInteractivePinMap
                lat={mapPinCoords.lat}
                lng={mapPinCoords.lng}
                onSelectCoords={async (newLat, newLng) => {
                  setMapPinCoords({ lat: newLat, lng: newLng });
                  await fetchAddressFromCoords(newLat, newLng);
                }}
              />
              <div className="absolute right-2.5 top-2.5 flex flex-col space-y-1 bg-white/95 p-1.5 rounded-xl shadow border text-[10px] font-extrabold">
                <button type="button" onClick={() => handleAdjustPin(0.001, 0)} className="px-2 py-1 bg-slate-100 rounded">↑ N</button>
                <button type="button" onClick={() => handleAdjustPin(-0.001, 0)} className="px-2 py-1 bg-slate-100 rounded">↓ S</button>
                <button type="button" onClick={() => handleAdjustPin(0, 0.001)} className="px-2 py-1 bg-slate-100 rounded">→ E</button>
                <button type="button" onClick={() => handleAdjustPin(0, -0.001)} className="px-2 py-1 bg-slate-100 rounded">← W</button>
              </div>
              <div className="absolute bottom-2.5 left-0 right-0 flex justify-center">
                <button
                  type="button"
                  onClick={handleUseCurrentLocationMap}
                  className="bg-white text-[#15803D] border border-emerald-200 text-xs font-extrabold px-3.5 py-1.5 rounded-full shadow flex items-center space-x-1.5"
                >
                  <LocateFixed className="h-3.5 w-3.5" />
                  <span>{isLocatingGps ? 'Detecting GPS...' : 'Go to current location'}</span>
                </button>
              </div>
            </div>

            <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-start justify-between space-x-2">
                <div className="flex items-start space-x-2 flex-1">
                  <MapPin className="h-5 w-5 text-[#15803D] flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    {isEditingPinText ? (
                      <div className="space-y-1.5">
                        <input type="text" value={mapPinTitle} onChange={(e) => setMapPinTitle(e.target.value)} className="w-full border rounded-lg px-2.5 py-1.5 text-xs font-extrabold" />
                        <input type="text" value={mapPinFullAddress} onChange={(e) => setMapPinFullAddress(e.target.value)} className="w-full border rounded-lg px-2.5 py-1.5 text-[11px]" />
                      </div>
                    ) : (
                      <>
                        <h3 className="text-sm font-extrabold text-slate-900">{isLocatingGps ? 'Fetching current address...' : mapPinTitle}</h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">{mapPinFullAddress}</p>
                      </>
                    )}
                  </div>
                </div>
                <button type="button" onClick={() => setIsEditingPinText(!isEditingPinText)} className="border border-slate-200 text-[#15803D] text-xs font-extrabold px-3 py-1 rounded-lg">
                  {isEditingPinText ? 'Done' : 'Change'}
                </button>
              </div>

              <button type="button" onClick={handleConfirmSetLocation} className="w-full bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl text-sm shadow-md">
                Set Location
              </button>
            </div>
          </div>
        </div>
      );
    }

    const q = search.toLowerCase();
    const activeCatalogPool = customerVertical === 'food' ? foodMenuItems : products;
    const searchedProducts = activeCatalogPool.filter((p) => doesProductMatchSearch(p, search));

    const dailyEssentialCats = categoriesList.filter((c) => c.isDailyEssential !== false).slice(0, 4);
    const activeCoupons = couponsList.filter((c) => c.active);
    const isOrderStageAlert = (bo) => {
      if (bo.category === 'order_status') return true;
      const t = (bo.tag || '').toUpperCase();
      return (
        t.startsWith('ORDER ') ||
        t === 'OUT FOR DELIVERY' ||
        t === 'REFUND PROCESSED' ||
        (bo.id || '').startsWith('ord_alert_')
      );
    };
    const customerAlerts = broadcastOffers.filter(
      (bo) =>
        (!bo.targetUserId || bo.targetUserId === currentUser.id) &&
        !isOrderStageAlert(bo)
    );

    const liveLat = trackingOrder?.driverLat || mapPinCoords.lat;
    const liveLng = trackingOrder?.driverLng || mapPinCoords.lng;
    const isOutForCustomerDrop = trackingOrder?.status === 'Out for Delivery';

    return (
      <div style={fontStyle} className="min-h-screen w-full bg-[#F8FAFC] max-w-md mx-auto relative pb-24 text-slate-800 shadow-2xl overflow-x-hidden">
        <WelcomeSmileModal />

 {scratchCard && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-6 text-center max-w-xs w-full space-y-4 shadow-2xl">
              <Sparkles className="h-8 w-8 text-amber-500 mx-auto" />
              <h3 className="text-lg font-extrabold text-slate-900">Order {scratchCard.orderId} Delivered!</h3>
              <p className="text-[11px] font-bold text-[#15803D]">Invoice PDF sent to {currentUser.email}</p>
              {!scratchCard.scratched ? (
                <button
                  onClick={() => setScratchCard({ ...scratchCard, scratched: true })}
                  className="w-full h-32 rounded-2xl bg-gradient-to-br from-[#EAB308] to-[#EA580C] text-white font-extrabold text-base shadow-lg"
                >
                  TAP TO SCRATCH CARD
                </button>
              ) : (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <p className="text-xl font-extrabold text-[#15803D]">
                    {scratchCard.reward > 0 ? `You Won ₹${scratchCard.reward}!` : 'Better Luck Next Time!'}
                  </p>
                </div>
              )}
              <button onClick={() => setScratchCard(null)} className="w-full bg-[#15803D] text-white font-extrabold py-3 rounded-2xl text-xs">
                Done
              </button>
            </div>
          </div>
        )}

        {activeTab === 'home' && (
          <main className="pb-6 text-xs bg-gradient-to-b from-[#E8F5E9] via-[#F7FAF7] to-[#F8FAFC]">
            {/* TOP CURVED GREEN ACCENT + RYTHU BASKET BRAND & DELIVER TO HEADER */}
            <div className="bg-gradient-to-r from-[#15803D] via-[#22C55E] to-[#16A34A] h-2.5 w-full rounded-b-2xl" />
            <div className="px-4 pt-3 pb-2 flex items-center justify-between gap-2">
              <div className="flex items-center space-x-2 min-w-0">
                <img src="/icon-512.png" alt="Rythu Basket" className="h-10 w-10 rounded-2xl object-cover border border-emerald-200 shadow-sm flex-shrink-0" />
                <div className="min-w-0">
                  <h1 className="text-base font-extrabold text-[#15803D] leading-none tracking-tight">Rythu Basket</h1>
                  <p className="text-[9.5px] font-bold text-slate-600 mt-0.5">Fresh • Healthy • Local</p>
                </div>
              </div>

              <div className="h-7 w-[1px] bg-slate-200 flex-shrink-0" />

              <button
                type="button"
                onClick={() => { setLocSearch(''); setActiveTab('selectLocation'); }}
                className="flex items-center space-x-1.5 text-left min-w-0 flex-1"
              >
                <MapPin className="h-4 w-4 text-[#DC2626] flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <span className="text-[9.5px] font-bold text-slate-500 block leading-none">Deliver to</span>
                  <div className="flex items-center space-x-0.5 mt-0.5">
                    <span className="text-xs font-extrabold text-slate-900 truncate">{activeAddr.title}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-700 flex-shrink-0" />
                  </div>
                </div>
              </button>

              <div className="flex items-center space-x-1.5 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => { setProfileSubView('My Wallet'); setActiveTab('wallet'); }}
                  className="bg-white text-[#15803D] border border-emerald-200 px-2.5 py-1.5 rounded-full font-extrabold text-[11px] flex items-center space-x-1 shadow-sm"
                >
                  <Wallet className="h-3 w-3" />
                  <span>₹{currentUser.wallet || 0}</span>
                </button>
                <button type="button" onClick={() => setActiveTab('notifications')} className="h-9 w-9 rounded-full bg-white border border-slate-200 flex items-center justify-center relative shadow-sm">
                  <Bell className="h-4 w-4 text-slate-800" />
                  {customerAlerts.length > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#DC2626] text-white text-[9px] font-extrabold flex items-center justify-center">
                      {customerAlerts.length}
                    </span>
                  )}
                </button>
              </div>
            </div>

            <div className="px-4 space-y-3.5">
              {renderRoleGifBanner()}

              {/* REFERENCE-STYLE 2-PILL SWITCHER: FRESH MART vs FOOD DELIVERY */}
              <div className="grid grid-cols-2 gap-2.5 bg-white/90 p-1.5 rounded-full shadow-md border border-emerald-100">
                <button
                  type="button"
                  onClick={() => setCustomerVertical('mart')}
                  className={`relative py-2.5 px-3 rounded-full font-extrabold text-xs flex items-center justify-center space-x-2 transition ${
                    customerVertical === 'mart'
                      ? 'bg-gradient-to-r from-[#15803D] via-[#16A34A] to-[#15803D] text-white shadow-md'
                      : 'text-slate-800 hover:bg-emerald-50/60'
                  }`}
                >
                  <ShoppingCart className={`h-4 w-4 ${customerVertical === 'mart' ? 'text-white' : 'text-[#15803D]'}`} />
                  <span>Fresh Mart</span>
                  {customerVertical === 'mart' && <span className="absolute bottom-1 w-8 h-0.5 rounded-full bg-white/90" />}
                </button>

                <button
                  type="button"
                  onClick={() => setCustomerVertical('food')}
                  className={`relative py-2.5 px-3 rounded-full font-extrabold text-xs flex items-center justify-center space-x-2 transition ${
                    customerVertical === 'food'
                      ? 'bg-gradient-to-r from-[#15803D] via-[#16A34A] to-[#15803D] text-white shadow-md'
                      : 'text-slate-800 hover:bg-emerald-50/60'
                  }`}
                >
                  <Utensils className={`h-4 w-4 ${customerVertical === 'food' ? 'text-white' : 'text-[#15803D]'}`} />
                  <span>Food Delivery</span>
                  {customerVertical === 'food' && <span className="absolute bottom-1 w-8 h-0.5 rounded-full bg-white/90" />}
                </button>
              </div>

              {customerVertical === 'mart' ? (
                <>
                  <div className="bg-white border border-emerald-100 rounded-full px-4 py-2.5 flex items-center shadow-sm">
                    <Search className="h-4 w-4 text-[#15803D] mr-2.5 flex-shrink-0" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search Vegetables, Dairy, Atta, Masala, Tea, Juices..."
                      className="w-full bg-transparent font-bold text-xs focus:outline-none"
                    />
                    {search && (
                      <button type="button" onClick={() => setSearch('')} className="text-slate-400 font-extrabold mr-1.5">✕</button>
                    )}
                    {renderVoiceMicButton((spoken) => handleVoiceCommandForRole(spoken, setSearch))}
                  </div>

                  {search.trim() !== '' && (
                    <section className="bg-emerald-50/80 border-2 border-[#15803D]/30 rounded-3xl p-3 space-y-2.5 shadow-sm">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-extrabold text-[#0F5132]">Search Results ({searchedProducts.length})</h3>
                        <button
                          type="button"
                          onClick={() => { setSearch(''); setSelectedCat('All'); setSelectedCatSource(null); }}
                          className="text-[10px] font-extrabold text-rose-600 bg-white px-2.5 py-1 rounded-full border border-rose-200"
                        >
                          Clear Search ✕
                        </button>
                      </div>
                      {searchedProducts.length === 0 ? (
                        <div className="bg-white rounded-2xl p-4 text-center text-slate-400 font-bold">No matching items found for "{search}".</div>
                      ) : (
                        <div className="flex space-x-2 overflow-x-auto pb-1">
                          {searchedProducts.map((p) => {
                            const qItem = cart[p.id] || 0;
                            const isWished = wishlistIds.includes(p.id);
                            const isFarmerItem = (p.postedByRole || 'farmer') === 'farmer';
                            return (
                              <div key={p.id} className="flex-shrink-0 w-32 bg-white rounded-2xl p-2 border border-emerald-100 shadow-sm flex flex-col justify-between space-y-1">
                                <div onClick={() => { setDetailProduct(p); setDetailQty(qItem || 1); setActiveTab('productDetail'); }} className="cursor-pointer space-y-1">
                                  <div className="relative">
                                    <img src={p.img} alt={p.nameEn} className="h-16 w-full rounded-xl object-cover bg-slate-50" />
                                    <button
                                      type="button"
                                      onClick={(e) => { e.stopPropagation(); setWishlistIds((prev) => (prev.includes(p.id) ? prev.filter((x) => x !== p.id) : [...prev, p.id])); notify(isWished ? 'Removed from Wishlist' : 'Added to Wishlist!'); }}
                                      className="absolute top-1 right-1 h-5 w-5 rounded-full bg-white/90 text-rose-500 flex items-center justify-center shadow"
                                    >
                                      <Heart className={`h-3 w-3 ${isWished ? 'fill-rose-500' : ''}`} />
                                    </button>
                                    {isFarmerItem && <span className="absolute bottom-1 left-1 bg-emerald-600/95 text-white text-[7px] font-extrabold px-1.5 py-0.5 rounded-full">Farmer</span>}
                                  </div>
                                  <h4 className="text-[10px] font-extrabold text-slate-900 truncate">{p.nameEn}</h4>
                                  <p className="text-[9px] font-bold text-[#15803D] truncate">{p.nameTe} • {p.packLabel}</p>
                                </div>
                                <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                                  <div><span className="text-[11px] font-extrabold text-slate-900">₹{p.retailPrice}</span></div>
                                  {qItem === 0 ? (
                                    <button type="button" onClick={() => setCart({ ...cart, [p.id]: 1 })} className="bg-[#15803D] text-white text-[9px] font-extrabold px-2 py-0.5 rounded-md">Add +</button>
                                  ) : (
                                    <div className="flex items-center bg-[#15803D] text-white text-[9px] font-extrabold rounded-md px-1.5 py-0.5 space-x-1">
                                      <button type="button" onClick={() => setCart((c) => { const n = { ...c }; if (n[p.id] <= 1) delete n[p.id]; else n[p.id]--; return n; })}>-</button>
                                      <span>{qItem}</span>
                                      <button type="button" onClick={() => setCart({ ...cart, [p.id]: qItem + 1 })}>+</button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </section>
                  )}

                  <section className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-extrabold text-slate-900">Daily essentials</h2>
                      <span className="text-[10px] font-bold text-[#15803D]">Morning Fresh</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {dailyEssentialCats.map((item) => {
                        const isSel = selectedCat === item.labelEn && selectedCatSource === 'daily';
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => { if (isSel) { setSelectedCat('All'); setSelectedCatSource(null); } else { setSelectedCat(item.labelEn); setSelectedCatSource('daily'); } }}
                            className={`rounded-2xl p-2 border text-center transition shadow-sm ${isSel ? 'bg-emerald-50 border-2 border-[#15803D]' : 'bg-white border-emerald-100'}`}
                          >
                            <div className="h-14 w-14 rounded-xl bg-emerald-50/60 p-1 mx-auto mb-1.5 overflow-hidden"><img src={item.img} alt={item.labelEn} className="h-full w-full object-cover rounded-lg" /></div>
                            <p className="text-[10px] font-extrabold text-slate-900 line-clamp-2 leading-tight">{item.labelEn}</p>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {selectedCat !== 'All' && selectedCatSource === 'daily' && renderHorizontalSuggestionsBox()}

                  {activeCoupons.length > 0 && (
                    <section className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h2 className="text-sm font-extrabold text-slate-900 flex items-center space-x-1"><Tag className="h-4 w-4 text-[#EA580C]" /><span>Mart Offers & Coupons</span></h2>
                        <span className="text-[10px] font-bold text-slate-400">Tap to Apply</span>
                      </div>
                      <div className="space-y-1.5">
                        <div
                          id="rythu-mart-offers-carousel"
                          className="flex space-x-3 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth"
                          style={{ scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch' }}
                        >
                          {activeCoupons.map((cp, idx) => (
                            <button
                              key={cp.id}
                              type="button"
                              onClick={() => { setPromoInput(cp.code); setAppliedCouponObj(cp); notify(`Mart Coupon ${cp.code} selected (-₹${cp.discount})!`); }}
                              className="flex-shrink-0 w-[86%] snap-center bg-gradient-to-r from-[#FFFBEB] via-[#FEF3C7] to-[#FDE68A] border border-amber-300 rounded-2xl p-3.5 text-left shadow-sm space-y-1.5 transition active:scale-[0.98]"
                            >
                              <div className="flex items-center justify-between">
                                <span className="bg-[#15803D] text-white text-[9px] font-extrabold px-2.5 py-0.5 rounded-full">
                                  {cp.badge || 'OFFER'} • {idx + 1}/{activeCoupons.length}
                                </span>
                                <span className="font-mono font-extrabold text-[11px] text-[#0F5132] bg-white px-2 py-0.5 rounded border border-emerald-200">{cp.code}</span>
                              </div>
                              <p className="text-xs font-extrabold text-slate-900 truncate pt-0.5">{cp.title}</p>
                              <p className="text-[10px] font-semibold text-slate-600 truncate">{cp.subtitle} • Swipe for next offer →</p>
                            </button>
                          ))}
                        </div>
                        {activeCoupons.length > 1 && (
                          <div className="flex items-center justify-end space-x-2">
                            <button
                              type="button"
                              onClick={() => {
                                const el = document.getElementById('rythu-mart-offers-carousel');
                                if (el) el.scrollBy({ left: -270, behavior: 'smooth' });
                              }}
                              className="bg-white border border-amber-300 text-amber-900 text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-sm"
                            >
                              ← Prev
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const el = document.getElementById('rythu-mart-offers-carousel');
                                if (el) el.scrollBy({ left: 270, behavior: 'smooth' });
                              }}
                              className="bg-[#15803D] text-white text-[10px] font-extrabold px-3 py-1 rounded-full shadow-sm"
                            >
                              Next Offer →
                            </button>
                          </div>
                        )}
                      </div>
                    </section>
                  )}

                  <section className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-extrabold text-slate-900">Categories</h2>
                      <button type="button" onClick={() => { setSelectedCat('All'); setSelectedCatSource(null); setActiveTab('categories'); }} className="text-[11px] font-extrabold text-[#15803D]">See All ({categoriesList.length}) &gt;</button>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {categoriesList.map((cat) => {
                        const isSel = selectedCat === cat.labelEn && selectedCatSource === 'grid';
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => { if (isSel) { setSelectedCat('All'); setSelectedCatSource(null); } else { setSelectedCat(cat.labelEn); setSelectedCatSource('grid'); } }}
                            className={`rounded-2xl p-2.5 border text-center transition ${isSel ? 'border-2 border-[#15803D] bg-emerald-50 shadow-sm' : 'border-slate-100 bg-white shadow-sm'}`}
                          >
                            <img src={cat.img} alt={cat.labelEn} className="h-14 w-14 rounded-2xl object-cover mx-auto mb-1.5" />
                            <p className="text-[10px] font-extrabold text-slate-900 line-clamp-2 leading-tight">{cat.labelEn}</p>
                            <p className="text-[9px] font-bold text-[#15803D] truncate mt-0.5">{cat.labelTe}</p>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {selectedCat !== 'All' && selectedCatSource === 'grid' && renderHorizontalSuggestionsBox()}

                  {selectedCat !== 'All' ? (
                    <div className="space-y-2.5 pt-1">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-extrabold text-slate-900">{selectedCat}</h3>
                        <button onClick={() => { setSelectedCat('All'); setSelectedCatSource(null); }} className="text-[11px] font-extrabold text-[#15803D]">Show All Sections</button>
                      </div>
                      {products.filter((p) => p.cat === selectedCat).map((p) => renderCustomerProductCard(p))}
                    </div>
                  ) : (
                    categoriesList.map((catObj) => {
                      const catItems = products.filter((p) => p.cat === catObj.labelEn);
                      if (catItems.length === 0) return null;
                      return (
                        <section key={catObj.id} className="space-y-2.5 pt-1">
                          <div className="flex items-center justify-between border-b border-emerald-100 pb-1.5">
                            <div><h3 className="text-sm font-extrabold text-slate-900">{catObj.labelEn}</h3><p className="text-[10px] font-bold text-[#15803D]">{catObj.labelTe}</p></div>
                            <button type="button" onClick={() => { setSelectedCat(catObj.labelEn); setActiveTab('categories'); }} className="text-[11px] font-extrabold text-[#15803D] bg-emerald-50 px-2.5 py-1 rounded-full">See All ({catItems.length})</button>
                          </div>
                          <div className="space-y-2">{catItems.map((p) => renderCustomerProductCard(p))}</div>
                        </section>
                      );
                    })
                  )}
                </>
              ) : (() => {
                const fq = foodSearch.trim().toLowerCase();
                const hq = hotelMenuSearch.trim().toLowerCase();
                const hotelsMap = new Map();
                foodMenuItems.forEach((fm) => {
                  const hId = fm.restaurantId || fm.restaurantName || 'hotel_default';
                  const parts = String(fm.restaurantName || 'Nellore Hotel').split('•');
                  const hName = parts[0].trim();
                  const hArea = (parts[1] || 'Nellore').trim();
                  if (!hotelsMap.has(hId)) {
                    hotelsMap.set(hId, { id: hId, name: hName, area: hArea, fullName: fm.restaurantName, img: fm.img, count: 0 });
                  }
                  hotelsMap.get(hId).count += 1;
                });
                users.filter((u) => u.role === 'restaurant' && u.approved).forEach((ru) => {
                  if (!hotelsMap.has(ru.id)) {
                    hotelsMap.set(ru.id, {
                      id: ru.id,
                      name: ru.name,
                      area: ru.village || ru.address || 'Nellore',
                      fullName: `${ru.name} • ${ru.address || 'Nellore'}`,
                      img: ru.profilePhoto || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=400&q=80',
                      count: foodMenuItems.filter((x) => x.restaurantId === ru.id).length,
                    });
                  }
                });
                const approvedHotelsList = Array.from(hotelsMap.values()).filter((ht) => {
                  if (!fq) return true;
                  const nameMatch = ht.name.toLowerCase().includes(fq) || ht.area.toLowerCase().includes(fq);
                  const dishMatch = foodMenuItems.some(
                    (d) =>
                      (d.restaurantId || d.restaurantName) === ht.id &&
                      (d.nameEn.toLowerCase().includes(fq) || (d.nameTe && d.nameTe.includes(foodSearch.trim())))
                  );
                  return nameMatch || dishMatch;
                });
                const activeHotelObj = Array.from(hotelsMap.values()).find((h) => h.id === selectedHotelId) || null;

                const globalFilteredDishes = foodMenuItems.filter((dish) => {
                  const vegOk = foodVegFilter === 'All' || dish.foodType === foodVegFilter;
                  const catOk = foodSelectedCat === 'All' || (dish.cuisineCat || 'Tiffins') === foodSelectedCat;
                  const searchOk =
                    !fq ||
                    dish.nameEn.toLowerCase().includes(fq) ||
                    (dish.nameTe && dish.nameTe.includes(foodSearch.trim())) ||
                    String(dish.restaurantName || '').toLowerCase().includes(fq) ||
                    String(dish.cuisineCat || '').toLowerCase().includes(fq);
                  return vegOk && catOk && searchOk;
                });

                const selectedHotelDishes = activeHotelObj
                  ? foodMenuItems.filter((dish) => {
                      const sameHotel = (dish.restaurantId || dish.restaurantName) === activeHotelObj.id;
                      const vegOk = foodVegFilter === 'All' || dish.foodType === foodVegFilter;
                      const catOk = foodSelectedCat === 'All' || (dish.cuisineCat || 'Tiffins') === foodSelectedCat;
                      const itemSearchOk =
                        !hq ||
                        dish.nameEn.toLowerCase().includes(hq) ||
                        (dish.nameTe && dish.nameTe.includes(hotelMenuSearch.trim())) ||
                        String(dish.cuisineCat || '').toLowerCase().includes(hq);
                      return sameHotel && vegOk && catOk && itemSearchOk;
                    })
                  : [];

                const activeQuickChip =
                  foodVegFilter === 'Veg' ? 'Veg Only' :
                  foodVegFilter === 'Non-Veg' ? 'Non-Veg' :
                  foodSelectedCat !== 'All' ? foodSelectedCat : 'All Food';

                return (
                  <section className="space-y-3.5">
                    {/* ROUNDED PILL FOOD SEARCH BAR WITH CIRCULAR GREEN VOICE MIC */} 
                    <div className="bg-white border border-slate-200/80 rounded-full pl-4 pr-1.5 py-1.5 flex items-center shadow-sm">
                      <Search className="h-4 w-4 text-[#15803D] mr-2.5 flex-shrink-0" />
                      <input
                        type="text"
                        value={foodSearch}
                        onChange={(e) => setFoodSearch(e.target.value)}
                        placeholder="Search Chicken Biryani, Idli, Dosa, Hotels..."
                        className="w-full bg-transparent font-bold text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none"
                      />
                      {foodSearch && (
                        <button type="button" onClick={() => setFoodSearch('')} className="text-slate-400 font-extrabold mr-1.5">✕</button>
                      )}
                      {renderVoiceMicButton((spoken) => setFoodSearch(spoken), 'h-8 w-8')}
                    </div>

                    {/* REFERENCE-STYLE HORIZONTAL SQUARE ICON FILTER CARDS */}
                    <div className="grid grid-cols-6 gap-1.5">
                      {[
                        { id: 'All Food', label: 'All Food', emoji: '🍴', onPick: () => { setFoodVegFilter('All'); setFoodSelectedCat('All'); } },
                        { id: 'Veg Only', label: 'Veg Only', emoji: '🌿', onPick: () => { setFoodVegFilter('Veg'); setFoodSelectedCat('All'); } },
                        { id: 'Non-Veg', label: 'Non-Veg', emoji: '🍗', onPick: () => { setFoodVegFilter('Non-Veg'); setFoodSelectedCat('All'); } },
                        { id: 'Meals', label: 'Meals', emoji: '🍛', onPick: () => { setFoodVegFilter('All'); setFoodSelectedCat('Meals'); } },
                        { id: 'Biryani', label: 'Biryani', emoji: '🍲', onPick: () => { setFoodVegFilter('All'); setFoodSelectedCat('Biryani'); } },
                        { id: 'Snacks', label: 'Snacks', emoji: '🥟', onPick: () => { setFoodVegFilter('All'); setFoodSelectedCat('Snacks'); } },
                      ].map((chip) => {
                        const isAct = activeQuickChip === chip.id;
                        return (
                          <button
                            key={chip.id}
                            type="button"
                            onClick={chip.onPick}
                            className={`rounded-2xl py-2 px-1 flex flex-col items-center justify-center text-center transition border ${
                              isAct
                                ? 'bg-gradient-to-b from-[#15803D] to-[#166534] text-white border-[#15803D] shadow-md'
                                : 'bg-white text-slate-800 border-slate-100 shadow-sm'
                            }`}
                          >
                            <span className="text-base leading-none mb-1">{chip.emoji}</span>
                            <span className="text-[9px] font-extrabold leading-tight truncate w-full">{chip.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* REFERENCE-STYLE LUSH GREEN FOOD OFFER BANNER WITH BIRYANI VISUAL */} 
                    <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#0B3B1E] via-[#15803D] to-[#166534] text-white p-4 shadow-lg flex items-center justify-between">
                      <div className="space-y-1.5 z-10 max-w-[62%]">
                        <h3 className="text-base font-extrabold leading-tight">
                          Flat <span className="text-[#FDE047] text-lg">₹20 OFF</span><br />on Tiffins & Meals
                        </h3>
                        <div className="inline-block border border-dashed border-[#FDE047]/80 bg-black/25 rounded-lg px-2.5 py-1 text-[10px] font-extrabold">
                          Use Code <span className="text-[#FDE047] tracking-wider">TIFFIN20</span>
                        </div>
                        <div>
                          <button
                            type="button"
                            onClick={() => { setPromoInput('TIFFIN20'); notify('Food Offer TIFFIN20 applied for Food Checkout!'); }}
                            className="mt-1 bg-[#FDE047] text-slate-950 font-extrabold text-[11px] px-3.5 py-1.5 rounded-full shadow inline-flex items-center space-x-1"
                          >
                            <span>Order Now</span>
                            <span>→</span>
                          </button>
                        </div>
                      </div>
                      <img src="https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=320&q=80" alt="Biryani Offer" className="h-24 w-24 rounded-full object-cover border-2 border-[#FDE047]/60 shadow-xl flex-shrink-0" />
                    </div>

                    {/* POPULAR DISHES (2-COLUMN VISUAL CARDS WITH VEG BADGE, WISHLIST HEART & CIRCULAR + BUTTON) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-1.5">
                          <Utensils className="h-4 w-4 text-[#15803D]" />
                          <span>Popular Dishes</span>
                        </h3>
                        <span className="text-[11px] font-extrabold text-[#15803D]">View All ({globalFilteredDishes.length}) →</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        {globalFilteredDishes.slice(0, 4).map((dish) => {
                          const qQuick = cart[dish.id] || 0;
                          const shortHotel = String(dish.restaurantName || '').split('•')[0].trim();
                          const isWishedDish = wishlistIds.includes(dish.id);
                          return (
                            <div key={dish.id} className="bg-white rounded-3xl p-2.5 border border-slate-100 shadow-sm flex flex-col justify-between space-y-2">
                              <div>
                                <div className="relative">
                                  <img
                                    src={dish.img}
                                    alt={dish.nameEn}
                                    onClick={() => { setSelectedHotelId(dish.restaurantId || dish.restaurantName); setHotelMenuSearch(''); setRestDetailVegFilter('All'); setShowRestaurantMenuIndexModal(false); setActiveTab('restaurantMenu'); }}
                                    className="h-24 w-full rounded-2xl object-cover cursor-pointer"
                                  />
                                  <span className={`absolute top-2 left-2 text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow-sm ${dish.foodType === 'Veg' ? 'bg-[#15803D] text-white' : 'bg-[#DC2626] text-white'}`}>
                                    {dish.foodType}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setWishlistIds((prev) => (prev.includes(dish.id) ? prev.filter((x) => x !== dish.id) : [...prev, dish.id]))}
                                    className="absolute top-2 right-2 h-6 w-6 rounded-full bg-black/35 backdrop-blur-sm text-white flex items-center justify-center"
                                  >
                                    <Heart className={`h-3.5 w-3.5 ${isWishedDish ? 'fill-rose-500 text-rose-500' : ''}`} />
                                  </button>
                                </div>
                                <h4 onClick={() => { setSelectedHotelId(dish.restaurantId || dish.restaurantName); setHotelMenuSearch(''); setRestDetailVegFilter('All'); setShowRestaurantMenuIndexModal(false); setActiveTab('restaurantMenu'); }} className="text-xs font-extrabold text-slate-900 truncate mt-2 cursor-pointer">{dish.nameEn}</h4>
                                <p className="text-[10px] font-bold text-slate-500 truncate mt-0.5">🏪 {shortHotel}</p>
                              </div>

                              <div className="flex items-center justify-between pt-1">
                                <div>
                                  <span className="text-[10px] font-extrabold text-amber-600 block">★ 4.5</span>
                                  <span className="text-sm font-extrabold text-slate-900">₹{dish.price}</span>
                                </div>
                                {!dish.inStock ? (
                                  <span className="text-[9px] font-extrabold text-rose-500">Sold Out</span>
                                ) : qQuick === 0 ? (
                                  <button
                                    type="button"
                                    onClick={() => setCart({ ...cart, [dish.id]: 1 })}
                                    className="h-8 w-8 rounded-full bg-[#15803D] text-white font-extrabold flex items-center justify-center shadow-md"
                                  >
                                    <Plus className="h-4 w-4" />
                                  </button>
                                ) : (
                                  <div className="flex items-center bg-[#15803D] text-white rounded-full px-2 py-1 space-x-1.5 font-extrabold text-[10px] shadow">
                                    <button type="button" onClick={() => setCart((c) => { const n = { ...c }; if (n[dish.id] <= 1) delete n[dish.id]; else n[dish.id]--; return n; })}>-</button>
                                    <span>{qQuick}</span>
                                    <button type="button" onClick={() => setCart({ ...cart, [dish.id]: qQuick + 1 })}>+</button>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* ALL RESTAURANTS LIST ON HOME PAGE */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-1.5">
                          <Store className="h-4 w-4 text-[#15803D]" />
                          <span>All Restaurants ({approvedHotelsList.length})</span>
                        </h3>
                        <span className="text-[11px] font-extrabold text-[#15803D]">Tap to view menu →</span>
                      </div>

                      {approvedHotelsList.length === 0 ? (
                        <div className="bg-white rounded-3xl p-6 text-center font-bold text-slate-400">No restaurants match "{foodSearch}".</div>
                      ) : (
                        approvedHotelsList.map((ht) => (
                          <button
                            key={ht.id}
                            type="button"
                            onClick={() => { setSelectedHotelId(ht.id); setHotelMenuSearch(''); setRestDetailVegFilter('All'); setShowRestaurantMenuIndexModal(false); setActiveTab('restaurantMenu'); }}
                            className="w-full bg-white rounded-3xl p-3 shadow-sm border border-slate-100 hover:border-[#15803D]/40 flex items-center justify-between text-left transition"
                          >
                            <div className="flex items-center space-x-3 flex-1 min-w-0">
                              <div className="relative flex-shrink-0">
                                <img src={ht.img} alt={ht.name} className="h-20 w-20 rounded-2xl object-cover border border-slate-100" />
                                <span className="absolute top-1.5 left-1.5 bg-white/95 text-[#15803D] text-[8px] font-extrabold px-2 py-0.5 rounded-full shadow">OPEN</span>
                              </div>
                              <div className="min-w-0 space-y-1">
                                <h4 className="text-sm font-extrabold text-slate-900 truncate">{ht.name}</h4>
                                <p className="text-[10px] font-bold text-slate-500 truncate flex items-center space-x-1">
                                  <MapPin className="h-3 w-3 text-[#DC2626] flex-shrink-0" />
                                  <span>{ht.area}</span>
                                </p>
                                <p className="text-[10px] font-extrabold text-amber-600">★ 4.6 <span className="text-slate-400 font-semibold">({ht.count} dishes)</span></p>
                                <div className="flex items-center space-x-1.5 pt-0.5">
                                  <span className="bg-slate-100 text-slate-700 text-[9px] font-extrabold px-2 py-0.5 rounded-full">🛵 30-40 min</span>
                                  <span className="bg-emerald-50 text-[#15803D] text-[9px] font-extrabold px-2 py-0.5 rounded-full">Free Delivery ₹149+</span>
                                </div>
                              </div>
                            </div>
                            <span className="h-8 w-8 rounded-full bg-emerald-50 text-[#15803D] flex items-center justify-center flex-shrink-0 ml-2">
                              <ChevronRight className="h-4 w-4" />
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  </section>
                );
              })()}
            </div>
          </main>
        )}

        {/* FULL-SCREEN RESTAURANT MENU PAGE WITH FLOATING MENU SECTIONS DRAWER */}
        {activeTab === 'restaurantMenu' && (() => {
          const hotelsMapFull = new Map();
          foodMenuItems.forEach((fm) => {
            const hId = fm.restaurantId || fm.restaurantName || 'hotel_default';
            const parts = String(fm.restaurantName || 'Nellore Hotel').split('•');
            const hName = parts[0].trim();
            const hArea = (parts[1] || 'Nellore').trim();
            if (!hotelsMapFull.has(hId)) {
              hotelsMapFull.set(hId, { id: hId, name: hName, area: hArea, fullName: fm.restaurantName, img: fm.img });
            }
          });
          users.filter((u) => u.role === 'restaurant' && u.approved).forEach((ru) => {
            if (!hotelsMapFull.has(ru.id)) {
              hotelsMapFull.set(ru.id, {
                id: ru.id,
                name: ru.name,
                area: ru.village || ru.address || 'Nellore',
                fullName: `${ru.name} • ${ru.address || 'Nellore'}`,
                img: ru.profilePhoto || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=400&q=80',
              });
            }
          });
          const openedHotel = Array.from(hotelsMapFull.values()).find((h) => h.id === selectedHotelId) || Array.from(hotelsMapFull.values())[0];
          if (!openedHotel) return null;

          const allDishesForThisHotel = foodMenuItems.filter(
            (d) => (d.restaurantId || d.restaurantName) === openedHotel.id
          );
          const hqFull = hotelMenuSearch.trim().toLowerCase();
          const matchingHotelDishes = allDishesForThisHotel.filter((dish) => {
            const typeOk =
              restDetailVegFilter === 'All' ||
              (dish.foodType || 'Veg').toLowerCase() === restDetailVegFilter.toLowerCase();
            const searchOk =
              !hqFull ||
              dish.nameEn.toLowerCase().includes(hqFull) ||
              (dish.nameTe && dish.nameTe.includes(hotelMenuSearch.trim())) ||
              String(dish.cuisineCat || '').toLowerCase().includes(hqFull) ||
              String(dish.desc || '').toLowerCase().includes(hqFull);
            return typeOk && searchOk;
          });

          // Group dishes dynamically by the sections this restaurant actually uses (plus Recommended for you)
          const sectionGroupsMap = new Map();
          const recommendedItems = matchingHotelDishes.filter((d) => d.isRecommended !== false);
          if (recommendedItems.length > 0) {
            sectionGroupsMap.set('Recommended for you', recommendedItems);
          }
          matchingHotelDishes.forEach((dish) => {
            const secName = (dish.cuisineCat || 'Specials').trim();
            if (!sectionGroupsMap.has(secName)) sectionGroupsMap.set(secName, []);
            sectionGroupsMap.get(secName).push(dish);
          });
          const sectionEntries = Array.from(sectionGroupsMap.entries());
          const foodUnitsInCart = foodCartEntries.reduce((s, [, q]) => s + Number(q || 0), 0);
          const foodSubtotalInCart = foodCartEntries.reduce((s, [id, q]) => {
            const itm = foodMenuItems.find((x) => x.id === id);
            return s + (itm ? Number(itm.price || 0) * Number(q || 0) : 0);
          }, 0);

          return (
            <>
              <main className="min-h-screen bg-[#F8FAFC] pb-36 text-xs relative">
              {/* STICKY FULL-SCREEN RESTAURANT TOP HEADER & IN-RESTAURANT SEARCH */}
              <div className="sticky top-0 z-30 bg-white border-b border-slate-200 px-3.5 pt-3 pb-2.5 space-y-2.5 shadow-sm">
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => { setSelectedHotelId(null); setHotelMenuSearch(''); setShowRestaurantMenuIndexModal(false); setActiveTab('home'); }}
                    className="h-9 w-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-900 flex items-center justify-center flex-shrink-0"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <div className="flex-1 bg-slate-100 border border-slate-200 rounded-full px-3.5 py-2 flex items-center">
                    <Search className="h-4 w-4 text-[#15803D] mr-2 flex-shrink-0" />
                    <input
                      type="text"
                      value={hotelMenuSearch}
                      onChange={(e) => setHotelMenuSearch(e.target.value)}
                      placeholder={`Search in ${openedHotel.name}...`}
                      className="w-full bg-transparent font-bold text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none"
                    />
                    {hotelMenuSearch && (
                      <button type="button" onClick={() => setHotelMenuSearch('')} className="text-slate-400 font-extrabold mr-1.5">✕</button>
                    )}
                    {renderVoiceMicButton((spoken) => setHotelMenuSearch(spoken), 'h-7 w-7')}
                  </div>
                </div>

                {/* RESTAURANT INFO BANNER */}
                <div className="flex items-center justify-between bg-emerald-50/70 border border-emerald-200/80 rounded-2xl px-3 py-2">
                  <div className="min-w-0 pr-2">
                    <h2 className="text-sm font-extrabold text-slate-900 truncate">{openedHotel.name}</h2>
                    <p className="text-[10px] font-bold text-slate-500 truncate">{openedHotel.area} • ⏱ 25-35 mins</p>
                  </div>
                  <div className="flex items-center space-x-1.5 flex-shrink-0">
                    <span className="bg-[#15803D] text-white text-[10px] font-extrabold px-2 py-0.5 rounded-lg">★ 4.6</span>
                  </div>
                </div>

                {/* FILTER PILLS: ALL / VEG / EGG / NON-VEG */}
                <div className="flex space-x-2 overflow-x-auto pb-0.5">
                  {[
                    { id: 'All', label: 'All Items', dot: '🍽️' },
                    { id: 'Veg', label: 'Veg', dot: '🟢' },
                    { id: 'Egg', label: 'Egg', dot: '🥚' },
                    { id: 'Non-Veg', label: 'Non-veg', dot: '🔺' },
                  ].map((fp) => {
                    const isSel = restDetailVegFilter === fp.id;
                    return (
                      <button
                        key={fp.id}
                        type="button"
                        onClick={() => setRestDetailVegFilter(fp.id)}
                        className={`flex-shrink-0 px-3 py-1.5 rounded-xl font-extrabold text-[11px] border flex items-center space-x-1.5 transition ${
                          isSel
                            ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        <span>{fp.dot}</span>
                        <span>{fp.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* COLLAPSIBLE MENU SECTIONS & DISH CARDS */}
              <div className="p-4 space-y-4">
                {sectionEntries.length === 0 ? (
                  <div className="bg-white rounded-3xl p-6 text-center border border-emerald-200 space-y-2.5 shadow-sm">
                    <p className="text-xs font-extrabold text-slate-800">
                      {hotelMenuSearch.trim()
                        ? `"${hotelMenuSearch}" is not available in ${openedHotel.name}.`
                        : `No items found in ${openedHotel.name} for this filter.`}
                    </p>
                    <p className="text-[10px] text-slate-500 font-semibold">Search other restaurants in Nellore to order this dish.</p>
                    <button
                      type="button"
                      onClick={() => {
                        const searchedItem = hotelMenuSearch.trim();
                        setSelectedHotelId(null);
                        if (searchedItem) setFoodSearch(searchedItem);
                        setHotelMenuSearch('');
                        setActiveTab('home');
                      }}
                      className="bg-[#15803D] text-white font-extrabold text-xs px-4 py-2.5 rounded-full shadow"
                    >
                      Search in Other Restaurants →
                    </button>
                  </div>
                ) : (
                  sectionEntries.map(([secTitle, secDishes]) => {
                    const secAnchorId = 'rest_sec_' + secTitle.replace(/[^a-zA-Z0-9]/g, '_');
                    const isCollapsed = Boolean(collapsedMenuSections[secTitle]);
                    return (
                      <section key={secTitle} id={secAnchorId} className="bg-white rounded-3xl p-3.5 shadow-sm border border-slate-100 space-y-3 scroll-mt-40">
                        <button
                          type="button"
                          onClick={() => setCollapsedMenuSections((prev) => ({ ...prev, [secTitle]: !prev[secTitle] }))}
                          className="w-full flex items-center justify-between text-left"
                        >
                          <div>
                            <span className="text-[10px] font-extrabold text-[#15803D] block">Items at best price</span>
                            <h3 className="text-sm font-extrabold text-slate-900">{secTitle} ({secDishes.length})</h3>
                          </div>
                          <ChevronDown className={`h-4 w-4 text-slate-600 transition-transform ${isCollapsed ? '-rotate-90' : 'rotate-180'}`} />
                        </button>

                        {!isCollapsed && (
                          <div className="divide-y divide-slate-100">
                            {secDishes.map((dish) => {
                              const qDish = cart[dish.id] || 0;
                              const fType = dish.foodType || 'Veg';
                              return (
                                <div key={dish.id} className="py-3 first:pt-1 last:pb-1 flex items-start justify-between gap-3">
                                  <div className="flex-1 min-w-0 space-y-1">
                                    <div className="flex items-center space-x-1.5">
                                      <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded border ${
                                        fType === 'Veg'
                                          ? 'border-emerald-600 text-emerald-700 bg-emerald-50'
                                          : fType === 'Egg'
                                          ? 'border-amber-500 text-amber-700 bg-amber-50'
                                          : 'border-rose-600 text-rose-700 bg-rose-50'
                                      }`}>
                                        {fType === 'Veg' ? '● VEG' : fType === 'Egg' ? '● EGG' : '▲ NON-VEG'}
                                      </span>
                                      <span className="text-[9px] font-bold text-slate-400">⏱ {dish.prepMins} mins</span>
                                    </div>
                                    <h4 className="text-sm font-extrabold text-slate-900 leading-snug">{dish.nameEn}</h4>
                                    <p className="text-[10px] font-bold text-[#15803D]">{dish.nameTe}</p>
                                    <div className="flex items-center space-x-1.5">
                                      <span className="text-sm font-extrabold text-slate-900">₹{dish.price}</span>
                                      {dish.mrp > dish.price && <span className="text-[10px] text-slate-400 line-through">₹{dish.mrp}</span>}
                                    </div>
                                    {dish.desc && <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed">{dish.desc}</p>}
                                  </div>

                                  <div className="flex flex-col items-center flex-shrink-0 w-28">
                                    <img src={dish.img} alt={dish.nameEn} className="h-24 w-28 rounded-2xl object-cover border border-slate-100 shadow-sm" />
                                    {!dish.inStock ? (
                                      <span className="-mt-3 bg-rose-50 border border-rose-200 text-rose-600 font-extrabold text-[10px] px-3 py-1 rounded-xl shadow-sm">Sold Out</span>
                                    ) : qDish === 0 ? (
                                      <button
                                        type="button"
                                        onClick={() => setCart({ ...cart, [dish.id]: 1 })}
                                        className="-mt-3 bg-white hover:bg-emerald-50 border-2 border-[#15803D] text-[#15803D] font-extrabold text-xs px-5 py-1.5 rounded-xl shadow-md"
                                      >
                                        ADD +
                                      </button>
                                    ) : (
                                      <div className="-mt-3 flex items-center bg-[#15803D] text-white rounded-xl px-3 py-1.5 space-x-3 font-extrabold text-xs shadow-md">
                                        <button type="button" onClick={() => setCart((c) => { const n = { ...c }; if (n[dish.id] <= 1) delete n[dish.id]; else n[dish.id]--; return n; })}>-</button>
                                        <span>{qDish}</span>
                                        <button type="button" onClick={() => setCart({ ...cart, [dish.id]: qDish + 1 })}>+</button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </section>
                    );
                  })
                )}
              </div>

              </main>
              {sectionEntries.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowRestaurantMenuIndexModal(true)}
                  className="fixed right-4 bottom-44 z-40 bg-slate-950 text-white border border-slate-700 px-4 py-2.5 rounded-2xl shadow-2xl flex items-center space-x-1.5 text-xs font-extrabold active:scale-95"
                >
                  <Utensils className="h-4 w-4 text-[#FDE047]" />
                  <span>Menu</span>
                </button>
              )}

              {/* BOTTOM STICKY OFFER / VIEW FOOD CART BAR */}
              <div className="fixed bottom-16 left-0 right-0 max-w-md mx-auto px-3 z-30">
                {foodUnitsInCart > 0 ? (
                  <button
                    type="button"
                    onClick={() => { setCustomerVertical('food'); setActiveTab('cart'); }}
                    className="w-full bg-[#15803D] text-white font-extrabold py-3 px-4 rounded-2xl shadow-xl flex items-center justify-between text-xs"
                  >
                    <span>{foodUnitsInCart} Dish(es) • ₹{foodSubtotalInCart}</span>
                    <span className="text-[#FDE047]">View Food Cart →</span>
                  </button>
                ) : (
                  <div className="bg-slate-900/95 text-white text-[11px] font-extrabold py-2.5 px-4 rounded-2xl shadow-lg flex items-center justify-center space-x-2">
                    <span>🛵</span>
                    <span>Get FREE delivery above ₹149</span>
                  </div>
                )}
              </div>

              {/* POPUP MENU SECTIONS INDEX MODAL (LIKE REFERENCE SCREENSHOTS) */}
              {showRestaurantMenuIndexModal && (
                <div className="fixed inset-0 bg-black/65 backdrop-blur-[2px] z-50 flex flex-col justify-end items-end p-4 pb-24 max-w-md mx-auto">
                  <div className="w-72 max-h-[68vh] bg-slate-950 text-white rounded-3xl p-4 shadow-2xl border border-slate-800 flex flex-col justify-between space-y-3">
                    <div className="overflow-y-auto space-y-1 pr-1">
                      {sectionEntries.map(([secTitle, secDishes]) => {
                        const targetId = 'rest_sec_' + secTitle.replace(/[^a-zA-Z0-9]/g, '_');
                        return (
                          <button
                            key={secTitle}
                            type="button"
                            onClick={() => {
                              setCollapsedMenuSections((prev) => ({ ...prev, [secTitle]: false }));
                              setShowRestaurantMenuIndexModal(false);
                              setTimeout(() => {
                                const el = document.getElementById(targetId);
                                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }, 60);
                            }}
                            className="w-full py-2.5 px-2.5 rounded-xl hover:bg-slate-900 flex items-center justify-between text-left transition"
                          >
                            <span className="text-xs font-extrabold text-slate-100">{secTitle}</span>
                            <span className="text-xs font-extrabold text-[#FDE047]">{secDishes.length}</span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex justify-end pt-1 border-t border-slate-800">
                      <button
                        type="button"
                        onClick={() => setShowRestaurantMenuIndexModal(false)}
                        className="bg-white text-slate-950 font-extrabold text-xs px-4 py-2 rounded-full shadow"
                      >
                        ✕ Close
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          );
        })()}

{/* SEPARATE NOTIFICATIONS PAGE */}
        {activeTab === 'notifications' && (
          <main className="p-4 space-y-3 text-xs">
            <div className="flex items-center space-x-3">
              <button onClick={() => setActiveTab('home')} className="p-2 rounded-full bg-white shadow-sm">
                <ArrowLeft className="h-4 w-4" />
              </button>
              <h2 className="text-base font-extrabold text-slate-900">Notifications & Offers ({customerAlerts.length})</h2>
            </div>

            {customerAlerts.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 text-center font-bold text-slate-400">
                No notifications yet.
              </div>
            ) : (
              customerAlerts.map((bo) => (
                <div key={bo.id} className="bg-gradient-to-r from-amber-50 to-emerald-50 border border-amber-300 rounded-2xl p-3.5 shadow-sm space-y-1">
                  <span className="bg-[#15803D] text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full">{bo.tag}</span>
                  <p className="text-xs font-extrabold text-slate-900 pt-0.5">{bo.message}</p>
                  <p className="text-[9px] text-slate-500">{bo.date}</p>
                </div>
              ))
            )}
          </main>
        )}

        {activeTab === 'categories' && (
          customerVertical === 'food' ? (
            <main className="p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900">Food Categories</h2>
                <button type="button" onClick={() => setActiveTab('home')} className="text-[11px] font-extrabold text-[#DC2626]">Back to Food Home</button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { id: 'All', title: 'All Food', sub: 'Tiffins, Meals & Biryani' },
                  { id: 'Tiffins', title: 'Tiffins', sub: 'Dosa, Idli, Vada' },
                  { id: 'Meals', title: 'Meals', sub: 'Andhra Full Meals' },
                  { id: 'Biryani', title: 'Biryani', sub: 'Chicken Dum Biryani' },
                ].map((fcObj) => (
                  <button
                    key={fcObj.id}
                    type="button"
                    onClick={() => { setFoodSelectedCat(fcObj.id); setActiveTab('home'); }}
                    className={`rounded-2xl p-3.5 border text-left shadow-sm ${foodSelectedCat === fcObj.id ? 'border-2 border-[#DC2626] bg-rose-50' : 'border-slate-100 bg-white'}`}
                  >
                    <p className="text-xs font-extrabold text-slate-900">{fcObj.title}</p>
                    <p className="text-[10px] font-bold text-[#DC2626] mt-0.5">{fcObj.sub}</p>
                  </button>
                ))}
              </div>
            </main>
          ) : selectedCat === 'All' ? (
            <main className="p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900">Categories</h2>
                <span className="text-xs font-extrabold text-[#15803D]">All ({categoriesList.length})</span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {categoriesList.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCat(cat.labelEn)}
                    className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 text-center space-y-1.5 hover:border-[#15803D] transition"
                  >
                    <img src={cat.img} alt={cat.labelEn} className="h-16 w-16 rounded-2xl object-cover mx-auto" />
                    <h3 className="text-[10px] font-extrabold text-slate-900 line-clamp-2 leading-tight">{cat.labelEn}</h3>
                    <p className="text-[9px] font-bold text-[#15803D] truncate">{cat.labelTe}</p>
                  </button>
                ))}
              </div>
            </main>
          ) : (
            <main className="flex h-[calc(100vh-64px)] bg-white text-xs overflow-hidden">
              <div className="w-24 bg-slate-50 border-r border-slate-200 overflow-y-auto py-2 space-y-1">
                <button
                  type="button"
                  onClick={() => setSelectedCat('All')}
                  className="w-full px-1.5 py-2 text-center text-[10px] font-extrabold text-[#15803D] border-b border-slate-200 mb-1"
                >
                  ← All Grid
                </button>
                {categoriesList.map((cat) => {
                  const isActive = selectedCat === cat.labelEn;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCat(cat.labelEn)}
                      className={`w-full px-1.5 py-2.5 flex flex-col items-center text-center relative transition ${isActive ? 'bg-white text-[#15803D] font-extrabold' : 'text-slate-600 font-semibold'}`}
                    >
                      {isActive && <span className="absolute left-0 top-2 bottom-2 w-1 bg-[#15803D] rounded-r" />}
                      <img src={cat.img} alt={cat.labelEn} className="h-11 w-11 rounded-xl object-cover mb-1 border border-slate-200" />
                      <span className="text-[9px] leading-tight line-clamp-2">{cat.labelEn}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-2.5 bg-[#F8FAFC]">
                {(() => {
                  const catProducts = products.filter((p) => p.cat === selectedCat);
                  return (
                    <>
                      <div className="flex items-center justify-between border-b pb-1.5">
                        <h2 className="text-sm font-extrabold text-slate-900">{selectedCat}</h2>
                        <span className="text-[10px] font-bold text-[#15803D]">{catProducts.length} items</span>
                      </div>
                      {catProducts.length === 0 ? (
                        <div className="bg-white rounded-2xl p-6 text-center text-slate-400 font-bold">No products listed in {selectedCat} yet.</div>
                      ) : (
                        catProducts.map((p) => renderCustomerProductCard(p))
                      )}
                    </>
                  );
                })()}
              </div>
            </main>
          )
        )}

{activeTab === 'productDetail' && detailProduct && (
          <main className="bg-white min-h-screen pb-24 text-xs">
            <div className="relative h-64 w-full bg-slate-100">
              <img src={detailProduct.img} alt={detailProduct.nameEn} className="h-full w-full object-cover" />
              <button onClick={() => setActiveTab('home')} className="absolute top-4 left-4 h-9 w-9 rounded-full bg-white/90 flex items-center justify-center shadow">
                <ArrowLeft className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                {(detailProduct.postedByRole || 'farmer') === 'farmer' && (
                  <span className="inline-flex items-center space-x-1 bg-emerald-100 text-[#15803D] text-[10px] font-extrabold px-2.5 py-1 rounded-full">
                    <Sprout className="h-3 w-3" />
                    <span>From Farmer • {detailProduct.farmerName}</span>
                  </span>
                )}
                <h2 className="text-xl font-extrabold text-slate-900 mt-2">{detailProduct.nameEn} ({detailProduct.quality || 'Grade A'})</h2>
                <p className="text-sm font-bold text-[#15803D]">{detailProduct.nameTe} • ₹{detailProduct.retailPrice} / {detailProduct.packLabel}</p>
              </div>
              <p className="text-slate-600">{detailProduct.desc}</p>
              <button
                onClick={() => {
                  setCart({ ...cart, [detailProduct.id]: detailQty });
                  notify('Added to Cart!');
                  setActiveTab('cart');
                }}
                className="w-full bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow-md text-sm"
              >
                Add to Cart • ₹{detailProduct.retailPrice * detailQty}
              </button>
            </div>
          </main>
        )}

        {activeTab === 'cart' && (
          <main className="p-4 space-y-3.5 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">{isFoodView ? 'Food Cart' : 'Mart Cart'}</h2>
              {activeCartEntries.length > 0 && (
                <button onClick={() => setCart((prev) => { const next = { ...prev }; activeCartEntries.forEach(([k]) => delete next[k]); return next; })} className="text-rose-600 font-extrabold">Clear All</button>
              )}
            </div>
            {activeCartEntries.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 text-center font-bold text-slate-400 shadow-sm">{isFoodView ? 'Your Food Cart is empty.' : 'Your Mart Cart is empty.'}</div>
            ) : (
              <>
                {activeCartEntries.map(([id, qty]) => {
                  const p = products.find((x) => x.id === id) || foodMenuItems.find((x) => x.id === id);
                  if (!p) return null;
                  const unitRate = Number(p.retailPrice ?? p.price ?? 0);
                  return (
                    <div key={id} className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <img src={p.img} alt={p.nameEn} className="h-14 w-14 rounded-xl object-cover" />
                        <div>
                          <h4 className="font-extrabold text-slate-900">{p.nameEn}</h4>
                          <p className="text-[10px] text-slate-500">{p.restaurantName || p.farmerName}</p>
                          <p className="text-[#15803D] font-extrabold">₹{unitRate} / {p.packLabel || p.unit}</p>
                        </div>
                      </div>
                      <div className="flex items-center border border-slate-200 rounded-xl px-2.5 py-1 space-x-2.5 font-extrabold">
                        <button onClick={() => setCart((c) => { const n = { ...c }; if (n[id] <= 1) delete n[id]; else n[id]--; return n; })}>-</button>
                        <span>{qty}</span>
                        <button onClick={() => setCart({ ...cart, [id]: qty + 1 })}>+</button>
                      </div>
                    </div>
                  );
                })}
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2">
                  <div className="flex justify-between text-sm font-extrabold"><span>Subtotal</span><span>₹{subtotal}</span></div>
                  <button onClick={() => setActiveTab('checkout')} className="w-full bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow-md text-sm">Proceed to Checkout</button>
                </div>
              </>
            )}
          </main>
        )}

{activeTab === 'checkout' && (
          <main className="p-4 space-y-3.5 text-xs">
            <div className="flex items-center space-x-3">
              <button onClick={() => setActiveTab('cart')} className="p-2 rounded-full bg-white shadow-sm">
                <ArrowLeft className="h-4 w-4" />
              </button>
              <h2 className="text-base font-extrabold text-slate-900">Checkout</h2>
            </div>

            <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-start justify-between">
              <div>
                <p className="font-extrabold text-slate-900">Delivery Address ({activeAddr.tag})</p>
                <p className="text-slate-500 mt-0.5">{activeAddr.full}</p>
              </div>
              <button onClick={() => setActiveTab('selectLocation')} className="text-[#15803D] font-extrabold">Change</button>
            </div>

            <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 space-y-2">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="Enter Coupon Code (e.g., RYTHU30)"
                  className="flex-1 bg-slate-50 border rounded-xl px-3 py-2 font-extrabold"
                />
                <button
                  type="button"
                  onClick={() => handleApplyCouponCode(promoInput)}
                  className="bg-[#15803D] text-white font-extrabold px-4 rounded-xl"
                >
                  Apply
                </button>
              </div>
            </div>

            {/* WALLET BALANCE TOGGLE OPTION (TICK / UNTICK ANYTIME) */}
            <label
              onClick={() => setUseWalletBalance((prev) => !prev)}
              className={`bg-white rounded-2xl p-3.5 shadow-sm border-2 flex items-center justify-between cursor-pointer transition ${useWalletBalance && availableWallet > 0 ? 'border-[#15803D] bg-emerald-50/50' : 'border-slate-100'}`}
            >
              <div className="flex items-center space-x-3">
                <div className="h-9 w-9 rounded-xl bg-emerald-100 text-[#15803D] flex items-center justify-center flex-shrink-0">
                  <Wallet className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-extrabold text-slate-900 text-xs">Use Rythu Wallet Balance</p>
                  <p className="text-[10px] font-bold text-[#15803D]">
                    Available Balance: ₹{availableWallet}
                    {availableWallet > 0 && useWalletBalance ? ` (Applying -₹${walletDeduction})` : ''}
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={useWalletBalance && availableWallet > 0}
                disabled={availableWallet <= 0}
                onChange={(e) => setUseWalletBalance(e.target.checked)}
                onClick={(e) => e.stopPropagation()}
                className="accent-[#15803D] h-4 w-4"
              />
            </label>

            <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-slate-900">Payment Method</h3>
              </div>
              {[
                { id: 'phonepe', label: 'PhonePe UPI' },
                { id: 'gpay', label: 'Google Pay (GPay)' },
                { id: 'paytm', label: 'Paytm UPI' },
                { id: 'cred', label: 'CRED UPI' },
                { id: 'card', label: 'Credit / Debit Card' },
                { id: 'cod', label: 'Cash on Delivery (COD)' },
              ].map((pm) => (
                <label key={pm.id} onClick={() => setPayMode(pm.id)} className={`flex items-center justify-between rounded-xl border-2 p-2.5 cursor-pointer ${payMode === pm.id ? 'border-[#15803D] bg-emerald-50/40' : 'border-slate-100'}`}>
                  <div className="flex items-center space-x-2.5">
                    <PaymentBadge type={pm.id} />
                    <span className="font-extrabold text-slate-800">{pm.label}</span>
                  </div>
                  <input type="radio" checked={payMode === pm.id} onChange={() => setPayMode(pm.id)} className="accent-[#15803D]" />
                </label>
              ))}
              {payMode === 'card' && (
                <div className="pt-2 space-y-2">
                  <input type="text" maxLength={19} value={cardNo} onChange={(e) => setCardNo(e.target.value)} placeholder="16-Digit Card Number" className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" maxLength={5} value={cardExp} onChange={(e) => setCardExp(e.target.value)} placeholder="MM/YY" className="bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
                    <input type="password" maxLength={4} value={cardCvv} onChange={(e) => setCardCvv(e.target.value)} placeholder="CVV" className="bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
                  </div>
                </div>
              )}
              {cardError && <p className="text-rose-600 font-bold">{cardError}</p>}
            </div>

            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-1.5">
              <div className="flex justify-between"><span>Subtotal</span><span className="font-bold">₹{subtotal}</span></div>
              {autoTierDiscount > 0 && <div className="flex justify-between text-[#15803D] font-extrabold"><span>{autoTierLabel}</span><span>-₹{autoTierDiscount}</span></div>}
              {promoDeduction > 0 && <div className="flex justify-between text-[#15803D] font-extrabold"><span>Coupon ({appliedCouponObj.code})</span><span>-₹{promoDeduction}</span></div>}
              <div className="flex justify-between"><span>Delivery (Free ₹149+)</span><span className="font-bold">{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span></div>
              <div className="flex justify-between"><span>Handling Fee</span><span className="font-bold">₹{handlingFee}</span></div>
              {walletDeduction > 0 && (
                <div className="flex justify-between text-[#15803D] font-extrabold">
                  <span>Wallet Balance Used</span>
                  <span>-₹{walletDeduction}</span>
                </div>
              )}
              <div className="border-t pt-2 flex justify-between text-sm font-extrabold text-slate-900"><span>Payable Total</span><span>₹{payableTotal}</span></div>

              {payableTotal === 0 ? (
                <button type="button" onClick={finalizeAndOpenOrderTracking} className="w-full mt-2 bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow-md text-sm">
                  Place Order (Paid via Wallet) • ₹0
                </button>
              ) : payMode === 'card' || payMode === 'cod' ? (
                <button type="button" onClick={handlePayAndPlaceOrderTrigger} className="w-full mt-2 bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow-md text-sm">
                  Pay & Place Order • ₹{payableTotal}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePayAndPlaceOrderTrigger}
                  className="block w-full mt-2 bg-[#15803D] text-white text-center font-extrabold py-3.5 rounded-2xl shadow-md text-sm"
                >
                  Pay ₹{payableTotal} via {payMode.toUpperCase()} & Track Order ↗
                </button>
              )}
            </div>
          </main>
        )}

{/* ZEPTO-STYLE CUSTOMER LIVE TRACKING SCREEN */}
        {activeTab === 'trackOrder' && trackingOrder && (() => {
          const etaInfo = getTrafficAndDeliveryEta(trackingOrder.distanceKm || 2.4, trackingOrder.status);
          const stageSteps = ['Placed', 'Accepted', 'Preparing', 'Partner Assigned', 'Out For Delivery', 'Delivered'];
          const stageIdx =
            trackingOrder.status === 'Delivered' ? 5 :
            trackingOrder.status === 'Out for Delivery' ? 4 :
            trackingOrder.status === 'Partner Assigned' ? 3 :
            trackingOrder.status === 'Preparing' ? 2 :
            ['Order Partially Accepted', 'Order Fully Accepted', 'Order Accepted'].includes(trackingOrder.status) ? 1 : 0;
          const dropRouteUrl =
            trackingOrder.buyerLat && trackingOrder.buyerLng
              ? `https://www.google.com/maps/dir/?api=1&destination=${trackingOrder.buyerLat},${trackingOrder.buyerLng}`
              : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(trackingOrder.buyerAddress || 'Nellore')}`;

          return (
            <main className="pb-10 text-xs">
              <div className="bg-gradient-to-b from-[#15803D] to-[#22C55E] text-white p-5 rounded-b-[32px] shadow-md flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <button onClick={() => setActiveTab('orders')} className="p-2 rounded-full bg-white/15">
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <div>
                    <h2 className="text-base font-extrabold">{trackingOrder.status}</h2>
                    <p className="text-[11px] text-emerald-100">Order ID: {trackingOrder.id}</p>
                  </div>
                </div>
                {!['Delivered', 'Not Delivered'].includes(trackingOrder.status) && (
                  <span className="bg-[#FDE047] text-slate-900 font-extrabold px-3 py-1 rounded-full text-xs">
                    ~{etaInfo.etaMinutes} mins
                  </span>
                )}
              </div>

              <div className="p-4 space-y-3.5">
                {trackingOrder.status === 'Not Delivered' && (
                  <div className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-3.5 space-y-1">
                    <p className="font-extrabold text-rose-800 text-xs">✕ Order Not Delivered</p>
                    <p className="text-[11px] font-bold text-rose-700">
                      Reason: {trackingOrder.notDeliveredReason || 'Delivery could not be completed'}
                    </p>
                  </div>
                )}

                {!['Delivered', 'Not Delivered'].includes(trackingOrder.status) && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 flex items-center justify-between">
                    <div>
                      <p className="font-extrabold text-[#0F5132]">Arriving in ~{etaInfo.etaMinutes} mins</p>
                      <p className="text-[10px] font-bold text-slate-600">
                        Distance: {etaInfo.distanceKm} km • {etaInfo.trafficLabel}
                      </p>
                    </div>
                    <Truck className="h-5 w-5 text-[#EA580C]" />
                  </div>
                )}

                <div className="grid grid-cols-5 gap-1">
                  {stageSteps.map((st, idx) => (
                    <div key={st} className="text-center space-y-1">
                      <div className={`h-1.5 rounded-full ${idx <= stageIdx ? 'bg-[#15803D]' : 'bg-slate-200'}`} />
                      <p className={`text-[8px] font-extrabold leading-tight ${idx <= stageIdx ? 'text-[#15803D]' : 'text-slate-400'}`}>
                        {st}
                      </p>
                    </div>
                  ))}
                </div>

                {(trackingOrder.pickupStops || []).length > 0 && (
                  <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 space-y-2">
                    <p className="font-extrabold text-slate-900">
                      Seller Acceptance ({trackingOrder.pickupStops.filter((s) => s.stopStatus === 'Accepted').length}/{trackingOrder.pickupStops.length} Accepted)
                    </p>
                    {trackingOrder.pickupStops.map((st, idx) => (
                      <div key={st.stopId} className="flex items-center justify-between text-[11px] border-t pt-1.5">
                        <div className="min-w-0 pr-2">
                          <p className="font-extrabold text-slate-800 truncate">
                            {idx + 1}. {st.acceptedByUserName || st.sellerName} ({st.sellerRole.toUpperCase()})
                          </p>
                          <p className="text-[10px] text-slate-500 truncate">{st.itemsSummary.join(', ')}</p>
                        </div>
                        <span
                          className={`font-extrabold px-2 py-0.5 rounded-full text-[10px] flex-shrink-0 ${st.pickedUp ? 'bg-emerald-100 text-[#15803D]' : st.stopStatus === 'Accepted' ? 'bg-sky-100 text-sky-700' : 'bg-amber-100 text-amber-800'}`}
                        >
                          {st.pickedUp ? '✓ Picked Up' : st.stopStatus}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {['Partner Assigned', 'Out for Delivery'].includes(trackingOrder.status) ? (
                  <>
                    <LiveScooterMap
                      lat={liveLat}
                      lng={liveLng}
                      title="Delivery Partner Live Scooter"
                      height={215}
                      orderObj={trackingOrder}
                      isHeadingToPickup={false}
                      routeUrl={dropRouteUrl}
                      badgeText={`🛵 Out for Delivery • ~${etaInfo.etaMinutes} mins`}
                    />

                    {trackingOrder.driverName && trackingOrder.status === 'Out for Delivery' && (
                      <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="h-11 w-11 rounded-full bg-emerald-100 text-[#15803D] font-extrabold flex items-center justify-center text-xl">
                            🛵
                          </div>
                          <div>
                            <p className="text-[10px] text-slate-400 font-bold">Delivery Partner</p>
                            <h4 className="font-extrabold text-slate-900">{trackingOrder.driverName}</h4>
                            {trackingOrder.driverMobile && (
                              <p className="text-[10px] text-slate-500">+91 {trackingOrder.driverMobile}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <a
                            href={`tel:${trackingOrder.driverMobile || '8328261103'}`}
                            className="p-2.5 bg-emerald-50 text-[#15803D] border border-emerald-200 rounded-full flex items-center space-x-1 font-extrabold text-[10px]"
                          >
                            <Phone className="h-4 w-4" />
                            <span>Call</span>
                          </a>
                          <a
                            href={`sms:${trackingOrder.driverMobile || '8328261103'}`}
                            className="p-2.5 bg-sky-50 text-sky-700 border border-sky-200 rounded-full flex items-center space-x-1 font-extrabold text-[10px]"
                          >
                            <MessageSquare className="h-4 w-4" />
                            <span>Msg</span>
                          </a>
                        </div>
                      </div>
                    )}
                  </>
                ) : trackingOrder.status !== 'Delivered' ? (
                  <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200 space-y-2 text-center">
                    <span className="inline-block bg-amber-100 text-amber-900 text-[10px] font-extrabold px-3 py-1 rounded-full">
                      Current Status: {trackingOrder.status}
                    </span>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      {trackingOrder.status === 'Partner Assigned'
                        ? 'Delivery Partner Assigned & Heading to Pickup'
                        : trackingOrder.status === 'Order Fully Accepted' || trackingOrder.status === 'Order Partially Accepted'
                        ? 'Order Accepted • Assigning Delivery Partner'
                        : 'Order Placed • Awaiting Seller Acceptance'}
                    </h3>
                    <p className="text-[11px] font-semibold text-slate-500">
                      Live map tracking will start automatically once the order is Out for Delivery.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* ITEMIZED ORDER SUMMARY & RAISE A CONCERN PER ITEM */}
                    <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <div>
                          <h3 className="text-sm font-extrabold text-slate-900">Order Summary</h3>
                          <p className="text-[10px] font-bold text-slate-400">
                            Order ID: {trackingOrder.id} • {trackingOrder.date || 'Delivered'}
                          </p>
                        </div>
                        <span className="bg-emerald-50 text-[#15803D] text-[10px] font-extrabold px-2.5 py-1 rounded-full">
                          ✓ Delivered
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {(trackingOrder.items || []).map((it, idx) => {
                          const lineTotal = Number(it.price || 0) * Number(it.qty || 1);
                          return (
                            <div
                              key={`${it.id || idx}_${idx}`}
                              className="bg-slate-50 rounded-2xl p-3 border border-slate-200/70 space-y-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center space-x-2.5 min-w-0">
                                  {it.img && (
                                    <img
                                      src={it.img}
                                      alt={it.name}
                                      className="h-11 w-11 rounded-xl object-cover bg-white flex-shrink-0 border border-slate-200"
                                    />
                                  )}
                                  <div className="min-w-0">
                                    <h4 className="font-extrabold text-slate-900 text-xs truncate">{it.name}</h4>
                                    <p className="text-[10px] font-bold text-slate-500">
                                      Qty: {it.qty} {it.unit || 'Kg'} × ₹{Number(it.price || 0)}
                                    </p>
                                  </div>
                                </div>
                                <span className="font-extrabold text-slate-900 text-xs flex-shrink-0">
                                  ₹{lineTotal}
                                </span>
                              </div>

                              {(() => {
                                const isFoodOrderItem =
                                  Boolean(trackingOrder.isFoodOrder) ||
                                  (it.postedByRole || '').toLowerCase() === 'restaurant';
                                const deliveredTs = Number(trackingOrder.deliveredAt || 0);
                                const isDelivered = trackingOrder.status === 'Delivered' && deliveredTs > 0;
                                const windowMs = isFoodOrderItem ? 30 * 60 * 1000 : 5 * 60 * 60 * 1000;
                                const isWithinWindow = isDelivered && Date.now() - deliveredTs <= windowMs;
                                if (!isWithinWindow) {
                                  return (
                                    <div className="pt-1 border-t border-slate-200/70 flex items-center justify-between text-[10px] text-slate-400 font-bold">
                                      <span>
                                        {isFoodOrderItem
                                          ? 'Concern window closed (Food concerns valid only within 30 mins of delivery)'
                                          : 'Concern window closed (Valid only within 5 hrs of delivery)'}
                                      </span>
                                    </div>
                                  );
                                }
                                return (
                                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/70">
                                    <span className="text-[10px] font-semibold text-slate-500">
                                      {isFoodOrderItem
                                        ? 'Food issue? (30 mins post-delivery window)'
                                        : 'Damaged or Expired item? (5h window)'}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const defaultIssue = 'Damaged Item';
                                        setConcernStep(1);
                                        setConcernIssueType('Damaged Item');
                                        setConcernSubReason('Damaged / Crushed / Spoiled item');
                                        setConcernAffectedQty(Number(it.qty || 1));
                                        setConcernResolutionPref('Wallet Refund');
                                        setConcernCallLang('Telugu');
                                        setConcernPhotoPreview('');
                                        setConcernPhotoIsMismatch(false);
                                        setConcernAiStep('ai_response');
                                        setConcernAiVerifiedStatus('Upload Photo for AI Product Match');
                                        setConcernAiReply(
                                          `నమస్తే ${currentUser.name}! "${it.name}" (${it.qty} ${it.unit || 'Kg'}, ₹${lineTotal}) పై సమస్య వివరాలను AI చెక్ చేస్తుంది. దయచేసి స్పష్టమైన ఫోటో అప్‌లోడ్ చేయండి.`
                                        );
                                        setConcernModal({
                                          orderId: trackingOrder.id,
                                          itemName: it.name,
                                          itemQty: Number(it.qty || 1),
                                          itemUnit: it.unit || 'Kg',
                                          unitPrice: Number(it.price || 0),
                                          itemPrice: lineTotal,
                                          sellerId: it.sellerId || null,
                                          sellerName: it.sellerName || 'Rythu Basket Seller',
                                        });
                                      }}
                                      className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-extrabold text-[10px] px-3 py-1.5 rounded-xl flex items-center space-x-1 transition"
                                    >
                                      <HelpCircle className="h-3 w-3" />
                                      <span>Raise a Concern</span>
                                    </button>
                                  </div>
                                );
                              })()}
                            </div>
                          );
                        })}
                      </div>

                      {/* TOTAL BILL SUMMARY */}
                      <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3 space-y-1">
                        <div className="flex justify-between text-[11px] font-bold text-slate-600">
                          <span>Items Count</span>
                          <span>{(trackingOrder.items || []).reduce((acc, x) => acc + Number(x.qty || 1), 0)} unit(s)</span>
                        </div>
                        <div className="flex justify-between text-[11px] font-bold text-slate-600">
                          <span>Payment Status</span>
                          <span className="text-[#15803D] font-extrabold">{trackingOrder.paymentStatus || 'PAID'}</span>
                        </div>
                        <div className="border-t border-emerald-200 pt-1.5 mt-1 flex justify-between items-center">
                          <span className="text-xs font-extrabold text-slate-900">Grand Total Paid</span>
                          <span className="text-base font-extrabold text-[#15803D]">₹{trackingOrder.total}</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 text-center space-y-2">
                      <p className="font-extrabold text-[#15803D] text-xs">✓ Order Delivered Successfully!</p>
                      <p className="text-[10px] text-slate-600">
                        Official Tax Invoice has been sent to <strong>{currentUser.email}</strong>.
                      </p>
                      <button
                        type="button"
                        onClick={() => openOrderInvoiceReceipt(trackingOrder)}
                        className="w-full bg-[#0F5132] text-[#FDE047] font-extrabold py-2.5 rounded-xl text-[11px] shadow-sm"
                      >
                        📄 View / Download Tax Invoice PDF
                      </button>
                    </div>
                  </div>
                )}

                {/* FLIPKART-STYLE MULTI-STEP RAISE A CONCERN MODAL */}
                {concernModal && (
                  <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
                    <div className="bg-white rounded-3xl p-5 max-w-sm w-full max-h-[88vh] overflow-y-auto space-y-3.5 shadow-2xl border border-slate-100 text-xs">
                      <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                        <div>
                          <div className="flex items-center space-x-1.5">
                            <span className="bg-emerald-100 text-[#15803D] text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase">
                              Step {concernStep} of 3
                            </span>
                            <span className="bg-amber-50 text-amber-800 border border-amber-200 text-[9px] font-extrabold px-2 py-0.5 rounded-full">
                              5h Window Active
                            </span>
                          </div>
                          <h3 className="text-base font-extrabold text-slate-900 mt-1">Raise a Concern</h3>
                          <p className="text-[11px] font-bold text-slate-500">
                            Order #{concernModal.orderId} • {concernModal.itemName} ({concernModal.itemQty} {concernModal.itemUnit})
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setConcernModal(null)}
                          className="h-7 w-7 rounded-full bg-slate-100 text-slate-600 font-extrabold flex items-center justify-center"
                        >
                          ✕
                        </button>
                      </div>

                      {/* Step Progress Bar */}
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { n: 1, label: 'Issue & Reason' },
                          { n: 2, label: 'Resolution & Photo' },
                          { n: 3, label: 'AI & Escalate' },
                        ].map((stBar) => (
                          <div key={stBar.n} className="space-y-1">
                            <div className={`h-1.5 rounded-full ${concernStep >= stBar.n ? 'bg-[#15803D]' : 'bg-slate-200'}`} />
                            <p className={`text-[9px] font-extrabold text-center ${concernStep >= stBar.n ? 'text-[#15803D]' : 'text-slate-400'}`}>
                              {stBar.label}
                            </p>
                          </div>
                        ))}
                      </div>

                      {concernStep === 1 && (
                        <div className="space-y-3">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-extrabold text-slate-500 uppercase block">
                              1. Select Problem Category (సమస్య రకం)
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                              {[
                                { id: 'Damaged Item', te: 'పాడైన ఐటమ్', reasons: ['Damaged / Crushed / Spoiled item', 'Leaking / Torn packet on delivery', 'Rotten / Bruised produce'] },
                                { id: 'Expired Item', te: 'ఎక్స్‌పైర్ ఐటమ్', reasons: ['Past expiry / best-before date', 'Spoiled / Sour smell before expiry', 'Unsealed / Tampered date label'] },
                                { id: 'Missing / Less Qty', te: 'తక్కువ / మిస్సింగ్', reasons: ['Item missing from delivered bag', 'Weight / quantity less than ordered', 'Half-empty / spilled packet'] },
                                { id: 'Wrong / Quality Issue', te: 'వేరే ఐటమ్ / నాణ్యత', reasons: ['Different product delivered', 'Poor quality / not fresh', 'Size / grade mismatch'] },
                              ].map((catOpt) => {
                                const isActive = concernIssueType === catOpt.id;
                                return (
                                  <button
                                    key={catOpt.id}
                                    type="button"
                                    onClick={() => {
                                      setConcernIssueType(catOpt.id);
                                      setConcernSubReason(catOpt.reasons[0]);
                                    }}
                                    className={`p-2.5 rounded-2xl border-2 text-left transition ${isActive ? 'border-[#15803D] bg-emerald-50 text-[#0F5132] shadow-sm' : 'border-slate-200 bg-slate-50 text-slate-700'}`}
                                  >
                                    <p className="font-extrabold text-[11px]">{catOpt.id}</p>
                                    <p className="text-[9px] font-bold text-[#15803D] mt-0.5">{catOpt.te}</p>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-extrabold text-slate-500 uppercase block">
                              2. Specific Reason (స్పష్టమైన కారణం)
                            </label>
                            <div className="space-y-1.5">
                              {(concernIssueType === 'Expired Item'
                                ? ['Past expiry / best-before date', 'Spoiled / Sour smell before expiry', 'Unsealed / Tampered date label']
                                : concernIssueType === 'Missing / Less Qty'
                                ? ['Item missing from delivered bag', 'Weight / quantity less than ordered', 'Half-empty / spilled packet']
                                : concernIssueType === 'Wrong / Quality Issue'
                                ? ['Different product delivered', 'Poor quality / not fresh', 'Size / grade mismatch']
                                : ['Damaged / Crushed / Spoiled item', 'Leaking / Torn packet on delivery', 'Rotten / Bruised produce']
                              ).map((subR) => (
                                <button
                                  key={subR}
                                  type="button"
                                  onClick={() => setConcernSubReason(subR)}
                                  className={`w-full p-2.5 rounded-xl border text-left font-bold text-[11px] flex items-center justify-between ${concernSubReason === subR ? 'border-[#15803D] bg-emerald-50/70 text-[#0F5132]' : 'border-slate-200 bg-white text-slate-700'}`}
                                >
                                  <span>{subR}</span>
                                  {concernSubReason === subR && <Check className="h-3.5 w-3.5 text-[#15803D]" />}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex items-center justify-between">
                            <div>
                              <p className="font-extrabold text-slate-800 text-[11px]">Affected Quantity ({concernModal.itemUnit})</p>
                              <p className="text-[10px] text-slate-500 font-bold">
                                Est. Claim Value: ₹{Math.min(concernModal.itemPrice, Math.max(1, Number(concernAffectedQty || 1)) * (concernModal.unitPrice || concernModal.itemPrice))}
                              </p>
                            </div>
                            <input
                              type="number"
                              min={1}
                              max={concernModal.itemQty || 100}
                              value={concernAffectedQty}
                              onChange={(e) => setConcernAffectedQty(Math.max(1, Number(e.target.value || 1)))}
                              className="w-20 bg-white border border-emerald-300 rounded-xl px-2.5 py-1.5 text-center font-extrabold text-xs text-[#15803D]"
                            />
                          </div>

                          <button
                            type="button"
                            onClick={() => setConcernStep(2)}
                            className="w-full bg-[#15803D] hover:bg-[#0F5132] text-white font-extrabold py-3.5 rounded-2xl shadow-md text-xs"
                          >
                            Continue to Resolution & Photo →
                          </button>
                        </div>
                      )}

                      {concernStep === 2 && (
                        <div className="space-y-3">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-extrabold text-slate-500 uppercase block">
                              1. Choose Preferred Resolution (పరిష్కారం ఎంచుకోండి)
                            </label>
                            <div className="space-y-1.5">
                              {[
                                { id: 'Wallet Refund', title: 'Instant Refund to Rythu Wallet', desc: 'Fastest credit • Use anytime at checkout' },
                                { id: 'Original Payment Refund', title: 'Refund to Original Payment / UPI', desc: 'Credited after Admin verification' },
                                { id: 'Replacement Item', title: 'Replacement Item', desc: 'Fresh replacement if available in stock' },
                              ].map((resOpt) => (
                                <button
                                  key={resOpt.id}
                                  type="button"
                                  onClick={() => setConcernResolutionPref(resOpt.id)}
                                  className={`w-full p-2.5 rounded-2xl border-2 text-left transition ${concernResolutionPref === resOpt.id ? 'border-[#15803D] bg-emerald-50 text-[#0F5132]' : 'border-slate-200 bg-white text-slate-700'}`}
                                >
                                  <p className="font-extrabold text-[11px]">{resOpt.title}</p>
                                  <p className="text-[9px] text-slate-500 font-semibold">{resOpt.desc}</p>
                                </button>
                              ))}
                            </div>
                          </div>

                          {concernIssueType === 'Expired Item' && !isFreshProduceItem(concernModal.itemName) && (
                            <div className="bg-amber-50/80 border border-amber-300 rounded-2xl p-3 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-extrabold text-amber-900 uppercase">
                                  Barcode Scan (Packaged Item)
                                </span>
                                {concernBarcodeValue && (
                                  <span className="bg-emerald-100 text-[#15803D] text-[9px] font-extrabold px-2 py-0.5 rounded-full">
                                    ✓ {concernBarcodeValue}
                                  </span>
                                )}
                              </div>
                              <p className="text-[9.5px] font-semibold text-amber-800">
                                ప్యాకేజ్డ్ ఐటమ్స్ కోసం బార్‌కోడ్ స్కాన్ చేసి, ఆ తర్వాత కింద EXP / Best Before డేట్ ఫోటో అప్‌లోడ్ చేయండి. (Normal barcode lo expiry date undadu కాబట్టి AI OCR ద్వారా డేట్ చదువుతుంది.)
                              </p>
                              <div className="grid grid-cols-2 gap-2">
                                <label className="bg-white border border-amber-300 text-amber-900 font-extrabold text-[10px] py-2 px-2.5 rounded-xl text-center cursor-pointer shadow-sm">
                                  📷 Scan Barcode Photo
                                  <input
                                    type="file"
                                    accept="image/*"
                                    capture="environment"
                                    className="hidden"
                                    onChange={async (ev) => {
                                      const f = ev.target.files?.[0];
                                      if (!f) return;
                                      setConcernBarcodeStatus('Scanning barcode...');
                                      try {
                                        if ('BarcodeDetector' in window) {
                                          const bmp = await createImageBitmap(f);
                                          const detector = new window.BarcodeDetector({
                                            formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'qr_code'],
                                          });
                                          const codes = await detector.detect(bmp);
                                          if (codes && codes.length > 0) {
                                            const rawCode = codes[0].rawValue || '';
                                            setConcernBarcodeValue(rawCode);
                                            setConcernBarcodeStatus(`✓ Barcode Detected: ${rawCode}`);
                                            const maybeDate = parseExpiryDateFromText(rawCode);
                                            if (maybeDate) {
                                              const expiredNow = maybeDate.dateObj.getTime() < Date.now();
                                              setConcernExpiryResult({
                                                isExpired: expiredNow,
                                                rawStr: maybeDate.rawStr,
                                                message: expiredNow
                                                  ? `✓ QR/Barcode Expiry Verified: ${maybeDate.rawStr} (EXPIRED)`
                                                  : `ℹ️ QR/Barcode Date: ${maybeDate.rawStr} (Not Expired)`,
                                              });
                                            }
                                          } else {
                                            setConcernBarcodeStatus('No barcode detected. Enter manually or upload clear EXP date photo below.');
                                          }
                                        } else {
                                          setConcernBarcodeStatus('BarcodeDetector not supported on this browser. Please type barcode or upload EXP photo.');
                                        }
                                      } catch {
                                        setConcernBarcodeStatus('Could not read barcode. Please enter manually or upload EXP photo.');
                                      }
                                    }}
                                  />
                                </label>
                                <input
                                  type="text"
                                  value={concernBarcodeValue}
                                  onChange={(e) => {
                                    setConcernBarcodeValue(e.target.value);
                                    if (e.target.value.trim()) {
                                      setConcernBarcodeStatus(`Barcode noted: ${e.target.value.trim()}`);
                                    }
                                  }}
                                  placeholder="Or type barcode #"
                                  className="bg-white border border-amber-300 rounded-xl px-2.5 py-2 text-[10px] font-bold"
                                />
                              </div>
                              {concernBarcodeStatus && (
                                <p className="text-[9.5px] font-bold text-[#0F5132]">{concernBarcodeStatus}</p>
                              )}
                              {concernExpiryScanning && (
                                <p className="text-[10px] font-extrabold text-amber-800 animate-pulse">
                                  AI OCR reading Expiry / Best Before date from photo...
                                </p>
                              )}
                              {concernExpiryResult && (
                                <div className={`rounded-xl p-2 text-[10px] font-extrabold ${concernExpiryResult.isExpired ? 'bg-emerald-100 text-[#0F5132] border border-emerald-300' : 'bg-rose-50 text-rose-800 border border-rose-200'}`}>
                                  {concernExpiryResult.message}
                                </div>
                              )}
                            </div>
                          )}

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-extrabold text-slate-500 uppercase block">
                              {concernIssueType === 'Expired Item' && !isFreshProduceItem(concernModal.itemName)
                                ? '2. Upload Clear EXP / Best Before Date Photo (AI OCR Check)'
                                : '2. Upload Item Photo for AI Verification'}
                            </label>
                            <label className="flex items-center justify-between border border-dashed border-emerald-300 bg-emerald-50/40 rounded-2xl p-2.5 cursor-pointer">
                              <div className="flex items-center space-x-2">
                                {concernPhotoPreview ? (
                                  <img src={concernPhotoPreview} alt="Proof" className="h-10 w-10 rounded-xl object-cover border" />
                                ) : (
                                  <Camera className="h-4 w-4 text-[#15803D]" />
                                )}
                                <span className="font-bold text-[11px] text-slate-700">
                                  {concernPhotoPreview ? 'Photo Attached (Tap to change)' : 'Upload damaged / expired item photo'}
                                </span>
                              </div>
                              <span className="text-[10px] font-extrabold text-[#15803D] bg-white px-2.5 py-1 rounded-lg border">
                                Choose
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  try {
                                    const compressed = await compressImageFileToDataUrl(file);
                                    setConcernPhotoPreview(compressed);
                                    setConcernAiLoading(true);
                                    setConcernAiStep('ai_response');

                                    // For packaged Expired Item claims (non-fruits/vegetables), run AI OCR to extract EXP / Best Before date
                                    if (concernIssueType === 'Expired Item' && !isFreshProduceItem(concernModal.itemName)) {
                                      setConcernExpiryScanning(true);
                                      setConcernExpiryResult(null);
                                      try {
                                        if (window.Tesseract && typeof window.Tesseract.recognize === 'function') {
                                          const ocrRes = await window.Tesseract.recognize(compressed, 'eng');
                                          const extractedText = ocrRes?.data?.text || '';
                                          const parsedExp = parseExpiryDateFromText(extractedText);
                                          if (parsedExp) {
                                            const isExp = parsedExp.dateObj.getTime() < Date.now();
                                            const expMsg = isExp
                                              ? `✓ AI Expiry Check: EXPIRED (${parsedExp.rawStr} < Today). Eligible for Refund / Replacement!`
                                              : `ℹ️ AI Expiry Check: NOT EXPIRED (${parsedExp.rawStr} ≥ Today). Please verify label or request Admin review.`;
                                            setConcernExpiryResult({ isExpired: isExp, rawStr: parsedExp.rawStr, message: expMsg });
                                            setConcernPhotoIsMismatch(false);
                                            setConcernAiVerifiedStatus(isExp ? `✓ EXPIRED Verified (${parsedExp.rawStr})` : `ℹ️ Valid Date (${parsedExp.rawStr})`);
                                            setConcernAiReply(
                                              `${expMsg}${concernBarcodeValue ? ` | Barcode: ${concernBarcodeValue}` : ''}`
                                            );
                                            setConcernExpiryScanning(false);
                                            setConcernAiLoading(false);
                                            return;
                                          }
                                        }
                                      } catch {}
                                      setConcernExpiryScanning(false);
                                    }

                                    // Run real on-device AI Vision + Color/Damage analysis immediately
                                    const localVision = await analyzeProduceImageVisually(
                                      compressed,
                                      concernModal.itemName,
                                      `${concernIssueType} (${concernSubReason})`
                                    );

                                    if (!localVision.isMatch) {
                                      setConcernPhotoIsMismatch(true);
                                      setConcernAiVerifiedStatus(localVision.statusBadge);
                                      setConcernAiReply(localVision.reply);
                                      setConcernAiLoading(false);
                                      return;
                                    }

                                    // Also check backend AI Vision if available, otherwise use localVision verified result
                                    try {
                                      const base64Only = compressed.split(',')[1] || '';
                                      const res = await fetch('/api/ai-help', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({
                                          mode: 'verify_product_photo',
                                          orderedItemName: concernModal.itemName,
                                          issueType: `${concernIssueType} (${concernSubReason})`,
                                          imageDataUrl: compressed,
                                          imageBase64: base64Only,
                                          mimeType: 'image/jpeg',
                                          question: `STRICT VISUAL VERIFICATION: Customer ordered "${concernModal.itemName}" and claims "${concernIssueType}". Identify what is in the image. If it does NOT show "${concernModal.itemName}", start with "MISMATCH:". Otherwise verify if damage/issue is visible and answer in Telugu & English.`,
                                          customerName: currentUser.name,
                                          walletBalance: currentUser.wallet || 0,
                                          latestOrder: { id: concernModal.orderId, status: 'Delivered', total: concernModal.itemPrice },
                                        }),
                                      });
                                      if (!res.ok) throw new Error('api_non_200');
                                      const data = await res.json();
                                      const replyText = (data?.reply || '').trim();
                                      if (!replyText || replyText.length < 15) throw new Error('empty_vision');

                                      const orderedClean = (concernModal.itemName || '').toLowerCase();
                                      const isMismatchReply =
                                        replyText.toUpperCase().startsWith('MISMATCH') ||
                                        replyText.toLowerCase().includes('not ' + orderedClean) ||
                                        replyText.toLowerCase().includes('mismatch') ||
                                        replyText.includes('కాదు');

                                      if (isMismatchReply) {
                                        setConcernPhotoIsMismatch(true);
                                        setConcernAiVerifiedStatus('❌ Product Mismatch Detected');
                                        setConcernAiReply(replyText.replace(/^MISMATCH:\s*/i, '⚠️ '));
                                      } else {
                                        setConcernPhotoIsMismatch(false);
                                        setConcernAiVerifiedStatus(`✓ AI Verified: ${concernModal.itemName}`);
                                        setConcernAiReply(replyText);
                                      }
                                    } catch {
                                      setConcernPhotoIsMismatch(false);
                                      setConcernAiVerifiedStatus(localVision.statusBadge);
                                      setConcernAiReply(localVision.reply);
                                    } finally {
                                      setConcernAiLoading(false);
                                    }
                                  } catch {}
                                }}
                                className="hidden"
                              />
                            </label>
                          </div>

                          <div className="flex space-x-2">
                            <button
                              type="button"
                              onClick={() => setConcernStep(1)}
                              className="px-4 py-3 rounded-2xl border border-slate-200 font-extrabold text-slate-700"
                            >
                              ← Back
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (['Damaged Item', 'Expired Item'].includes(concernIssueType) && !concernPhotoPreview) {
                                  notify(`Please upload a photo for ${concernIssueType} first!`);
                                  return;
                                }
                                setConcernStep(3);
                              }}
                              className="flex-1 bg-[#15803D] text-white font-extrabold py-3 rounded-2xl shadow-md"
                            >
                              Check AI Guidance →
                            </button>
                          </div>
                        </div>
                      )}

                      {concernStep === 3 && (
                        <div className="space-y-3">
                          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-2.5 text-[10px] space-y-1">
                            <p className="font-extrabold text-slate-900">Selected Summary:</p>
                            <p className="font-bold text-slate-700">
                              {concernIssueType} • {concernSubReason}
                            </p>
                            <p className="font-extrabold text-[#15803D]">
                              Qty Affected: {concernAffectedQty} {concernModal.itemUnit} • Choice: {concernResolutionPref}
                            </p>
                          </div>

                          <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-3 space-y-1.5">
                            <div className="flex items-center justify-between text-[#0F5132] font-extrabold text-[11px]">
                              <div className="flex items-center space-x-1.5">
                                <Sparkles className="h-4 w-4 text-[#15803D]" />
                                <span>Rythu AI Issue & Photo Analysis</span>
                              </div>
                              <span className="bg-white text-[#15803D] border border-emerald-200 text-[9px] px-2 py-0.5 rounded-full">
                                {concernAiVerifiedStatus}
                              </span>
                            </div>
                            <p className="text-[11px] font-semibold text-slate-800 leading-relaxed">
                              {concernAiLoading ? 'AI is analyzing your photo and issue...' : concernAiReply}
                            </p>
                          </div>

                          {concernPhotoIsMismatch ? (
                            <div className="space-y-2 pt-1">
                              <div className="bg-rose-50 border border-rose-300 rounded-2xl p-2.5 text-[10px] font-extrabold text-rose-800">
                                🚫 Fake / Wrong Product Photo Blocked: అసలు "{concernModal.itemName}" ఫోటో అప్‌లోడ్ చేస్తేనే ಮುಂದಿನ దశకు వెళ్లగలరు.
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setConcernPhotoPreview('');
                                  setConcernPhotoIsMismatch(false);
                                  setConcernStep(2);
                                }}
                                className="w-full bg-rose-600 hover:bg-rose-700 text-white font-extrabold py-3 rounded-2xl shadow-md text-xs"
                              >
                                ← Re-upload Real Photo of {concernModal.itemName}
                              </button>
                            </div>
                          ) : concernAiStep === 'ai_response' ? (
                            <div className="space-y-2 pt-1">
                              <button
                                type="button"
                                onClick={async () => {
                                  const parentOrd = orders.find((o) => o.id === concernModal.orderId);
                                  const customerPastClaims = orderConcerns.filter((c) => c.customerId === currentUser.id).length;
                                  const concernDocId = 'con_' + Date.now();
                                  const concernPayload = {
                                    id: concernDocId,
                                    orderId: concernModal.orderId,
                                    customerId: currentUser.id,
                                    customerName: currentUser.name,
                                    customerMobile: currentUser.mobile,
                                    customerPastClaimsCount: customerPastClaims,
                                    customerPaymentMethod: parentOrd?.paymentStatus || 'UPI / Wallet',
                                    itemName: concernModal.itemName,
                                    affectedQty: Number(concernAffectedQty || 1),
                                    itemUnit: concernModal.itemUnit || 'Kg',
                                    itemPrice: Number(concernModal.itemPrice || 0),
                                    sellerId: concernModal.sellerId || null,
                                    sellerName: concernModal.sellerName || 'Rythu Basket Seller',
                                    issueType: concernIssueType,
                                    subReason: concernSubReason,
                                    preferredResolution: concernResolutionPref,
                                    aiAnalysisNote: concernAiReply,
                                    preferredCallLanguage: concernCallLang,
                                    proofPhoto: concernPhotoPreview || '',
                                    status: 'AI Solution Not Liked • Admin Second Verification',
                                    refundedAmount: 0,
                                    refundMethod: null,
                                    createdAt: Date.now(),
                                  };
                                  setOrderConcerns((prev) => [concernPayload, ...prev]);
                                  await setDoc(doc(db, 'orderConcerns', concernDocId), concernPayload).catch(() => {});
                                  notify(`Sent to Admin Issues for Second Verification (${concernResolutionPref}) & Customer Care unlocked!`);
                                  setConcernAiStep('escalate_care');
                                }}
                                className="w-full bg-amber-600 hover:bg-amber-700 text-white font-extrabold py-3 rounded-2xl shadow-md text-xs"
                              >
                                AI Solution Not Liked? Send to Admin Issues & Customer Care →
                              </button>

                              <div className="flex space-x-2">
                                <button
                                  type="button"
                                  onClick={() => setConcernStep(2)}
                                  className="px-3.5 py-2.5 rounded-2xl border border-slate-200 font-extrabold text-slate-700 text-[11px]"
                                >
                                  ← Back
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    notify(`Glad Rythu AI helped resolve your ${concernModal.itemName} concern!`);
                                    setConcernModal(null);
                                  }}
                                  className="flex-1 bg-[#15803D] hover:bg-[#0F5132] text-white font-extrabold py-2.5 rounded-2xl text-[11px]"
                                >
                                  ✓ Satisfied with AI Solution — Close
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-2.5 pt-1 border-t border-slate-100">
                              <div className="bg-amber-50 border border-amber-300 rounded-2xl p-2.5 text-[10px] font-extrabold text-amber-950">
                                ✓ Issue automatically added to Admin → Issues for Second Verification ({concernResolutionPref}).
                              </div>
                              <label className="text-[10px] font-extrabold text-slate-500 uppercase block">
                                Select Language to Connect Customer Care *
                              </label>
                              <div className="grid grid-cols-3 gap-2">
                                {[
                                  { id: 'Telugu', sub: 'తెలుగు' },
                                  { id: 'English', sub: 'English' },
                                  { id: 'Hindi', sub: 'हिंदी' },
                                ].map((lng) => (
                                  <button
                                    key={lng.id}
                                    type="button"
                                    onClick={() => setConcernCallLang(lng.id)}
                                    className={`py-2 px-2 rounded-2xl border-2 text-center transition ${concernCallLang === lng.id ? 'border-[#15803D] bg-emerald-50 text-[#15803D] shadow-sm' : 'border-slate-200 bg-white text-slate-700'}`}
                                  >
                                    <p className="font-extrabold text-xs">{lng.id}</p>
                                    <p className="text-[10px] font-bold opacity-80">{lng.sub}</p>
                                  </button>
                                ))}
                              </div>

                              <a
                                href="tel:8328261103"
                                onClick={() => {
                                  notify(`Connecting to Customer Care (${concernCallLang}) • 8328261103...`);
                                  setConcernModal(null);
                                }}
                                className="w-full bg-rose-600 hover:bg-rose-700 text-white font-extrabold py-3.5 rounded-2xl shadow-md flex items-center justify-center space-x-2 text-xs transition"
                              >
                                <Phone className="h-4 w-4 text-[#FDE047]" />
                                <span>Connect Customer Care ({concernCallLang}) • 8328261103</span>
                              </a>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </main>
          );
        })()}

        {/* ORDERS TAB (CLEAN — ONLY ORDERS, NOTIFICATIONS ARE ON BELL ICON) */}
        {activeTab === 'orders' && (() => {
          const filteredVerticalOrders = orders.filter(
            (o) => o.buyerRole === 'customer' && Boolean(o.isFoodOrder) === isFoodView
          );
          return (
            <main className="p-4 space-y-3.5 text-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900">
                  {isFoodView ? 'Food Delivery Orders' : 'Fresh Mart Orders'} ({filteredVerticalOrders.length})
                </h2>
                <span
                  className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
                    isFoodView ? 'bg-rose-50 text-[#DC2626]' : 'bg-emerald-50 text-[#15803D]'
                  }`}
                >
                  {isFoodView ? '🍽️ Food' : '🛒 Mart'}
                </span>
              </div>

              {filteredVerticalOrders.length === 0 ? (
                <div className="bg-white rounded-3xl p-8 text-center font-bold text-slate-400">
                  {isFoodView ? 'No Food Delivery orders placed yet.' : 'No Fresh Mart orders placed yet.'}
                </div>
              ) : (
                filteredVerticalOrders.map((ord) => {
                  const etaInfo = getTrafficAndDeliveryEta(ord.distanceKm || 2.4, ord.status);
                  const ordItems = ord.items || [];
                  const firstItem = ordItems[0];
                  const extraCount = Math.max(0, ordItems.length - 1);
                  const itemsSummaryText = firstItem
                    ? `${firstItem.qty} ${firstItem.unit || (ord.isFoodOrder ? 'Plate' : 'Kg')} ${firstItem.name}${extraCount > 0 ? ` + ${extraCount} more` : ''}`
                    : ord.isFoodOrder ? 'Food Delivery Order' : 'Fresh Mart Order';
                  return (
                    <div key={ord.id} className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-2.5">
                      <div className="flex items-center justify-between gap-2.5">
                        <div className="flex items-center space-x-2.5 min-w-0">
                          {firstItem?.img && (
                            <img
                              src={firstItem.img}
                              alt={firstItem.name}
                              className="h-11 w-11 rounded-2xl object-cover bg-slate-50 border border-slate-200 flex-shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center space-x-1.5">
                              <span className="font-extrabold text-slate-900">{ord.id}</span>
                              <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${ord.status === 'Delivered' ? 'bg-emerald-50 text-[#15803D]' : ord.status === 'Not Delivered' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-800'}`}>
                                {ord.status}
                              </span>
                            </div>
                            <p className="text-[11px] font-bold text-slate-600 truncate mt-0.5">
                              {itemsSummaryText} ({ordItems.length} {ordItems.length === 1 ? 'item' : 'items'})
                            </p>
                          </div>
                        </div>
                        <span className="font-extrabold text-sm text-slate-900 flex-shrink-0">₹{ord.total}</span>
                      </div>
                      {ord.status !== 'Delivered' && (
                        <p className="text-[10px] font-bold text-slate-500">
                          ETA: ~{etaInfo.etaMinutes} mins • {etaInfo.distanceKm} km ({etaInfo.trafficLabel})
                        </p>
                      )}
                      <div className="flex items-center justify-between pt-1 gap-2">
                        <button onClick={() => { setTrackingOrder(ord); setActiveTab('trackOrder'); }} className={`font-extrabold ${ord.status === 'Not Delivered' ? 'text-rose-700' : 'text-[#15803D]'}`}>
                          {ord.status === 'Delivered' ? 'View Order Summary >' : ord.status === 'Not Delivered' ? 'View Not Delivered Status >' : 'Live Track Order >'}
                        </button>
                        {(() => {
                          const anySellerAccepted =
                            (ord.pickupStops || []).some((st) => st.stopStatus === 'Accepted') ||
                            ['Order Accepted', 'Order Partially Accepted', 'Order Fully Accepted', 'Preparing', 'Partner Assigned', 'Delivery Partner Assigned', 'Order Picked Up', 'Out for Delivery', 'Delivered', 'Order Rejected', 'Cancelled by Customer'].includes(ord.status);
                          if (anySellerAccepted) return null;
                          return (
                            <button
                              type="button"
                              onClick={async () => {
                                setOrders((prev) => prev.map((o) => (o.id === ord.id ? { ...o, status: 'Cancelled by Customer' } : o)));
                                await updateDoc(doc(db, 'orders', ord.id), { status: 'Cancelled by Customer', cancelledAt: Date.now() }).catch(() => {});
                                notify(`Order #${ord.id} Cancelled.`);
                              }}
                              className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-extrabold text-[10px] px-3 py-1.5 rounded-xl"
                            >
                              ✕ Cancel Order
                            </button>
                          );
                        })()}
                        {ord.status === 'Delivered' && (
                          <div className="flex items-center space-x-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                const nextCart = { ...cart };
                                let addedCount = 0;
                                (ord.items || []).forEach((it) => {
                                  const liveProd =
                                    products.find((p) => p.id === it.id && p.inStock) ||
                                    foodMenuItems.find((f) => f.id === it.id && f.inStock);
                                  if (liveProd) {
                                    nextCart[liveProd.id] = (nextCart[liveProd.id] || 0) + Number(it.qty || 1);
                                    addedCount += 1;
                                  }
                                });
                                if (addedCount > 0) {
                                  setCart(nextCart);
                                  setCustomerVertical(ord.isFoodOrder ? 'food' : 'mart');
                                  setActiveTab('cart');
                                  notify(`Added ${addedCount} item(s) to Cart for Reorder!`);
                                } else {
                                  notify('Items from this order are currently out of stock.');
                                }
                              }}
                              className="bg-emerald-50 hover:bg-emerald-100 text-[#15803D] border border-emerald-200 font-extrabold text-[10px] px-3 py-1.5 rounded-xl flex items-center space-x-1"
                            >
                              <RefreshCw className="h-3 w-3" />
                              <span>Order Again</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </main>
          );
        })()}

{activeTab === 'wallet' && (() => {
          const myCustOrders = orders.filter((o) => doesOrderMatchCustomer(o, currentUser));
          const walletCredits = broadcastOffers.filter(
            (b) => b.targetUserId === currentUser.id && (b.category === 'wallet_credit' || (b.tag || '').startsWith('WALLET CREDITED'))
          );
          const walletRefunds = orderConcerns.filter(
            (c) => c.customerId === currentUser.id && c.status === 'Refunded' && c.refundMethod === 'wallet'
          );
          const totalRefundedToWallet = walletRefunds.reduce((s, r) => s + Number(r.refundedAmount || 0), 0);

          return (
            <main className="p-4 space-y-3 text-xs">
              <div className="flex items-center space-x-2">
                <button type="button" onClick={() => setActiveTab('home')} className="p-2 rounded-full bg-white shadow-sm">
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <h2 className="text-base font-extrabold text-slate-900">Payments & Rythu Wallet</h2>
              </div>

              <div className="bg-gradient-to-r from-[#0F5132] to-[#15803D] text-white rounded-3xl p-5 shadow-md space-y-1">
                <p className="text-emerald-100 font-bold">Total Orders Placed: {myCustOrders.length}</p>
                <h3 className="text-2xl font-extrabold">Wallet Balance: ₹{currentUser.wallet || 0}</h3>
                <p className="text-xs text-emerald-100">Refunds Credited: ₹{totalRefundedToWallet} • 100% Redeemable at Checkout</p>
              </div>

              <div className="bg-white rounded-2xl p-3 shadow-sm border border-slate-200/80 space-y-2">
                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                  <Search className="h-3.5 w-3.5 text-slate-400 mr-2" />
                  <input
                    type="text"
                    value={ledgerSearch}
                    onChange={(e) => setLedgerSearch(e.target.value)}
                    placeholder="Search Order ID, Item, Refund, Date..."
                    className="w-full bg-transparent text-[11px] font-bold focus:outline-none"
                  />
                  {ledgerSearch && (
                    <button type="button" onClick={() => setLedgerSearch('')} className="text-slate-400 font-extrabold">✕</button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'settled', label: `Credits (${walletRefunds.length + walletCredits.length})` },
                    { id: 'orders', label: `Orders (${myCustOrders.length})` },
                  ].map((tabOpt) => (
                    <button
                      key={tabOpt.id}
                      type="button"
                      onClick={() => setLedgerFilter(tabOpt.id)}
                      className={`py-1.5 rounded-xl font-extrabold text-[10px] transition ${                        ledgerFilter === tabOpt.id
                          ? 'bg-[#15803D] text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {tabOpt.label}
                    </button>
                  ))}
                </div>
              </div>

              {ledgerFilter !== 'orders' && (
                <div className="space-y-2">
                  <h3 className="font-extrabold text-slate-900">Wallet Credits & Refunds ({walletRefunds.length + walletCredits.length})</h3>
                  {walletRefunds.length === 0 && walletCredits.length === 0 ? (
                    <div className="bg-white rounded-2xl p-5 text-center text-slate-400 font-bold">
                      No wallet credit or refund transactions yet.
                    </div>
                  ) : (
                    <>
                      {walletRefunds.map((rf) => (
                        <div key={rf.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-emerald-200 flex justify-between items-center">
                          <div>
                            <p className="font-extrabold text-slate-900">Refund: {rf.itemName} (#{rf.orderId})</p>
                            <p className="text-[10px] text-slate-500">{rf.issueType}</p>
                          </div>
                          <span className="font-extrabold text-[#15803D] text-sm">+₹{rf.refundedAmount}</span>
                        </div>
                      ))}
                      {walletCredits.map((wc) => (
                        <div key={wc.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-emerald-200 flex justify-between items-center">
                          <div className="pr-2">
                            <p className="font-extrabold text-slate-900">{wc.tag}</p>
                            <p className="text-[10px] text-slate-500">{wc.message} • {wc.date}</p>
                          </div>
                          <span className="font-extrabold text-[#15803D] text-xs">Credited</span>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}

              {ledgerFilter !== 'settled' && (
                <div className="space-y-2">
                  <h3 className="font-extrabold text-slate-900">Payment & Order History ({myCustOrders.length})</h3>
                  {myCustOrders
                    .filter((ord) => {
                      const q = ledgerSearch.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        (ord.id || '').toLowerCase().includes(q) ||
                        formatOrderDateLabel(ord).toLowerCase().includes(q)
                      );
                    })
                    .map((ord) => (
                      <div key={ord.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-200/80 flex justify-between items-center">
                        <div>
                          <p className="font-extrabold text-slate-900">#{ord.id} • {ord.status}</p>
                          <p className="text-[10px] text-slate-500">{formatOrderDateLabel(ord)} • {(ord.payMode || 'UPI').toUpperCase()}</p>
                        </div>
                        <span className="font-extrabold text-slate-900 text-sm">₹{ord.total}</span>
                      </div>
                    ))}
                </div>
              )}
            </main>
          );
        })()}

        {activeTab === 'profile' && renderSharedProfileTab()}

        {/* FLOATING RIGHT-SIDE AI ASSIST BUTTON */}
        {!showAiAssistantModal && (
          <button
            type="button"
            onClick={() => setShowAiAssistantModal(true)}
            style={{ position: 'fixed', right: '12px', bottom: '78px', zIndex: 45 }}
            className="bg-gradient-to-r from-[#0F5132] to-[#15803D] text-white border-2 border-[#FDE047] px-3.5 py-2.5 rounded-full shadow-xl flex items-center space-x-1.5 text-[11px] font-extrabold active:scale-95 transition"
          >
            <Sparkles className="h-4 w-4 text-[#FDE047]" />
            <span>AI Assist</span>
          </button>
        )}

        {/* CUSTOMER AI QUERY ASSISTANT (LANGUAGE SELECTION FIRST) */}
        {showAiAssistantModal && (
          <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-3">
            <div className="bg-white rounded-3xl w-full max-w-md max-h-[82vh] flex flex-col shadow-2xl border border-emerald-200 overflow-hidden text-xs">
              <div className="bg-gradient-to-r from-[#0F5132] to-[#15803D] text-white p-4 flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className="h-9 w-9 rounded-2xl bg-white/15 flex items-center justify-center">
                    <Sparkles className="h-5 w-5 text-[#FDE047]" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm">Rythu Basket AI Assist</h3>
                    <p className="text-[10px] text-emerald-100">
                      {aiSelectedLang ? `Language: ${aiSelectedLang}` : 'Select your language to start'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-1.5">
                  {aiSelectedLang && (
                    <button
                      type="button"
                      onClick={() => setAiSelectedLang(null)}
                      className="bg-white/15 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full"
                    >
                      Language ▾
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowAiAssistantModal(false)}
                    className="h-8 w-8 rounded-full bg-white/15 text-white font-extrabold flex items-center justify-center"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {!aiSelectedLang ? (
                <div className="p-5 space-y-4 bg-[#F8FAFC] text-center">
                  <div className="space-y-1">
                    <Globe className="h-8 w-8 text-[#15803D] mx-auto" />
                    <h4 className="text-base font-extrabold text-slate-900">Select your language</h4>
                    <p className="text-[11px] font-bold text-slate-500">
                      మీ భాషను ఎంచుకోండి • अपनी भाषा चुनें
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      { id: 'Telugu', title: 'తెలుగు', sub: 'Telugu' },
                      { id: 'English', title: 'English', sub: 'English' },
                      { id: 'Hindi', title: 'हिंदी', sub: 'Hindi' },
                    ].map((langOpt) => (
                      <button
                        key={langOpt.id}
                        type="button"
                        onClick={() => handleSelectAiLanguage(langOpt.id)}
                        className="bg-white hover:bg-emerald-50 border-2 border-emerald-200 hover:border-[#15803D] rounded-2xl p-3.5 shadow-sm transition space-y-1"
                      >
                        <p className="text-sm font-extrabold text-[#0F5132]">{langOpt.title}</p>
                        <p className="text-[10px] font-bold text-slate-500">{langOpt.sub}</p>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  <div className="p-3.5 space-y-2.5 overflow-y-auto flex-1 bg-[#F8FAFC]">
                    {aiMessages.map((m) => (
                      <div
                        key={m.id}
                        className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 font-semibold leading-relaxed shadow-sm space-y-2 ${m.sender === 'user' ? 'bg-[#15803D] text-white rounded-br-sm' : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'}`}
                        >
                          <div>{m.text}</div>
                          {Array.isArray(m.productChoices) && m.productChoices.length > 0 && (
                            <div className="space-y-1.5 pt-1">
                              {m.productChoices.map((ch) => (
                                <button
                                  key={ch.id}
                                  type="button"
                                  onClick={() => {
                                    const isFoodPick = ch.postedByRole === 'restaurant';
                                    setCart((prev) => ({
                                      ...prev,
                                      [ch.id]: (Number(prev[ch.id]) || 0) + (Number(ch.qty) || 1),
                                    }));
                                    setCustomerVertical(isFoodPick ? 'food' : 'mart');
                                    setShowAiAssistantModal(false);
                                    setActiveTab('checkout');
                                  }}
                                  className="w-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl p-2 flex items-center justify-between gap-2 text-left transition active:scale-[0.98]"
                                >
                                  <div className="flex items-center space-x-2 min-w-0">
                                    {ch.img && (
                                      <img
                                        src={ch.img}
                                        alt={ch.nameEn}
                                        className="h-9 w-9 rounded-lg object-cover bg-white flex-shrink-0 border border-emerald-100"
                                      />
                                    )}
                                    <div className="min-w-0">
                                      <p className="text-[11px] font-extrabold text-slate-900 truncate">
                                        {ch.nameEn}
                                      </p>
                                      <p className="text-[9.5px] font-bold text-[#15803D] truncate">
                                        {ch.nameTe ? `${ch.nameTe} • ` : ''}{ch.packLabel}
                                        {ch.stockKg ? ` • In Stock (${ch.stockKg})` : ''}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="text-right flex-shrink-0">
                                    <span className="text-[11px] font-extrabold text-slate-900 block">
                                      ₹{ch.price * (ch.qty || 1)}
                                    </span>
                                    <span className="inline-block bg-[#15803D] text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full mt-0.5">
                                      Select →
                                    </span>
                                  </div>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    {aiIsLoading && (
                      <div className="flex justify-start">
                        <div className="bg-white border border-slate-200 rounded-2xl px-3.5 py-2 text-[11px] font-bold text-[#15803D]">
                          {aiSelectedLang === 'English'
                            ? 'Typing answer...'
                            : aiSelectedLang === 'Hindi'
                            ? 'उत्तर लिख रहा है...'
                            : 'సమాధానం సిద్ధమవుతోంది...'}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="px-3 py-2 bg-emerald-50/70 border-t border-emerald-100 flex space-x-1.5 overflow-x-auto">
                    {(aiSelectedLang === 'English'
                      ? [
                          'Where is my order?',
                          'When is delivery free?',
                          'What coupons are available?',
                          'How to get damaged item refund?',
                        ]
                      : aiSelectedLang === 'Hindi'
                      ? [
                          'मेरा ऑर्डर कहाँ है?',
                          'फ्री डिलीवरी कब मिलती है?',
                          'कौन से कूपन उपलब्ध हैं?',
                          'खराब आइटम का रिफंड कैसे मिलेगा?',
                        ]
                      : [
                          'నా ఆర్డర్ ఎక్కడ ఉంది?',
                          'Free delivery ఎప్పుడు?',
                          'కూపన్ కోడ్స్ ఏవి ఉన్నాయి?',
                          'Damaged item refund ఎలా?',
                        ]
                    ).map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => handleAskCustomerAi(chip)}
                        className="flex-shrink-0 bg-white border border-emerald-200 text-[#0F5132] font-extrabold text-[10px] px-2.5 py-1.5 rounded-full shadow-sm"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>

                  <div className="px-3.5 py-1.5 bg-amber-50 border-t border-amber-200 text-[10px] font-bold text-amber-900 flex items-center space-x-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#15803D] flex-shrink-0" />
                    <span>
                      {aiSelectedLang === 'English'
                        ? 'Privacy Safe: Never share Bank Account, UPI ID, Card, or OTP here.'
                        : aiSelectedLang === 'Hindi'
                        ? 'सुरक्षित चैट: यहाँ बैंक खाता, UPI ID, कार्ड या OTP साझा न करें।'
                        : 'భద్రత: మీ Bank Account, UPI ID, Card లేదా OTP వివరాలు ఇక్కడ షేర్ చేయకండి.'}
                    </span>
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleAskCustomerAi();
                    }}
                    className="p-3 bg-white border-t border-slate-200 flex items-center space-x-2"
                  >
                    <input
                      type="text"
                      value={aiQueryInput}
                      onChange={(e) => setAiQueryInput(e.target.value)}
                      placeholder={
                        aiSelectedLang === 'English'
                          ? 'Type your question in English...'
                          : aiSelectedLang === 'Hindi'
                          ? 'अपना प्रश्न हिंदी में लिखें...'
                          : 'మీ ప్రశ్నను తెలుగులో టైప్ చేయండి...'
                      }
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 font-bold text-xs focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={aiIsLoading || !aiQueryInput.trim()}
                      className="bg-[#15803D] disabled:opacity-50 text-white font-extrabold px-4 py-2.5 rounded-2xl text-xs shadow"
                    >
                      Send
                    </button>
                  </form>
                </>
              )}

              <div className="px-3.5 py-2 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[10px] font-bold text-slate-500">
                <span>Need human call support?</span>
                <a href="tel:8328261103" className="text-[#15803D] font-extrabold underline">
                  Call 8328261103
                </a>
              </div>
            </div>
          </div>
        )}

        <nav
          style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 40 }}
          className="w-full max-w-md mx-auto bg-white border-t border-slate-200 px-2 py-2 grid grid-cols-5 items-center shadow-lg"
        >
          <button onClick={() => setActiveTab('home')} className={`flex flex-col items-center justify-center text-[10px] font-extrabold ${activeTab === 'home' ? 'text-[#15803D]' : 'text-slate-400'}`}>
            <Home className="h-5 w-5 mb-0.5" />
            <span>Home</span>
          </button>
          <button
            onClick={() => {
              setSelectedCat('All');
              setSelectedCatSource(null);
              setActiveTab('categories');
            }}
            className={`flex flex-col items-center justify-center text-[10px] font-extrabold ${activeTab === 'categories' ? 'text-[#15803D]' : 'text-slate-400'}`}
          >
            <Grid className="h-5 w-5 mb-0.5" />
            <span>Categories</span>
          </button>
          <button onClick={() => setActiveTab('cart')} className={`relative flex flex-col items-center justify-center text-[10px] font-extrabold ${activeTab === 'cart' || activeTab === 'checkout' ? 'text-[#15803D]' : 'text-slate-400'}`}>
            <ShoppingCart className="h-5 w-5 mb-0.5" />
            <span>Cart</span>
            {totalUnits > 0 && (
              <span className="absolute -top-1 right-3 h-4 min-w-[16px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-extrabold flex items-center justify-center">
                {totalUnits}
              </span>
            )}
          </button>
          <button onClick={() => setActiveTab('orders')} className={`flex flex-col items-center justify-center text-[10px] font-extrabold ${activeTab === 'orders' || activeTab === 'trackOrder' ? 'text-[#15803D]' : 'text-slate-400'}`}>
            <ClipboardList className="h-5 w-5 mb-0.5" />
            <span>Orders</span>
          </button>
          <button onClick={() => setActiveTab('profile')} className={`flex flex-col items-center justify-center text-[10px] font-extrabold ${activeTab === 'profile' ? 'text-[#15803D]' : 'text-slate-400'}`}>
            <User className="h-5 w-5 mb-0.5" />
            <span>Profile</span>
          </button>
        </nav>
      </div>
    );
  }

  // =========================================================================
  // INDEPENDENT MULTI-VENDOR ORDER ALERTS & SEQUENTIAL PICKUP TRACKING
  // (ENFORCES ADMIN APPROVAL LOCK + PUSHES NOTIFICATION ON ACCEPTANCE)
  // =========================================================================
  const renderBroadcastOrderAlertsAndPickupTracking = () => {
    const isSellerApproved = Boolean(currentUser.approved);

    const incomingAlertCards = [];
    orders.forEach((ord) => {
      const pendingStops = getPendingStopsForSeller(ord);
      pendingStops.forEach((st) => {
        incomingAlertCards.push({ ord, st });
      });
    });

    const myAcceptedStopCards = [];
    orders.forEach((ord) => {
      // Only show active (non-delivered) orders on Home; Delivered automatically move to Orders tab
      if (ord.status === 'Delivered') return;
      const stops = ord.pickupStops || buildPickupStopsFromItems(ord.items || []);
      const acceptedStops = stops.filter((s) => s.stopStatus === 'Accepted');
      const currentActiveStop = acceptedStops.find((s) => !s.pickedUp);

      stops.forEach((st) => {
        if (st.stopStatus === 'Accepted' && st.acceptedByUserId === currentUser.id) {
          const isMyTurnForRiderPickup =
            currentActiveStop && currentActiveStop.stopId === st.stopId && !st.pickedUp;
          myAcceptedStopCards.push({ ord, st, isMyTurnForRiderPickup });
        }
      });
    });

return (
      <div className="space-y-3">
        {!isSellerApproved && (
          <div className="bg-rose-50 border border-rose-300 text-rose-800 p-3.5 rounded-2xl font-extrabold space-y-1">
            <p>⚠️ Account Pending Master Admin Approval</p>
            <p className="text-[11px] font-semibold">
              Master Admin మీ షాప్/రైతు అకౌంట్‌ను Approve చేసిన తర్వాతే మీరు ఆర్డర్స్ Accept చేయగలరు.
            </p>
          </div>
        )}

        {incomingAlertCards.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-extrabold text-amber-800">
              <div className="flex items-center space-x-1.5">
                <Bell className="h-4 w-4 text-[#EA580C] animate-bounce" />
                <span>New {currentUser.role.toUpperCase()} Order Alert ({incomingAlertCards.length})</span>
              </div>
              {isRinging ? (
                <button
                  type="button"
                  onClick={stopAlertRingtone}
                  className="bg-rose-600 text-white px-2.5 py-1 rounded-full text-[10px] flex items-center space-x-1"
                >
                  <VolumeX className="h-3 w-3" />
                  <span>Stop Ring (15s)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={play15SecondAlertTone}
                  className="bg-amber-200 text-amber-950 px-2.5 py-1 rounded-full text-[10px] flex items-center space-x-1"
                >
                  <Volume2 className="h-3 w-3" />
                  <span>Ring Alert</span>
                </button>
              )}
            </div>

            {incomingAlertCards.map(({ ord, st }) => {
              const etaInfo = getTrafficAndDeliveryEta(ord.distanceKm || 2.4, 'Order Fully Accepted');
              return (
                <div key={`${ord.id}_${st.stopId}`} className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-3.5 shadow-md space-y-2">
                  <div className="flex justify-between font-extrabold text-slate-900">
                    <span>Order #{ord.id} • {ord.buyerName}</span>
                    <span className="text-[#15803D]">₹{st.stopSubtotal || ord.total}</span>
                  </div>
                  <p className="text-[11px] font-bold text-slate-800">
                    Your Items ({currentUser.role.toUpperCase()}): {st.itemsSummary.join(', ')}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Customer Drop: {ord.buyerAddress} • ~{etaInfo.etaMinutes} mins ({etaInfo.trafficLabel})
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      disabled={!isSellerApproved}
                      onClick={async () => {
                        if (!isSellerApproved) {
                          notify('Account Pending Master Admin Approval!');
                          return;
                        }
                        stopAlertRingtone();
                        const sellerLat = currentUser.lat || mapPinCoords.lat;
                        const sellerLng = currentUser.lng || mapPinCoords.lng;
                        const allStops = (ord.pickupStops || buildPickupStopsFromItems(ord.items || [])).map((itemStop) =>
                          itemStop.stopId === st.stopId
                            ? {
                                ...itemStop,
                                stopStatus: 'Accepted',
                                acceptedByUserId: currentUser.id,
                                acceptedByUserName: currentUser.name,
                                sellerName: `${currentUser.name} • ${currentUser.address}`,
                                sellerLat,
                                sellerLng,
                              }
                            : itemStop
                        );
                        const nextOrderStatus = computeOrderAcceptanceStatus(allStops, ord.status);
                        const updateData = {
                          status: nextOrderStatus,
                          pickupStops: allStops,
                        };
                        setOrders((prev) => prev.map((o) => (o.id === ord.id ? { ...o, ...updateData } : o)));
                        await updateDoc(doc(db, 'orders', ord.id), updateData).catch(() => {});

// Send Lock-Screen Push Notification to Customer on Order Accepted
                        await notifyCustomerOrderStage(
                          ord,
                          'Order Accepted',
                          `Order #${ord.id} Accepted by ${currentUser.name}! Arriving in ~${etaInfo.etaMinutes} mins (${etaInfo.trafficLabel}).`
                        );

                        /* Silent backend notification dispatched to customer */
                      }}
                      className={`font-extrabold py-2.5 rounded-xl shadow-sm ${isSellerApproved ? 'bg-[#15803D] text-white' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
                    >
                      {isSellerApproved ? '✓ Accept Order' : '🔒 Admin Approval Req'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopAlertRingtone();
                        const nextDeclined = [...(ord.declinedBy || []), `${currentUser.id}_${st.stopId}`];
                        setOrders((prev) => prev.map((o) => (o.id === ord.id ? { ...o, declinedBy: nextDeclined } : o)));
                        updateDoc(doc(db, 'orders', ord.id), { declinedBy: nextDeclined }).catch(() => {});
                        notify(`Declined Stop in #${ord.id}`);
                      }}
                      className="bg-white border border-rose-300 text-rose-600 font-extrabold py-2.5 rounded-xl"
                    >
                      ✕ Decline
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {myAcceptedStopCards.map(({ ord, st, isMyTurnForRiderPickup }) => {
          const rLat = ord.driverLat || 14.4390;
          const rLng = ord.driverLng || 79.9810;
          const etaInfo = getTrafficAndDeliveryEta(ord.distanceKm || 2.4, ord.status);
          const sellerRouteUrl =
            ord.buyerLat && ord.buyerLng
              ? `https://www.google.com/maps/dir/?api=1&origin=${currentUser.lat || mapPinCoords.lat},${currentUser.lng || mapPinCoords.lng}&destination=${ord.buyerLat},${ord.buyerLng}`
              : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ord.buyerAddress || 'Nellore')}`;

          return (
            <div key={`${ord.id}_${st.stopId}_accepted`} className="bg-white border-2 border-[#15803D] rounded-2xl p-3.5 shadow-sm space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-extrabold text-slate-900">Order #{ord.id} • {ord.buyerName}</span>
                <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${st.pickedUp ? 'bg-emerald-100 text-[#15803D]' : 'bg-amber-100 text-amber-900'}`}>
                  {st.pickedUp ? '✓ Picked Up by Rider' : isMyTurnForRiderPickup ? '🛵 Rider En Route' : 'Queued Next'}
                </span>
              </div>
              <p className="text-[11px] font-bold text-[#15803D]">Items: {st.itemsSummary.join(', ')}</p>
              <p className="text-[10px] font-bold text-slate-600">
                Distance: {etaInfo.distanceKm} km ({etaInfo.trafficLabel}) • ETA: ~{etaInfo.etaMinutes} mins
              </p>

              <div className="space-y-1.5 pt-1">
                {!st.pickedUp && ord.status !== 'Delivered' ? (
                  <div className="space-y-2">
                    <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-2.5 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] font-bold text-slate-500">Delivery Partner</p>
                        <p className="text-xs font-extrabold text-slate-900">
                          {ord.driverName || 'Assigning Delivery Partner'}
                        </p>
                        {ord.driverMobile && (
                          <p className="text-[10px] font-bold text-[#15803D]">+91 {ord.driverMobile}</p>
                        )}
                      </div>
                      {ord.driverMobile && (
                        <a
                          href={`tel:${ord.driverMobile}`}
                          className="bg-white border border-emerald-200 text-[#15803D] px-2.5 py-1.5 rounded-xl font-extrabold text-[10px] flex items-center space-x-1"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          <span>Call</span>
                        </a>
                      )}
                    </div>
                    <LiveScooterMap
                      trackingMode="seller_pickup"
                      lat={rLat}
                      lng={rLng}
                      title={`Pickup Map ${ord.id}_${st.stopId}`}
                      height={165}
                      orderObj={{
                        ...ord,
                        sellerLat: st.sellerLat || currentUser.lat || mapPinCoords.lat,
                        sellerLng: st.sellerLng || currentUser.lng || mapPinCoords.lng,
                      }}
                      isHeadingToPickup={false}
                      badgeText={`🛵 Rider → Shop • ~${etaInfo.etaMinutes} mins`}
                    />
                  </div>
                ) : (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-[11px] font-extrabold text-slate-700">
                    ✓ Order Picked Up — Live pickup tracking stopped ({ord.status})
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

// =========================================================================
  // =========================================================================
  // 3B. HOTEL & RESTAURANT PARTNER PORTAL
  // =========================================================================
  if (currentUser.role === 'restaurant') {
    const myRestOrders = orders.filter((o) => {
      if (doesOrderMatchCustomer(o, currentUser)) return false;
      if (doesOrderMatchSeller(o, currentUser)) return true;
      if (o.isFoodOrder) return true;
      const stops = o.pickupStops || [];
      return (
        (o.items || []).some((it) => it.postedByRole === 'restaurant') ||
        stops.some((st) => st.sellerRole === 'restaurant')
      );
    });
    const preparingOrdersCount = myRestOrders.filter((o) => o.status === 'Preparing' || o.status === 'Order Accepted').length;
    const deliveredRestOrders = myRestOrders.filter((o) => o.status === 'Delivered');
    const deliveredOrdersCount = deliveredRestOrders.length;

    const todayKey = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const salesByDayMap = new Map();
    myRestOrders
      .filter((o) => o.status !== 'Order Rejected')
      .forEach((o) => {
        const dObj = new Date(o.deliveredAt || o.createdAt || Date.now());
        const dayKey = dObj.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
        const prevSum = salesByDayMap.get(dayKey) || { dateLabel: dayKey, totalSale: 0, orderCount: 0 };
        prevSum.totalSale += Number(o.total || 0);
        prevSum.orderCount += 1;
        salesByDayMap.set(dayKey, prevSum);
      });
    const todaySaleTotal = salesByDayMap.get(todayKey)?.totalSale || 0;
    const grossDeliveredSales = deliveredRestOrders.reduce((s, o) => s + Number(o.total || 0), 0);
    const myRestPayouts = (payoutRecords || []).filter((pr) => doesPayoutMatchUser(pr, currentUser));
    const totalPaymentReceived = myRestPayouts.reduce((s, p) => s + Number(p.netPaidAmount || 0), 0);
    const balanceReceivable = Math.max(0, grossDeliveredSales - totalPaymentReceived);

    const myRestDishes = foodMenuItems.filter(
      (d) => !d.restaurantId || d.restaurantId === currentUser.id || d.restaurantId === 'u_rest_1' || d.restaurantId === 'u_rest_2'
    );

    const restCartUnits = Object.values(cart || {}).reduce((a, b) => a + Number(b || 0), 0);
    const restCartSubtotal = Object.entries(cart || {}).reduce((sum, [id, qty]) => {
      const p = products.find((x) => x.id === id);
      return sum + (p ? Number(p.retailPrice || 0) * Number(qty || 0) : 0);
    }, 0);
    const restDeliveryFee = restCartSubtotal === 0 ? 0 : restCartSubtotal >= 149 ? 0 : 20;
    const restHandlingFee = restCartSubtotal === 0 ? 0 : 5;
    const restPayableTotal = restCartSubtotal + restDeliveryFee + restHandlingFee;

    const handlePlaceRestaurantGroceryOrder = () => {
      const itemsArr = Object.entries(cart || {})
        .map(([id, qty]) => {
          const p = products.find((x) => x.id === id);
          return p
            ? {
                id: p.id,
                name: p.nameEn,
                quality: p.quality || 'Grade A',
                unit: p.unit || 'Kg',
                qty: Number(qty) || 1,
                price: Number(p.retailPrice || 0),
                img: p.img,
                sellerId: p.farmerId || null,
                sellerName: p.farmerName || 'Rythu Basket Hub, Nellore',
                sellerLat: Number(p.sellerLat) || 14.4450,
                sellerLng: Number(p.sellerLng) || 79.9850,
                postedByRole: p.postedByRole || 'farmer',
              }
            : null;
        })
        .filter(Boolean);
      if (itemsArr.length === 0) {
        notify('Cart is empty. Add groceries first.');
        return;
      }
      const pickupStops = buildPickupStopsFromItems(itemsArr);
      const buyerLat = Number(currentUser.lat) || mapPinCoords.lat;
      const buyerLng = Number(currentUser.lng) || mapPinCoords.lng;
      const distKm = calculateAccurateDistanceKm(buyerLat, buyerLng, itemsArr[0].sellerLat, itemsArr[0].sellerLng);
      const riderBaseFee = calculateRiderDistanceFee(distKm);
      const newOrd = {
        id: 'RB' + Math.floor(123450 + Math.random() * 800000),
        isFoodOrder: false,
        buyerId: currentUser.id,
        buyerRole: 'restaurant',
        buyerName: currentUser.name,
        buyerMobile: currentUser.mobile,
        buyerEmail: currentUser.email,
        buyerFcmToken: currentUser.fcmToken || '',
        buyerAddress: currentUser.address || 'Nellore, Andhra Pradesh',
        buyerLat,
        buyerLng,
        distanceKm: distKm,
        deliverySlot,
        items: itemsArr,
        pickupStops,
        handlingFee: restHandlingFee,
        deliveryFee: restDeliveryFee,
        riderBaseFee,
        riderMultiStopBonus: Math.max(0, pickupStops.length - 1) * 15,
        totalRiderPayout: riderBaseFee + Math.max(0, pickupStops.length - 1) * 15,
        payMode,
        paymentMethod: payMode,
        paymentStatus: payMode === 'cod' ? 'COD_PENDING' : 'PAID',
        total: restPayableTotal,
        status: 'Order Placed',
        declinedBy: [],
        driverName: null,
        driverMobile: null,
        createdAt: Date.now(),
        date: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setOrders((prev) => [newOrd, ...prev]);
      setDoc(doc(db, 'orders', newOrd.id), newOrd).catch(() => {});
      setCart({});
      setRestTrackingGroceryOrder(newOrd);
      setRestGrocerySubTab('orders');
      setRestTab('buyGroceries');
      notify(`Grocery Order #${newOrd.id} placed! Sent to Farmers/Shops.`);
    };

    const updateRestaurantKitchenStage = async (ord, nextStage, customerMsg) => {
      const extraFields = {};
      if (nextStage === 'Order Accepted') {
        extraFields.pickupStops = (ord.pickupStops || []).map((st) => ({
          ...st,
          stopStatus: 'Accepted',
          acceptedByUserId: currentUser.id,
          acceptedByUserName: currentUser.name,
        }));
      }
      const patch = { status: nextStage, ...extraFields };
      setOrders((prev) => prev.map((o) => (o.id === ord.id ? { ...o, ...patch } : o)));
      setTrackingOrder((prev) => (prev && prev.id === ord.id ? { ...prev, ...patch } : prev));
      await updateDoc(doc(db, 'orders', ord.id), patch).catch(() => {});
      notify(`Order #${ord.id} → ${nextStage}`);
      await notifyCustomerOrderStage({ ...ord, ...patch }, nextStage, customerMsg);
    };

    const handleAddRestaurantDish = (e) => {
      e.preventDefault();
      if (!dishNameEn.trim() || !dishPrice) return;
      const amt = Number(dishPrice);
      const newDish = {
        id: 'fd_' + Date.now(),
        postedByRole: 'restaurant',
        restaurantId: currentUser.id,
        restaurantName: `${currentUser.name} • ${currentUser.address || 'Nellore'}`,
        sellerLat: Number(currentUser.lat) || mapPinCoords.lat,
        sellerLng: Number(currentUser.lng) || mapPinCoords.lng,
        distanceKm: 3.5,
        nameEn: dishNameEn.trim(),
        nameTe: dishNameTe.trim() || dishNameEn.trim(),
        cuisineCat: dishCuisineCat,
        isRecommended: dishRecommended,
        foodType: dishFoodType,
        portion: dishPortion,
        availSlot: dishAvailSlot,
        prepMins: Number(dishPrepMins) || 20,
        unit: dishPortion,
        packLabel: `${dishPortion} Plate`,
        mrp: amt + 20,
        price: amt,
        retailPrice: amt,
        inStock: true,
        desc: `${dishFoodType} • ${dishPortion} • ~${dishPrepMins || 20} mins • ${dishAvailSlot}`,
        img: dishPhotoPreview || 'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=500&q=80',
      };
      setFoodMenuItems((prev) => [newDish, ...prev]);
      setDishNameEn('');
      setDishNameTe('');
      setDishPrice('');
      setDishPrepMins('20');
      setDishPhotoPreview('');
      notify(`Added ${newDish.nameEn} (${dishPortion}, ₹${amt})!`);
    };

    const handleAddRestaurantOffer = (e) => {
      e.preventDefault();
      if (!newOfferCode.trim() || !newOfferTitle.trim()) return;
      const created = {
        id: 'ro_' + Date.now(),
        code: newOfferCode.trim().toUpperCase(),
        title: newOfferTitle.trim(),
        discount: Number(newOfferDiscount) || 20,
        minOrder: Number(newOfferMinOrder) || 99,
        active: true,
      };
      setRestOffersList((prev) => [created, ...prev]);
      setNewOfferCode('');
      setNewOfferTitle('');
      notify(`Offer ${created.code} added!`);
    };

    const myPlacedGroceryOrders = orders.filter((o) => o.buyerId === currentUser.id);

    return (
      <div style={fontStyle} className="min-h-screen bg-[#F5F7F5] max-w-md mx-auto relative pb-24 text-slate-800 shadow-2xl">
        <WelcomeSmileModal />

        {/* SHOP-STYLE TOP HEADER */}
        <header className="bg-white px-4 py-3.5 flex items-center justify-between border-b border-slate-100 sticky top-0 z-30">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-emerald-50 text-[#15803D] flex items-center justify-center flex-shrink-0">
              <Store className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold text-slate-400 block">Welcome,</span>
              <h1 className="text-sm font-extrabold text-slate-900 truncate">{currentUser.name}</h1>
            </div>
          </div>
          <button type="button" onClick={() => setRestTab('payments')} className="bg-[#EAB308] text-slate-900 text-xs font-extrabold px-3 py-1 rounded-full flex-shrink-0">
            ₹{balanceReceivable}
          </button>
        </header>

        {isRinging && (
          <div className="mx-4 mt-3 bg-rose-600 text-white rounded-2xl p-3 shadow-lg flex items-center justify-between animate-pulse">
            <span className="text-xs font-extrabold">🔔 New Food Order Tone Alert!</span>
            <button type="button" onClick={stopAlertRingtone} className="bg-white text-rose-700 font-extrabold px-3 py-1 rounded-xl text-[10px]">Stop Tone</button>
          </div>
        )}

        {/* SHOP-STYLE RESTAURANT HOME PAGE */}
        {restTab === 'home' && (() => {
          const incomingPendingFoodOrders = myRestOrders.filter((o) => o.status === 'Order Placed');
          return (
          <main className="p-4 space-y-4 text-xs">
            {incomingPendingFoodOrders.length > 0 && (
              <div className="bg-emerald-50 border-2 border-[#15803D] rounded-3xl p-3.5 shadow-md space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="bg-[#15803D] text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full">
                    NEW ORDER ALERT ({incomingPendingFoodOrders.length})
                  </span>
                  <span className="text-[10px] font-extrabold text-[#0F5132]">Action Required</span>
                </div>
                {incomingPendingFoodOrders.map((incOrd) => (
                  <div key={incOrd.id} className="bg-white rounded-2xl p-3 border border-emerald-200 space-y-2 shadow-sm">
                    <div className="flex justify-between items-center font-extrabold">
                      <span className="text-slate-900">#{incOrd.id} • {incOrd.buyerName}</span>
                      <span className="text-[#15803D] text-sm">₹{incOrd.total}</span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      {(incOrd.items || []).map((i) => `${i.qty} × ${i.name}`).join(', ')}
                    </p>
                    <div className="grid grid-cols-2 gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          stopAlertRingtone();
                          updateRestaurantKitchenStage(incOrd, 'Order Accepted', `Order #${incOrd.id} accepted by ${currentUser.name}!`);
                        }}
                        className="bg-[#15803D] text-white font-extrabold py-2.5 rounded-xl text-xs shadow-sm"
                      >
                        ✓ Accept Order
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          stopAlertRingtone();
                          updateRestaurantKitchenStage(incOrd, 'Order Rejected', `Order #${incOrd.id} was rejected by ${currentUser.name}.`);
                        }}
                        className="bg-rose-600 text-white font-extrabold py-2.5 rounded-xl text-xs shadow-sm"
                      >
                        ✕ Reject Order
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {renderRoleGifBanner()}

            <div className="bg-gradient-to-r from-[#0F5132] to-[#16A34A] text-white rounded-3xl p-4 shadow-md flex items-center justify-between">
              <div>
                <p className="text-emerald-100 font-bold">Today's Earnings</p>
                <h2 className="text-2xl font-extrabold mt-0.5">
                  ₹{todaySaleTotal} <span className="text-xs text-[#FDE047]">Live</span>
                </h2>
                <p className="text-[10px] text-emerald-100 mt-0.5">
                  Delivered: {deliveredOrdersCount} • Preparing: {preparingOrdersCount} (View in Orders)
                </p>
              </div>
              <TrendingUp className="h-10 w-10 text-[#FDE047] opacity-90" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => { setSelectedCat('All'); setRestTab('buyGroceries'); }} className="bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow-md">
                Buy Groceries →
              </button>
              <button type="button" onClick={() => setRestTab('addDish')} className="bg-slate-900 text-white font-extrabold py-3.5 rounded-2xl shadow-md">
                + Add Dish
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              {[
                { id: 'payments', label: 'Payments', icon: Wallet, bg: 'bg-emerald-50 text-[#15803D]' },
                { id: 'orders', label: `Orders (${myRestOrders.length})`, icon: ClipboardList, bg: 'bg-amber-50 text-amber-700' },
                { id: 'menu', label: 'Manage Menu', icon: Store, bg: 'bg-sky-50 text-sky-700' },
                { id: 'buyGroceries', label: 'Buy Groceries', icon: ShoppingCart, bg: 'bg-orange-50 text-orange-700' },
                { id: 'offers', label: 'Offers', icon: Tag, bg: 'bg-indigo-50 text-indigo-700' },
                { id: 'profile', label: 'Account', icon: User, bg: 'bg-rose-50 text-rose-700' },
              ].map((tile) => {
                const Icon = tile.icon;
                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => setRestTab(tile.id)}
                    className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 flex flex-col items-center space-y-1.5"
                  >
                    <div className={`h-11 w-11 rounded-2xl ${tile.bg} flex items-center justify-center`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-[11px] font-extrabold text-slate-800">{tile.label}</span>
                  </button>
                );
              })}
            </div>
          </main>
          );
        })()}

        {/* PAYMENTS TAB: MATCHES FARMERS & SHOPS PAYMENT LEDGER */}
        {restTab === 'payments' && (() => {
          const myRestStatements = broadcastOffers.filter(
            (bo) => bo.targetUserId === currentUser.id && bo.category === 'seller_statement'
          );
          const settledRestOrderIds = new Set(myRestPayouts.flatMap((py) => py.orderIds || []));
          const pendingRestOrdersList = deliveredRestOrders.filter((o) => !settledRestOrderIds.has(o.id));
          const activeRestLedgerTab = ledgerFilter === 'settled' ? 'settled' : ledgerFilter === 'orders' ? 'orders' : 'pending';

          return (
            <main className="p-4 space-y-3.5 text-xs">
              <div className="flex items-center space-x-2.5">
                <button type="button" onClick={() => setRestTab('home')} className="p-2 rounded-full bg-white shadow-sm border border-slate-100">
                  <ArrowLeft className="h-4 w-4 text-slate-800" />
                </button>
                <h2 className="text-base font-extrabold text-slate-900">Payments & Earnings</h2>
              </div>

              <div className="bg-gradient-to-r from-[#0F5132] to-[#16A34A] text-white rounded-3xl p-4 shadow-md space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] text-emerald-100 font-bold">Net Payable Balance</p>
                    <h3 className="text-2xl font-extrabold mt-0.5">₹{balanceReceivable}</h3>
                  </div>
                  <span className="bg-white/15 text-[#FDE047] text-[10px] font-extrabold px-3 py-1 rounded-full">
                    Today: ₹{todaySaleTotal}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 text-center">
                  <div className="bg-white/15 rounded-2xl p-2.5">
                    <span className="text-[9px] text-emerald-100 block">Gross Earned</span>
                    <strong className="text-xs font-extrabold">₹{grossDeliveredSales}</strong>
                  </div>
                  <div className="bg-white/15 rounded-2xl p-2.5">
                    <span className="text-[9px] text-emerald-100 block">Paid Out</span>
                    <strong className="text-xs font-extrabold">₹{totalPaymentReceived}</strong>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-3 shadow-sm border border-slate-100 space-y-2.5">
                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2">
                  <Search className="h-3.5 w-3.5 text-slate-400 mr-2" />
                  <input
                    type="text"
                    value={ledgerSearch}
                    onChange={(e) => setLedgerSearch(e.target.value)}
                    placeholder="Search Order ID, Payout ID, Customer..."
                    className="w-full bg-transparent text-[11px] font-bold focus:outline-none"
                  />
                  {ledgerSearch && (
                    <button type="button" onClick={() => setLedgerSearch('')} className="text-slate-400 font-extrabold">✕</button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'pending', label: `Pending Payments (₹${balanceReceivable})` },
                    { id: 'settled', label: `Settled (${myRestPayouts.length})` },
                    { id: 'orders', label: `Orders (${deliveredOrdersCount})` },
                  ].map((tabOpt) => (
                    <button
                      key={tabOpt.id}
                      type="button"
                      onClick={() => setLedgerFilter(tabOpt.id)}
                      className={`py-2 px-1 rounded-xl font-extrabold text-[10px] transition ${
                        activeRestLedgerTab === tabOpt.id
                          ? 'bg-[#15803D] text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {tabOpt.label}
                    </button>
                  ))}
                </div>
              </div>

              {activeRestLedgerTab === 'pending' && (
                <div className="space-y-2">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold text-[#0F5132]">Pending Settlement from Admin</p>
                      <p className="text-base font-extrabold text-[#15803D]">₹{balanceReceivable}</p>
                    </div>
                    <span className="text-[10px] font-extrabold bg-white text-[#15803D] px-2.5 py-1 rounded-full border border-emerald-200">
                      {balanceReceivable > 0 ? 'Awaiting Admin Payout' : 'All Settled ✓'}
                    </span>
                  </div>

                  {balanceReceivable > 0 && pendingRestOrdersList.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="font-extrabold text-slate-900 px-1">Unsettled Delivered Orders ({pendingRestOrdersList.length})</h3>
                      {pendingRestOrdersList
                        .filter((ord) => {
                          const q = ledgerSearch.trim().toLowerCase();
                          if (!q) return true;
                          return (
                            (ord.id || '').toLowerCase().includes(q) ||
                            (ord.buyerName || '').toLowerCase().includes(q) ||
                            formatOrderDateLabel(ord).toLowerCase().includes(q)
                          );
                        })
                        .map((ord) => (
                          <div key={ord.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex justify-between items-center">
                            <div>
                              <p className="font-extrabold text-slate-900">#{ord.id} • {ord.buyerName}</p>
                              <p className="text-[10px] text-slate-500">{formatOrderDateLabel(ord)}</p>
                            </div>
                            <span className="font-extrabold text-amber-700 text-sm">₹{ord.total}</span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}

              {activeRestLedgerTab === 'settled' && (
                <div className="space-y-2">
                  <h3 className="font-extrabold text-slate-900 px-1">Admin Settled Payments ({myRestPayouts.length})</h3>
                  {myRestPayouts.length === 0 ? (
                    <div className="bg-white rounded-3xl p-5 text-center text-slate-400 font-bold border border-slate-100">
                      No payouts settled by Admin yet.
                    </div>
                  ) : (
                    myRestPayouts
                      .filter((py) => {
                        const q = ledgerSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          (py.id || '').toLowerCase().includes(q) ||
                          (py.paidDateStr || '').toLowerCase().includes(q) ||
                          (py.bankOrUpiMasked || '').toLowerCase().includes(q)
                        );
                      })
                      .map((py, idx) => {
                        const matchingStmt = myRestStatements.find((st) => st.statementData?.payoutId === py.id);
                        return (
                          <div key={py.id || idx} className="bg-white rounded-2xl p-3.5 shadow-sm border border-emerald-200 space-y-2">
                            <div className="flex justify-between items-center">
                              <div>
                                <p className="font-extrabold text-slate-900">{py.id}</p>
                                <p className="text-[10px] text-slate-500 font-semibold">{py.paidDateStr} • {py.bankOrUpiMasked}</p>
                              </div>
                              <span className="font-extrabold text-[#15803D] text-sm">+₹{py.netPaidAmount}</span>
                            </div>
                            {matchingStmt?.statementData && (
                              <button
                                type="button"
                                onClick={() => setSharedSellerStatementData(matchingStmt.statementData)}
                                className="w-full bg-[#0F5132] text-[#FDE047] font-extrabold py-1.5 rounded-xl text-[10px]"
                              >
                                📄 View / Save Statement PDF
                              </button>
                            )}
                          </div>
                        );
                      })
                  )}
                </div>
              )}

              {activeRestLedgerTab === 'orders' && (
                <div className="space-y-2">
                  <h3 className="font-extrabold text-slate-900 px-1">Order Earnings ({deliveredOrdersCount})</h3>
                  {deliveredRestOrders.length === 0 ? (
                    <div className="bg-white rounded-3xl p-5 text-center text-slate-400 font-bold border border-slate-100">
                      No completed orders yet.
                    </div>
                  ) : (
                    deliveredRestOrders
                      .filter((ord) => {
                        const q = ledgerSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          (ord.id || '').toLowerCase().includes(q) ||
                          (ord.buyerName || '').toLowerCase().includes(q) ||
                          formatOrderDateLabel(ord).toLowerCase().includes(q)
                        );
                      })
                      .map((ord) => (
                        <div key={ord.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex justify-between items-center">
                          <div>
                            <p className="font-extrabold text-slate-900">#{ord.id} • {ord.buyerName}</p>
                            <p className="text-[10px] text-slate-500">{formatOrderDateLabel(ord)}</p>
                          </div>
                          <div className="text-right space-y-1">
                            <span className="font-extrabold text-[#15803D] text-sm block">+₹{ord.total}</span>
                            <button
                              type="button"
                              onClick={() => openOrderInvoiceReceipt(ord)}
                              className="text-[9px] font-extrabold text-[#0F5132] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded"
                            >
                              📄 Receipt
                            </button>
                          </div>
                        </div>
                      ))
                  )}
                </div>
              )}
            </main>
          );
        })()}

        {/* BUY GROCERIES: BROWSE GROCERIES + SEPARATE GROCERY ORDERS WITH LIVE TRACKING */}
        {restTab === 'buyGroceries' && (() => {
          const q = search.trim().toLowerCase();
          const filteredGroceries = products.filter((p) => {
            const catOk = selectedCat === 'All' || p.cat === selectedCat;
            const searchOk = !q || p.nameEn.toLowerCase().includes(q) || (p.nameTe && p.nameTe.includes(search.trim())) || p.cat.toLowerCase().includes(q);
            return catOk && searchOk;
          });
          const activeTrackedGrocery = restTrackingGroceryOrder || myPlacedGroceryOrders.find((o) => o.status !== 'Delivered') || myPlacedGroceryOrders[0];
          const isGroceryPickedUp = activeTrackedGrocery && ['Order Picked Up', 'Out for Delivery'].includes(activeTrackedGrocery.status);

          return (
            <main className="p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <button type="button" onClick={() => setRestTab('home')} className="p-2 rounded-full bg-white shadow-sm">
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <div>
                    <h2 className="text-sm font-extrabold text-slate-900">Groceries</h2>
                    <p className="text-[10px] text-slate-500">Purchase & Track Restaurant Supplies</p>
                  </div>
                </div>
                <button type="button" onClick={() => setRestTab('restCart')} className="bg-[#15803D] text-white font-extrabold px-3 py-1.5 rounded-full text-[11px] flex items-center space-x-1 shadow">
                  <ShoppingCart className="h-3.5 w-3.5" />
                  <span>Cart ({restCartUnits})</span>
                </button>
              </div>

              {/* SEPARATE TABS: BROWSE GROCERIES vs GROCERY ORDERS */}
              <div className="grid grid-cols-2 gap-2 bg-white p-1.5 rounded-2xl shadow-sm border border-emerald-200">
                <button
                  type="button"
                  onClick={() => setRestGrocerySubTab('shop')}
                  className={`py-2 px-3 rounded-xl font-extrabold text-xs transition ${restGrocerySubTab === 'shop' ? 'bg-[#15803D] text-white shadow' : 'text-slate-600'}`}
                >
                  Buy Groceries
                </button>
                <button
                  type="button"
                  onClick={() => setRestGrocerySubTab('orders')}
                  className={`py-2 px-3 rounded-xl font-extrabold text-xs transition ${restGrocerySubTab === 'orders' ? 'bg-[#15803D] text-white shadow' : 'text-slate-600'}`}
                >
                  Grocery Orders ({myPlacedGroceryOrders.length})
                </button>
              </div>

              {restGrocerySubTab === 'shop' ? (
                <>
                  <div className="bg-white border border-slate-200 rounded-2xl px-3 py-2.5 flex items-center shadow-sm">
                    <Search className="h-4 w-4 text-[#15803D] mr-2 flex-shrink-0" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search vegetables, rice, oil, dairy, masala..."
                      className="w-full bg-transparent font-bold text-xs focus:outline-none"
                    />
                    {search && <button type="button" onClick={() => setSearch('')} className="text-slate-400 font-extrabold">✕</button>}
                  </div>

                  <div className="flex space-x-2 overflow-x-auto pb-1">
                    <button
                      type="button"
                      onClick={() => setSelectedCat('All')}
                      className={`flex-shrink-0 px-3 py-1.5 rounded-full font-extrabold text-[11px] border ${selectedCat === 'All' ? 'bg-[#15803D] text-white border-[#15803D]' : 'bg-white text-slate-700 border-slate-200'}`}
                    >
                      All Categories
                    </button>
                    {categoriesList.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCat(cat.labelEn)}
                        className={`flex-shrink-0 px-3 py-1.5 rounded-full font-extrabold text-[11px] border flex items-center space-x-1.5 ${selectedCat === cat.labelEn ? 'bg-[#15803D] text-white border-[#15803D]' : 'bg-white text-slate-700 border-slate-200'}`}
                      >
                        <img src={cat.img} alt={cat.labelEn} className="h-4 w-4 rounded-full object-cover" />
                        <span>{cat.labelEn}</span>
                      </button>
                    ))}
                  </div>

                  {(selectedCat === 'All' ? categoriesList : categoriesList.filter((c) => c.labelEn === selectedCat)).map((catObj) => {
                    const catItems = filteredGroceries.filter((p) => p.cat === catObj.labelEn);
                    if (catItems.length === 0) return null;
                    return (
                      <section key={catObj.id} className="space-y-2">
                        <div className="flex items-center justify-between border-b border-emerald-100 pb-1">
                          <div>
                            <h3 className="text-xs font-extrabold text-slate-900">{catObj.labelEn}</h3>
                            <p className="text-[10px] font-bold text-[#15803D]">{catObj.labelTe}</p>
                          </div>
                          <span className="text-[10px] font-bold text-slate-500">{catItems.length} items</span>
                        </div>
                        {catItems.map((p) => {
                          const qItem = cart[p.id] || 0;
                          const roleBadge = (p.postedByRole || 'farmer').toUpperCase();
                          return (
                            <div key={p.id} className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 flex items-center justify-between">
                              <div className="flex items-center space-x-3 flex-1 min-w-0">
                                <img src={p.img} alt={p.nameEn} className="h-14 w-14 rounded-2xl object-cover bg-slate-50 flex-shrink-0" />
                                <div className="min-w-0">
                                  <span className="inline-block bg-emerald-50 text-[#15803D] text-[8px] font-extrabold px-2 py-0.5 rounded-full">
                                    From {roleBadge}
                                  </span>
                                  <h4 className="text-xs font-extrabold text-slate-900 truncate mt-0.5">{p.nameEn}</h4>
                                  <p className="text-[10px] font-bold text-[#15803D] truncate">{p.nameTe} • {p.packLabel}</p>
                                  <p className="text-[9px] text-slate-400 truncate">{p.farmerName}</p>
                                  <div className="mt-0.5">
                                    <span className="text-xs font-extrabold text-slate-900">₹{p.retailPrice}</span>
                                    <span className="text-[9px] text-slate-400 line-through ml-1">₹{p.mrp}</span>
                                  </div>
                                </div>
                              </div>
                              {!p.inStock ? (
                                <span className="text-[10px] font-extrabold text-rose-500 bg-rose-50 px-2.5 py-1.5 rounded-xl">Sold Out</span>
                              ) : qItem === 0 ? (
                                <button
                                  type="button"
                                  onClick={() => setCart({ ...cart, [p.id]: 1 })}
                                  className="bg-[#15803D] text-white font-extrabold px-3.5 py-2 rounded-xl shadow-sm"
                                >
                                  Add +
                                </button>
                              ) : (
                                <div className="flex items-center bg-[#15803D] text-white rounded-xl px-2.5 py-1.5 space-x-2 font-extrabold">
                                  <button type="button" onClick={() => setCart((c) => { const n = { ...c }; if (n[p.id] <= 1) delete n[p.id]; else n[p.id]--; return n; })}>-</button>
                                  <span>{qItem}</span>
                                  <button type="button" onClick={() => setCart({ ...cart, [p.id]: qItem + 1 })}>+</button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </section>
                    );
                  })}

                  {restCartUnits > 0 && (
                    <button type="button" onClick={() => setRestTab('restCart')} className="w-full bg-[#0F5132] text-white font-extrabold py-3.5 px-4 rounded-2xl shadow-lg flex items-center justify-between">
                      <span>{restCartUnits} Grocery Item(s) • ₹{restCartSubtotal}</span>
                      <span className="text-[#FDE047]">View Cart & Order →</span>
                    </button>
                  )}
                </>
              ) : (
                /* SEPARATE GROCERY ORDERS TAB WITH LIVE PICKUP TRACKING */
                <div className="space-y-3">
                  {myPlacedGroceryOrders.length === 0 ? (
                    <div className="bg-white rounded-3xl p-8 text-center font-bold text-slate-400 space-y-3">
                      <p>No grocery orders placed yet.</p>
                      <button type="button" onClick={() => setRestGrocerySubTab('shop')} className="bg-[#15803D] text-white font-extrabold px-4 py-2 rounded-xl">Buy Groceries Now</button>
                    </div>
                  ) : (
                    <>
                      {/* LIVE TRACKING CARD WHEN GROCERY ORDER IS PICKED UP / OUT FOR DELIVERY */}
                      {activeTrackedGrocery && activeTrackedGrocery.status !== 'Delivered' && (() => {
                        const etaGroc = getTrafficAndDeliveryEta(activeTrackedGrocery.distanceKm || 2.4, activeTrackedGrocery.status);
                        const dropGrocUrl = buildRoleAwareGoogleMapsUrl(activeTrackedGrocery, 'customer', activeTrackedGrocery.driverLat, activeTrackedGrocery.driverLng, 'delivery');
                        return (
                          <div className="bg-white rounded-3xl p-3.5 border-2 border-[#15803D] shadow-md space-y-2.5">
                            <div className="flex items-center justify-between">
                              <div>
                                <span className="bg-emerald-100 text-[#15803D] text-[9px] font-extrabold px-2.5 py-0.5 rounded-full">LIVE GROCERY TRACKING</span>
                                <h3 className="text-sm font-extrabold text-slate-900 mt-1">#{activeTrackedGrocery.id} • {activeTrackedGrocery.status}</h3>
                              </div>
                              <span className="bg-[#FDE047] text-slate-900 font-extrabold px-2.5 py-1 rounded-full text-[10px]">~{etaGroc.etaMinutes} mins</span>
                            </div>

                            {isGroceryPickedUp ? (
                              <LiveScooterMap
                                lat={activeTrackedGrocery.driverLat || mapPinCoords.lat}
                                lng={activeTrackedGrocery.driverLng || mapPinCoords.lng}
                                title="Grocery Delivery Live Map"
                                height={195}
                                orderObj={activeTrackedGrocery}
                                isHeadingToPickup={false}
                                showRouteAction={true}
                                routeUrl={dropGrocUrl}
                                badgeText={`🛵 Picked Up • Arriving in ~${etaGroc.etaMinutes} mins`}
                              />
                            ) : (
                              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-center space-y-1">
                                <p className="font-extrabold text-amber-900">Status: {activeTrackedGrocery.status}</p>
                                <p className="text-[10px] text-slate-600">Live GPS map starts automatically as soon as the Delivery Partner picks up your groceries!</p>
                              </div>
                            )}

                            {activeTrackedGrocery.driverName && (
                              <div className="flex items-center justify-between bg-slate-50 rounded-2xl p-2.5 border border-slate-200/70">
                                <div>
                                  <p className="text-[9px] font-bold text-slate-400">Delivery Partner</p>
                                  <p className="font-extrabold text-slate-900">{activeTrackedGrocery.driverName}</p>
                                </div>
                                <a href={`tel:${activeTrackedGrocery.driverMobile || '8328261103'}`} className="bg-[#15803D] text-white font-extrabold px-3 py-1.5 rounded-xl text-[10px] flex items-center space-x-1">
                                  <Phone className="h-3 w-3" />
                                  <span>Call Rider</span>
                                </a>
                              </div>
                            )}
                          </div>
                        );
                      })()}

                      {/* ALL GROCERY PURCHASE ORDERS LIST */}
                      {myPlacedGroceryOrders.map((go) => {
                        const isPicked = ['Order Picked Up', 'Out for Delivery'].includes(go.status);
                        return (
                          <div key={go.id} className="bg-white rounded-2xl p-3.5 border border-slate-100 space-y-2 shadow-sm">
                            <div className="flex items-center justify-between">
                              <span className="font-extrabold text-slate-900">#{go.id}</span>
                              <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${go.status === 'Delivered' ? 'bg-emerald-100 text-[#15803D]' : isPicked ? 'bg-sky-100 text-sky-700' : 'bg-amber-100 text-amber-800'}`}>
                                {go.status}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600">{(go.items || []).map((i) => `${i.qty} × ${i.name}`).join(', ')}</p>
                            <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                              <span className="font-extrabold text-[#15803D]">Total: ₹{go.total}</span>
                              {go.status !== 'Delivered' && (
                                <button
                                  type="button"
                                  onClick={() => setRestTrackingGroceryOrder(go)}
                                  className="bg-[#15803D] text-white font-extrabold px-3 py-1 rounded-xl text-[10px]"
                                >
                                  {isPicked ? '🛵 Live Track' : 'Track Status'}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </>
                  )}
                </div>
              )}
            </main>
          );
        })()}

        {/* RESTAURANT GROCERY CART (ONLY CURRENT CART ITEMS) */}
        {restTab === 'restCart' && (
          <main className="p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <button type="button" onClick={() => { setRestGrocerySubTab('shop'); setRestTab('buyGroceries'); }} className="p-2 rounded-full bg-white shadow-sm">
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <h2 className="text-base font-extrabold text-slate-900">Restaurant Grocery Cart</h2>
              </div>
              {restCartUnits > 0 && <button type="button" onClick={() => setCart({})} className="text-rose-600 font-extrabold">Clear</button>}
            </div>

            {restCartUnits === 0 ? (
              <div className="bg-white rounded-3xl p-8 text-center font-bold text-slate-400 space-y-3">
                <p>Your grocery cart is empty.</p>
                <button type="button" onClick={() => { setRestGrocerySubTab('shop'); setRestTab('buyGroceries'); }} className="bg-[#15803D] text-white font-extrabold px-4 py-2 rounded-xl">Browse Groceries</button>
              </div>
            ) : (
              <>
                {Object.entries(cart).map(([id, qty]) => {
                  const p = products.find((x) => x.id === id);
                  if (!p) return null;
                  return (
                    <div key={id} className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <img src={p.img} alt={p.nameEn} className="h-12 w-12 rounded-xl object-cover" />
                        <div>
                          <h4 className="font-extrabold text-slate-900">{p.nameEn}</h4>
                          <p className="text-[10px] text-slate-500">₹{p.retailPrice} / {p.packLabel}</p>
                        </div>
                      </div>
                      <div className="flex items-center border border-slate-200 rounded-xl px-2.5 py-1 space-x-2 font-extrabold">
                        <button type="button" onClick={() => setCart((c) => { const n = { ...c }; if (n[id] <= 1) delete n[id]; else n[id]--; return n; })}>-</button>
                        <span>{qty}</span>
                        <button type="button" onClick={() => setCart({ ...cart, [id]: qty + 1 })}>+</button>
                      </div>
                    </div>
                  );
                })}

                <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 space-y-2">
                  <h3 className="font-extrabold text-slate-900">Payment Mode</h3>
                  {[
                    { id: 'phonepe', label: 'PhonePe UPI' },
                    { id: 'gpay', label: 'Google Pay (GPay)' },
                    { id: 'cod', label: 'Cash on Delivery (COD)' },
                  ].map((pm) => (
                    <label key={pm.id} onClick={() => setPayMode(pm.id)} className={`flex items-center justify-between rounded-xl border-2 p-2.5 cursor-pointer ${payMode === pm.id ? 'border-[#15803D] bg-emerald-50/40' : 'border-slate-100'}`}>
                      <span className="font-extrabold text-slate-800">{pm.label}</span>
                      <input type="radio" checked={payMode === pm.id} onChange={() => setPayMode(pm.id)} className="accent-[#15803D]" />
                    </label>
                  ))}
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-1.5">
                  <div className="flex justify-between"><span>Items Subtotal</span><span className="font-bold">₹{restCartSubtotal}</span></div>
                  <div className="flex justify-between"><span>Delivery Fee</span><span className="font-bold">{restDeliveryFee === 0 ? 'FREE' : `₹${restDeliveryFee}`}</span></div>
                  <div className="flex justify-between"><span>Handling Fee</span><span className="font-bold">₹{restHandlingFee}</span></div>
                  <div className="border-t pt-2 flex justify-between text-sm font-extrabold text-slate-900"><span>Payable Total</span><span>₹{restPayableTotal}</span></div>
                  <button type="button" onClick={handlePlaceRestaurantGroceryOrder} className="w-full mt-2 bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow-md text-sm">
                    Place Grocery Order • ₹{restPayableTotal}
                  </button>
                </div>
              </>
            )}
          </main>
        )}

        {restTab === 'orders' && (() => {
          const pendingOrdersList = myRestOrders.filter((o) => o.status === 'Order Placed');
          const preparingOrdersList = myRestOrders.filter((o) => o.status === 'Preparing' || o.status === 'Order Accepted');
          const deliveryOrdersList = myRestOrders.filter((o) =>
            ['Partner Assigned', 'Order Picked Up', 'Out for Delivery', 'Delivered'].includes(o.status)
          );
          const activeRestOrderTab =
            ledgerFilter === 'preparing' ? 'preparing' : ledgerFilter === 'delivery' ? 'delivery' : 'pending';

          return (
            <main className="p-4 space-y-3.5 text-xs">
              <div className="flex items-center space-x-2.5">
                <button type="button" onClick={() => setRestTab('home')} className="p-2 rounded-full bg-white shadow-sm border border-slate-100">
                  <ArrowLeft className="h-4 w-4 text-slate-800" />
                </button>
                <h2 className="text-base font-extrabold text-slate-900">Customer Food Orders</h2>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <button
                  type="button"
                  onClick={() => setLedgerFilter('pending')}
                  className={`p-2.5 rounded-2xl border transition ${
                    activeRestOrderTab === 'pending'
                      ? 'bg-amber-500 text-white border-amber-600 shadow-md'
                      : 'bg-amber-50 text-amber-900 border-amber-200'
                  }`}
                >
                  <span className={`text-[9px] font-bold block ${activeRestOrderTab === 'pending' ? 'text-amber-50' : 'text-amber-800'}`}>
                    Pending Orders
                  </span>
                  <strong className="text-sm font-extrabold">{pendingOrdersList.length}</strong>
                </button>

                <button
                  type="button"
                  onClick={() => setLedgerFilter('preparing')}
                  className={`p-2.5 rounded-2xl border transition ${
                    activeRestOrderTab === 'preparing'
                      ? 'bg-sky-600 text-white border-sky-700 shadow-md'
                      : 'bg-sky-50 text-sky-900 border-sky-200'
                  }`}
                >
                  <span className={`text-[9px] font-bold block ${activeRestOrderTab === 'preparing' ? 'text-sky-50' : 'text-sky-800'}`}>
                    Preparing Orders
                  </span>
                  <strong className="text-sm font-extrabold">{preparingOrdersList.length}</strong>
                </button>

                <button
                  type="button"
                  onClick={() => setLedgerFilter('delivery')}
                  className={`p-2.5 rounded-2xl border transition ${
                    activeRestOrderTab === 'delivery'
                      ? 'bg-[#15803D] text-white border-[#0F5132] shadow-md'
                      : 'bg-emerald-50 text-[#0F5132] border-emerald-200'
                  }`}
                >
                  <span className={`text-[9px] font-bold block ${activeRestOrderTab === 'delivery' ? 'text-emerald-50' : 'text-[#0F5132]'}`}>
                    Delivery Orders
                  </span>
                  <strong className="text-sm font-extrabold">{deliveryOrdersList.length}</strong>
                </button>
              </div>

              {/* 1. PENDING ORDERS TAB CONTENT */}
              {activeRestOrderTab === 'pending' && (
                <div className="space-y-2">
                  <h3 className="font-extrabold text-amber-900 px-1">Pending Orders ({pendingOrdersList.length})</h3>
                  {pendingOrdersList.length === 0 ? (
                    <div className="bg-white rounded-2xl p-6 text-center font-bold text-slate-400 border border-slate-100">
                      No pending orders right now.
                    </div>
                  ) : (
                    pendingOrdersList.map((ord) => (
                      <div key={ord.id} className="bg-white rounded-2xl p-3.5 border border-amber-200 space-y-2 shadow-sm">
                        <div className="flex justify-between font-extrabold">
                          <span>#{ord.id} • {ord.buyerName}</span>
                          <span className="text-amber-700">{ord.status}</span>
                        </div>
                        <p className="text-[11px] text-slate-600">{(ord.items || []).map((i) => `${i.qty} × ${i.name}`).join(', ')}</p>
                        <p className="font-extrabold text-[#15803D]">₹{ord.total}</p>
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              stopAlertRingtone();
                              updateRestaurantKitchenStage(ord, 'Order Accepted', `Order #${ord.id} accepted by ${currentUser.name}!`);
                            }}
                            className="bg-[#15803D] text-white font-extrabold py-2 rounded-xl text-[11px]"
                          >
                            ✓ Accept Order
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              stopAlertRingtone();
                              updateRestaurantKitchenStage(ord, 'Order Rejected', `Order #${ord.id} was rejected by ${currentUser.name}.`);
                            }}
                            className="bg-rose-600 text-white font-extrabold py-2 rounded-xl text-[11px]"
                          >
                            ✕ Reject Order
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* 2. PREPARING ORDERS TAB CONTENT */}
              {activeRestOrderTab === 'preparing' && (
                <div className="space-y-2">
                  <h3 className="font-extrabold text-sky-900 px-1">Preparing Orders ({preparingOrdersList.length})</h3>
                  {preparingOrdersList.length === 0 ? (
                    <div className="bg-white rounded-2xl p-6 text-center font-bold text-slate-400 border border-slate-100">
                      No preparing orders right now.
                    </div>
                  ) : (
                    preparingOrdersList.map((ord) => (
                      <div key={ord.id} className="bg-white rounded-2xl p-3.5 border border-sky-200 space-y-2 shadow-sm">
                        <div className="flex justify-between font-extrabold">
                          <span>#{ord.id} • {ord.buyerName}</span>
                          <span className="text-sky-700">{ord.status}</span>
                        </div>
                        <p className="text-[11px] text-slate-600">{(ord.items || []).map((i) => `${i.qty} × ${i.name}`).join(', ')}</p>
                        <p className="font-extrabold text-[#15803D]">₹{ord.total}</p>
                        {ord.status === 'Order Accepted' && (
                          <button
                            type="button"
                            onClick={() => updateRestaurantKitchenStage(ord, 'Preparing', `Your food for Order #${ord.id} is now Preparing at ${currentUser.name}!`)}
                            className="w-full bg-amber-500 text-white font-extrabold py-2 rounded-xl text-[11px]"
                          >
                            🍳 Mark Preparing
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* 3. DELIVERY ORDERS TAB CONTENT */}
              {activeRestOrderTab === 'delivery' && (
                <div className="space-y-2">
                  <h3 className="font-extrabold text-[#0F5132] px-1">Delivery Orders ({deliveryOrdersList.length})</h3>
                  {deliveryOrdersList.length === 0 ? (
                    <div className="bg-white rounded-2xl p-6 text-center font-bold text-slate-400 border border-slate-100">
                      No delivery orders yet.
                    </div>
                  ) : (
                    deliveryOrdersList.map((ord) => (
                      <div key={ord.id} className="bg-white rounded-2xl p-3.5 border border-emerald-200 space-y-1.5 shadow-sm">
                        <div className="flex justify-between font-extrabold">
                          <span>#{ord.id} • {ord.buyerName}</span>
                          <span className="text-[#15803D]">{ord.status}</span>
                        </div>
                        <p className="text-[11px] text-slate-600">{(ord.items || []).map((i) => `${i.qty} × ${i.name}`).join(', ')}</p>
                        {ord.driverName && (
                          <p className="text-[10px] font-bold text-slate-500">Rider: {ord.driverName} (+91 {ord.driverMobile})</p>
                        )}
                        <p className="font-extrabold text-[#15803D]">₹{ord.total}</p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </main>
          );
        })()}

        {restTab === 'menu' && (
          <main className="p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">Today Menu ({myRestDishes.length})</h2>
              <button type="button" onClick={() => setRestTab('addDish')} className="bg-[#15803D] text-white font-extrabold px-3 py-1.5 rounded-xl text-[10px]">+ Add Dish</button>
            </div>
            {myRestDishes.map((d) => (
              <div key={d.id} className="bg-white rounded-2xl p-3 border border-slate-100 space-y-2 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <img src={d.img} alt={d.nameEn} className="h-12 w-12 rounded-xl object-cover bg-slate-50 border flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="font-extrabold text-slate-900 truncate">{d.nameEn} • ₹{d.price}</p>
                      <p className="text-[10px] font-bold text-slate-500 truncate">{d.cuisineCat || 'Menu'} • {d.foodType} • ~{d.prepMins}m</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFoodMenuItems((prev) => prev.map((x) => (x.id === d.id ? { ...x, inStock: !x.inStock } : x)))}
                    className={`px-2.5 py-1 rounded-lg font-extrabold text-[10px] flex-shrink-0 ${d.inStock ? 'bg-emerald-100 text-[#15803D]' : 'bg-rose-100 text-rose-700'}`}
                  >
                    {d.inStock ? '● In Stock' : '○ Out of Stock'}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      const nextRate = window.prompt(`Enter new price (₹) for ${d.nameEn}:`, String(d.price));
                      const num = Number(nextRate);
                      if (num > 0) {
                        setFoodMenuItems((prev) => prev.map((x) => (x.id === d.id ? { ...x, price: num, retailPrice: num } : x)));
                        notify(`Updated ${d.nameEn} price to ₹${num}`);
                      }
                    }}
                    className="bg-slate-100 text-slate-800 font-extrabold py-1.5 rounded-lg text-[10px]"
                  >
                    ✏️ Edit Price
                  </button>
                  <label className="bg-emerald-50 text-[#15803D] border border-emerald-200 font-extrabold py-1.5 rounded-lg text-[10px] text-center cursor-pointer">
                    📷 Update Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (ev) => {
                        const f = ev.target.files?.[0];
                        if (!f) return;
                        try {
                          const url = await compressImageFileToDataUrl(f);
                          setFoodMenuItems((prev) => prev.map((x) => (x.id === d.id ? { ...x, img: url } : x)));
                          notify(`Updated photo for ${d.nameEn}!`);
                        } catch {}
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            ))}
          </main>
        )}

        {restTab === 'addDish' && (
          <main className="p-4 space-y-3 text-xs">
            <form onSubmit={handleAddRestaurantDish} className="bg-white rounded-3xl p-4 shadow-sm border border-emerald-100 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#15803D]">Add Dish to Restaurant Menu</h2>
                <button type="button" onClick={() => setRestTab('menu')} className="text-[10px] font-extrabold text-slate-500">View Menu →</button>
              </div>

              {/* MENU SECTION SELECTOR OR CREATE NEW SECTION */}
              <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-extrabold text-[#0F5132]">1. Menu Section *</label>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreatingNewSection(!isCreatingNewSection);
                      setNewSectionNameInput('');
                    }}
                    className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-[#15803D] text-white shadow-sm"
                  >
                    {isCreatingNewSection ? '← Select Existing Section' : '+ Create New Section'}
                  </button>
                </div>

                {!isCreatingNewSection ? (
                  <select
                    value={dishCuisineCat}
                    onChange={(e) => setDishCuisineCat(e.target.value)}
                    className="w-full bg-white border border-emerald-300 rounded-xl px-3 py-2.5 font-extrabold text-xs text-slate-900"
                  >
                    {customMenuSections.filter((s) => s !== 'Recommended for you').map((sec) => (
                      <option key={sec} value={sec}>{sec}</option>
                    ))}
                  </select>
                ) : (
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={newSectionNameInput}
                      onChange={(e) => setNewSectionNameInput(e.target.value)}
                      placeholder="Enter New Section (e.g., Tiffins, Fry Piece Biryani)..."
                      className="flex-1 bg-white border border-emerald-300 rounded-xl px-3 py-2 font-bold text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const trimmed = newSectionNameInput.trim();
                        if (!trimmed) return;
                        if (!customMenuSections.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
                          setCustomMenuSections((prev) => [trimmed, ...prev]);
                        }
                        setDishCuisineCat(trimmed);
                        setIsCreatingNewSection(false);
                        setNewSectionNameInput('');
                        notify(`Created & selected section "${trimmed}"!`);
                      }}
                      className="bg-slate-900 text-white font-extrabold px-3.5 py-2 rounded-xl text-[11px]"
                    >
                      Save Section
                    </button>
                  </div>
                )}
              </div>

              <label className="block border-2 border-dashed border-emerald-300 bg-emerald-50/40 rounded-2xl p-3 text-center cursor-pointer">
                {dishPhotoPreview ? (
                  <img src={dishPhotoPreview} alt="Dish Preview" className="h-20 w-28 rounded-xl object-cover mx-auto mb-1 border" />
                ) : (
                  <Camera className="h-5 w-5 text-[#15803D] mx-auto mb-1" />
                )}
                <span className="font-extrabold text-[#15803D] text-[11px] block">
                  {dishPhotoPreview ? 'Change Dish Photo' : 'Upload Dish Photo (Optional)'}
                </span>
                <input type="file" accept="image/*" onChange={async (ev) => { const f = ev.target.files?.[0]; if (!f) return; try { const url = await compressImageFileToDataUrl(f); setDishPhotoPreview(url); notify('Dish photo attached!'); } catch {} }} className="hidden" />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input type="text" required value={dishNameEn} onChange={(e) => setDishNameEn(e.target.value)} placeholder="Dish Name (EN) *" className="bg-slate-50 border rounded-xl px-3 py-2.5 font-bold" />
                <input type="text" value={dishNameTe} onChange={(e) => setDishNameTe(e.target.value)} placeholder="డిష్ పేరు (తెలుగు)" className="bg-slate-50 border rounded-xl px-3 py-2.5 font-bold" />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <select value={dishFoodType} onChange={(e) => setDishFoodType(e.target.value)} className="bg-slate-50 border rounded-xl px-3 py-2.5 font-extrabold">
                  <option value="Veg">🟢 Veg</option>
                  <option value="Egg">🥚 Egg</option>
                  <option value="Non-Veg">🔺 Non-Veg</option>
                </select>
                <select value={dishPortion} onChange={(e) => setDishPortion(e.target.value)} className="bg-slate-50 border rounded-xl px-3 py-2.5 font-extrabold">
                  <option value="Full">Full</option>
                  <option value="Half">Half</option>
                  <option value="Regular">Regular</option>
                  <option value="Hundi">Hundi / Family</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input type="number" required value={dishPrice} onChange={(e) => setDishPrice(e.target.value)} placeholder="Cost (₹) *" className="bg-slate-50 border rounded-xl px-3 py-2.5 font-extrabold text-[#15803D]" />
                <input type="number" required value={dishPrepMins} onChange={(e) => setDishPrepMins(e.target.value)} placeholder="Prep Time (Mins) *" className="bg-slate-50 border rounded-xl px-3 py-2.5 font-bold" />
              </div>

              <select value={dishAvailSlot} onChange={(e) => setDishAvailSlot(e.target.value)} className="w-full bg-slate-50 border rounded-xl px-3 py-2.5 font-bold">
                {AVAILABILITY_SLOTS.map((sl) => (
                  <option key={sl} value={sl}>{sl}</option>
                ))}
              </select>

              <label className="flex items-center space-x-2 text-[11px] font-extrabold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={dishRecommended}
                  onChange={(e) => setDishRecommended(e.target.checked)}
                  className="accent-[#15803D] h-4 w-4"
                />
                <span>Also highlight in "Recommended for you"</span>
              </label>

              <button type="submit" className="w-full bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow text-sm">
                Save Dish to {dishCuisineCat} →
              </button>
            </form>
          </main>
        )}

        {restTab === 'offers' && (
          <main className="p-4 space-y-3 text-xs">
            <form onSubmit={handleAddRestaurantOffer} className="bg-white rounded-3xl p-4 shadow-sm border border-amber-200 space-y-2.5">
              <h2 className="text-sm font-extrabold text-amber-800">Add Restaurant Offer</h2>
              <div className="grid grid-cols-2 gap-2">
                <input type="text" required value={newOfferCode} onChange={(e) => setNewOfferCode(e.target.value.toUpperCase())} placeholder="Offer Code (e.g., BIRYANI30) *" className="bg-slate-50 border rounded-xl px-3 py-2 font-extrabold" />
                <input type="number" required value={newOfferDiscount} onChange={(e) => setNewOfferDiscount(e.target.value)} placeholder="Discount ₹ *" className="bg-slate-50 border rounded-xl px-3 py-2 font-extrabold" />
              </div>
              <input type="text" required value={newOfferTitle} onChange={(e) => setNewOfferTitle(e.target.value)} placeholder="Offer Title (e.g., ₹30 OFF on Biryani) *" className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-bold" />
              <button type="submit" className="w-full bg-[#15803D] text-white font-extrabold py-3 rounded-2xl shadow">
                Publish Offer →
              </button>
            </form>

            <div className="space-y-2">
              {restOffersList.map((ro) => (
                <div key={ro.id} className="bg-white rounded-2xl p-3 border border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="font-extrabold text-slate-900">{ro.code} • ₹{ro.discount} OFF</p>
                    <p className="text-[10px] text-slate-500">{ro.title}</p>
                  </div>
                  <span className="bg-emerald-100 text-[#15803D] text-[10px] font-extrabold px-2.5 py-1 rounded-full">Active</span>
                </div>
              ))}
            </div>
          </main>
        )}

        {restTab === 'profile' && renderSharedProfileTab()}
        {renderSellerAiAssistantWidget()}

        {/* SHOP-STYLE BOTTOM NAVIGATION BAR */}
        <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur border-t border-emerald-100 px-2 py-2 flex justify-around items-center z-40 shadow-[0_-4px_16px_rgba(15,81,50,0.08)]">
          {[
            { id: 'home', icon: Home, label: 'Home' },
            { id: 'buyGroceries', icon: Grid, label: 'Groceries' },
            { id: 'restCart', icon: ShoppingCart, label: `Cart (${restCartUnits})` },
            { id: 'menu', icon: Store, label: 'Menu' },
            { id: 'orders', icon: ClipboardList, label: 'Orders' },
            { id: 'profile', icon: User, label: 'Profile' },
          ].map((t) => {
            const Icon = t.icon;
            const isActive = restTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setRestTab(t.id)}
                className={`rb-pill-tab ${isActive ? 'rb-pill-active' : ''}`}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                <span className="rb-pill-label">{t.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    );
  }

  // 4. FARMER PORTAL
  // =========================================================================
  if (currentUser.role === 'farmer') {
    const b2bTotalItemsCount = Object.values(b2bCart || {}).reduce((a, b) => a + Number(b || 0), 0);
    const myDeliveredFarmerOrders = orders.filter(
      (o) => (o.status === 'Delivered' || o.status === 'Delivery Completed') && doesOrderMatchSeller(o, currentUser)
    );
    const todayStr = new Date().toDateString();
    const farmerTodaysEarnings = myDeliveredFarmerOrders
      .filter((o) => new Date(o.deliveredAt || o.createdAt || Date.now()).toDateString() === todayStr)
      .reduce((s, o) => s + Number(o.total || 0), 0);

    return (
      <div style={fontStyle} className="min-h-screen bg-[#F5F7F5] max-w-md mx-auto relative pb-24 text-slate-800 shadow-2xl">
        <WelcomeSmileModal />

        <header className="bg-white px-4 py-3 flex items-center justify-between border-b border-slate-100 sticky top-0 z-30">
          <div className="flex items-center space-x-2">
            <MapPin className="h-4 w-4 text-[#15803D]" />
            <span className="text-xs font-extrabold text-slate-900">{currentUser.address} ▾</span>
          </div>
          <span className="bg-emerald-50 text-[#15803D] text-xs font-extrabold px-3 py-1 rounded-full">₹{currentUser.wallet || 0}</span>
        </header>

        {activeTab === 'home' && (
          <main className="p-4 space-y-4 text-xs">
            {renderRoleGifBanner()}
            {renderBroadcastOrderAlertsAndPickupTracking()}

            <div className="bg-gradient-to-r from-[#DCFCE7] via-[#BBF7D0] to-[#86EFAC] rounded-3xl p-4 shadow-sm flex items-center justify-between">
              <div className="space-y-2 max-w-[58%]">
                <h2 className="text-base font-extrabold text-[#0F5132] leading-snug">
                  Sell Your Produce Get Best Price
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('listProduce')}
                  className="bg-[#15803D] text-white font-extrabold px-3.5 py-2 rounded-xl shadow text-xs"
                >
                  List Your Produce →
                </button>
              </div>
              <img src={FARMER_HERO_IMG} alt="Farmer" className="h-24 w-24 rounded-2xl object-cover object-top shadow" />
            </div>

            <div className="bg-gradient-to-r from-[#0F5132] to-[#16A34A] text-white rounded-3xl p-4 shadow-md flex items-center justify-between">
              <div>
                <p className="text-emerald-100 font-bold">Today's Earnings</p>
                <h3 className="text-2xl font-extrabold mt-0.5">₹{farmerTodaysEarnings} <span className="text-xs text-[#FDE047]">Live</span></h3>
              </div>
              <TrendingUp className="h-9 w-9 text-[#FDE047]" />
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              {[
                { id: 'listProduce', label: 'My Produce', icon: Sprout, bg: 'bg-emerald-50 text-[#15803D]' },
                { id: 'marketRates', label: 'Market Rates', icon: TrendingUp, bg: 'bg-sky-50 text-sky-700' },
                { id: 'orders', label: 'Orders', icon: ClipboardList, bg: 'bg-amber-50 text-amber-700' },
                { id: 'earnings', label: 'Payments', icon: Wallet, bg: 'bg-orange-50 text-orange-700' },
                { id: 'support', label: 'Support', icon: HelpCircle, bg: 'bg-indigo-50 text-indigo-700' },
                { id: 'profile', label: 'Profile', icon: User, bg: 'bg-rose-50 text-rose-700' },
              ].map((tile) => {
                const Icon = tile.icon;
                return (
                  <button key={tile.id} onClick={() => setActiveTab(tile.id)} className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 flex flex-col items-center space-y-1.5">
                    <div className={`h-11 w-11 rounded-2xl ${tile.bg} flex items-center justify-center`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-[11px] font-extrabold text-slate-800">{tile.label}</span>
                  </button>
                );
              })}
            </div>
          </main>
        )}

        {activeTab === 'listProduce' && (() => {
          const myListedProduce = products.filter((p) => p.farmerId === currentUser.id);
          return (
            <main className="p-4 space-y-3.5 text-xs">
              <div className="flex items-center space-x-2">
                <button onClick={() => setActiveTab('home')} className="p-2 rounded-full bg-white shadow-sm">
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <h2 className="text-base font-extrabold text-slate-900">List & Manage Produce</h2>
              </div>
              {renderPostProductForm('farmer', 'Publish to Wholesale, Retail & Customers')}

              {myListedProduce.length > 0 && (
                <div className="space-y-2 pt-1">
                  <h3 className="text-xs font-extrabold text-[#0F5132]">My Active Listed Produce ({myListedProduce.length})</h3>
                  {myListedProduce.map((mp) => (
                    <div key={mp.id} className="bg-white rounded-2xl p-3 border border-slate-100 shadow-sm space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center space-x-2.5 min-w-0">
                          <img src={mp.img} alt={mp.nameEn} className="h-11 w-11 rounded-xl object-cover bg-slate-50 border flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="font-extrabold text-slate-900 truncate">{mp.nameEn} ({mp.nameTe})</p>
                            <p className="text-[10px] font-bold text-slate-500">Stock: {mp.stockKg} {mp.unit} • Rate: ₹{mp.farmerDirectPrice}/{mp.unit}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const nextState = !mp.inStock;
                            setProducts((prev) => prev.map((x) => (x.id === mp.id ? { ...x, inStock: nextState } : x)));
                            updateDoc(doc(db, 'products', mp.id), { inStock: nextState }).catch(() => {});
                            notify(`${mp.nameEn} marked ${nextState ? 'In Stock' : 'Out of Stock'}!`);
                          }}
                          className={`px-2.5 py-1 rounded-lg font-extrabold text-[10px] flex-shrink-0 ${mp.inStock ? 'bg-emerald-100 text-[#15803D]' : 'bg-rose-100 text-rose-700'}`}
                        >
                          {mp.inStock ? '● In Stock' : '○ Out of Stock'}
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => {
                            const nr = window.prompt(`New price (₹/${mp.unit}) for ${mp.nameEn}:`, String(mp.farmerDirectPrice));
                            const num = Number(nr);
                            if (num > 0) {
                              setProducts((prev) => prev.map((x) => (x.id === mp.id ? { ...x, farmerDirectPrice: num, wholesalePrice: num + 4, retailPrice: num + 10 } : x)));
                              updateDoc(doc(db, 'products', mp.id), { farmerDirectPrice: num, wholesalePrice: num + 4, retailPrice: num + 10 }).catch(() => {});
                              notify(`Updated ${mp.nameEn} rate to ₹${num}/${mp.unit}`);
                            }
                          }}
                          className="bg-slate-100 text-slate-800 font-extrabold py-1.5 rounded-lg text-[10px]"
                        >
                          ✏️ Quick Edit Price
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const nq = window.prompt(`Updated stock (${mp.unit}) for ${mp.nameEn}:`, String(mp.stockKg));
                            const qNum = Number(nq);
                            if (!isNaN(qNum) && qNum >= 0) {
                              setProducts((prev) => prev.map((x) => (x.id === mp.id ? { ...x, stockKg: qNum, inStock: qNum > 0 } : x)));
                              updateDoc(doc(db, 'products', mp.id), { stockKg: qNum, inStock: qNum > 0 }).catch(() => {});
                              notify(`Updated ${mp.nameEn} stock to ${qNum} ${mp.unit}`);
                            }
                          }}
                          className="bg-emerald-50 text-[#15803D] font-extrabold py-1.5 rounded-lg text-[10px]"
                        >
                          📦 Quick Edit Stock
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </main>
          );
        })()}

{activeTab === 'orders' && (
          <main className="p-4 space-y-3 text-xs">
            <h2 className="text-base font-extrabold">My Farmer Orders & Completed Deliveries ({myDeliveredFarmerOrders.length})</h2>
            {renderBroadcastOrderAlertsAndPickupTracking()}
            {myDeliveredFarmerOrders.map((ord) => (
              <div key={ord.id} className="bg-white rounded-2xl p-3.5 shadow-sm border-2 border-[#15803D]/30 space-y-1.5">
                <div className="flex justify-between font-extrabold">
                  <span>Order #{ord.id} • {ord.buyerName}</span>
                  <span className="text-[#15803D]">✓ Delivered</span>
                </div>
                <p className="text-[11px] font-bold text-slate-600">{ord.items.map((i) => `${i.qty} ${i.unit || 'Kg'} ${i.name}`).join(', ')}</p>
                <div className="flex items-center justify-between pt-1">
                  <p className="font-extrabold text-[#15803D]">Earned: ₹{ord.total} • {formatOrderDateLabel(ord)}</p>
                  <button
                    type="button"
                    onClick={() => openOrderInvoiceReceipt(ord)}
                    className="bg-[#0F5132] text-[#FDE047] font-extrabold text-[10px] px-2.5 py-1 rounded-lg"
                  >
                    📄 Receipt PDF
                  </button>
                </div>
              </div>
            ))}
          </main>
        )}

        {activeTab === 'marketRates' && (
          <main className="p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between bg-white p-3.5 rounded-2xl border border-orange-200">
              <div>
                <h2 className="text-sm font-extrabold text-[#EA580C]">Today's Live Nellore APMC Market Rates</h2>
                <p className="text-[10px] text-slate-500 font-bold">Source: Data.gov.in / Agmarknet APMC Feed</p>
              </div>
              <button type="button" onClick={refreshLiveNelloreMandiRates} className="bg-orange-50 text-[#EA580C] p-2 rounded-xl border border-orange-200">
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
            {marketRates.map((mr) => (
              <div key={mr.id} className="bg-white rounded-2xl p-3.5 shadow-sm flex justify-between items-center">
                <div>
                  <span className="font-extrabold text-slate-900">{mr.cropEn} • {mr.cropTe}</span>
                  <p className="text-[10px] text-slate-400 font-bold">{mr.mandi}</p>
                </div>
                <div className="text-right">
                  <span className="font-extrabold text-[#15803D] text-sm">₹{mr.modalKg}/Kg</span>
                  <p className="text-[10px] text-slate-500">Min ₹{mr.minKg} • Max ₹{mr.maxKg}</p>
                </div>
              </div>
            ))}
          </main>
        )}

        {activeTab === 'earnings' && (() => {
          const myPayouts = payoutRecords.filter((pr) => doesPayoutMatchUser(pr, currentUser));
          const myStatements = broadcastOffers.filter(
            (bo) => bo.targetUserId === currentUser.id && bo.category === 'seller_statement'
          );
          const totalPayoutReceived = myPayouts.reduce((s, p) => s + Number(p.netPaidAmount || 0), 0);
          const getFarmerOrderEarn = (ord) => {
            const myStop = (ord.pickupStops || []).find(
              (st) => st.acceptedByUserId === currentUser.id || st.sellerId === currentUser.id
            );
            return Number(myStop?.stopSubtotal || ord.total || 0);
          };
          const totalEarnedAll = myDeliveredFarmerOrders.reduce((s, o) => s + getFarmerOrderEarn(o), 0);
          const pendingWithdraw = Math.max(0, totalEarnedAll - totalPayoutReceived);
          const settledOrderIds = new Set(myPayouts.flatMap((py) => py.orderIds || []));
          const pendingOrdersList = myDeliveredFarmerOrders.filter((o) => !settledOrderIds.has(o.id));
          const activeLedgerTab = ledgerFilter === 'settled' ? 'settled' : ledgerFilter === 'orders' ? 'orders' : 'pending';

          return (
            <main className="p-4 text-xs space-y-3.5">
              <div className="flex items-center space-x-2.5">
                <button type="button" onClick={() => setActiveTab('home')} className="p-2 rounded-full bg-white shadow-sm border border-slate-100">
                  <ArrowLeft className="h-4 w-4 text-slate-800" />
                </button>
                <h2 className="text-base font-extrabold text-slate-900">Payments & Earnings</h2>
              </div>

              <div className="bg-gradient-to-r from-[#0F5132] to-[#16A34A] text-white rounded-3xl p-4 shadow-md space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] text-emerald-100 font-bold">Net Payable Balance</p>
                    <h3 className="text-2xl font-extrabold mt-0.5">₹{pendingWithdraw}</h3>
                  </div>
                  <span className="bg-white/15 text-[#FDE047] text-[10px] font-extrabold px-3 py-1 rounded-full">
                    Today: ₹{farmerTodaysEarnings}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 text-center">
                  <div className="bg-white/15 rounded-2xl p-2.5">
                    <span className="text-[9px] text-emerald-100 block">Gross Earned</span>
                    <strong className="text-xs font-extrabold">₹{totalEarnedAll}</strong>
                  </div>
                  <div className="bg-white/15 rounded-2xl p-2.5">
                    <span className="text-[9px] text-emerald-100 block">Paid Out</span>
                    <strong className="text-xs font-extrabold">₹{totalPayoutReceived}</strong>
                  </div>
                </div>
              </div>

              {pendingWithdraw > 0 && (
                <button
                  type="button"
                  onClick={async () => {
                    const reqId = 'wreq_' + Date.now();
                    const reqObj = {
                      id: reqId,
                      category: 'seller_withdrawal_request',
                      tag: `FARMER WITHDRAWAL • ₹${pendingWithdraw}`,
                      targetUserId: null,
                      message: `Farmer ${currentUser.name} (+91 ${currentUser.mobile}) requested bank payout of ₹${pendingWithdraw} (${myDeliveredFarmerOrders.length} orders).`,
                      createdAt: Date.now(),
                      date: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
                    };
                    setBroadcastOffers((prev) => [reqObj, ...prev]);
                    await setDoc(doc(db, 'broadcastOffers', reqId), reqObj).catch(() => {});
                    notify(`Withdrawal request for ₹${pendingWithdraw} sent to Admin!`);
                  }}
                  className="w-full bg-[#15803D] hover:bg-[#0F5132] text-white font-extrabold py-3.5 rounded-2xl shadow-md text-xs"
                >
                  Request Bank Withdrawal (₹{pendingWithdraw}) →
                </button>
              )}

              <div className="bg-white rounded-3xl p-3 shadow-sm border border-slate-100 space-y-2.5">
                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2">
                  <Search className="h-3.5 w-3.5 text-slate-400 mr-2" />
                  <input
                    type="text"
                    value={ledgerSearch}
                    onChange={(e) => setLedgerSearch(e.target.value)}
                    placeholder="Search Order ID, Payout ID, Customer..."
                    className="w-full bg-transparent text-[11px] font-bold focus:outline-none"
                  />
                  {ledgerSearch && (
                    <button type="button" onClick={() => setLedgerSearch('')} className="text-slate-400 font-extrabold">✕</button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'pending', label: `Pending Payments (₹${pendingWithdraw})` },
                    { id: 'settled', label: `Settled (${myPayouts.length})` },
                    { id: 'orders', label: `Orders (${myDeliveredFarmerOrders.length})` },
                  ].map((tabOpt) => (
                    <button
                      key={tabOpt.id}
                      type="button"
                      onClick={() => setLedgerFilter(tabOpt.id)}
                      className={`py-2 px-1 rounded-xl font-extrabold text-[10px] transition ${
                        activeLedgerTab === tabOpt.id
                          ? 'bg-[#15803D] text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {tabOpt.label}
                    </button>
                  ))}
                </div>
              </div>

              {activeLedgerTab === 'pending' && (
                <div className="space-y-2">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold text-[#0F5132]">Pending Settlement from Admin</p>
                      <p className="text-base font-extrabold text-[#15803D]">₹{pendingWithdraw}</p>
                    </div>
                    <span className="text-[10px] font-extrabold bg-white text-[#15803D] px-2.5 py-1 rounded-full border border-emerald-200">
                      {pendingWithdraw > 0 ? 'Awaiting Admin Payout' : 'All Settled ✓'}
                    </span>
                  </div>

                  {pendingWithdraw > 0 && pendingOrdersList.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="font-extrabold text-slate-900 px-1">Unsettled Delivered Orders ({pendingOrdersList.length})</h3>
                      {pendingOrdersList
                        .filter((ord) => {
                          const q = ledgerSearch.trim().toLowerCase();
                          if (!q) return true;
                          return (
                            (ord.id || '').toLowerCase().includes(q) ||
                            (ord.buyerName || '').toLowerCase().includes(q) ||
                            formatOrderDateLabel(ord).toLowerCase().includes(q)
                          );
                        })
                        .map((ord) => (
                          <div key={ord.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex justify-between items-center">
                            <div>
                              <p className="font-extrabold text-slate-900">#{ord.id} • {ord.buyerName}</p>
                              <p className="text-[10px] text-slate-500">{formatOrderDateLabel(ord)}</p>
                            </div>
                            <span className="font-extrabold text-amber-700 text-sm">₹{getFarmerOrderEarn(ord)}</span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}

              {activeLedgerTab === 'settled' && (
                <div className="space-y-2">
                  <h3 className="font-extrabold text-slate-900 px-1">Admin Settled Payments ({myPayouts.length})</h3>
                  {myPayouts.length === 0 ? (
                    <div className="bg-white rounded-3xl p-5 text-center text-slate-400 font-bold border border-slate-100">
                      No payouts settled by Admin yet.
                    </div>
                  ) : (
                    myPayouts
                      .filter((py) => {
                        const q = ledgerSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          (py.id || '').toLowerCase().includes(q) ||
                          (py.paidDateStr || '').toLowerCase().includes(q) ||
                          (py.bankOrUpiMasked || '').toLowerCase().includes(q)
                        );
                      })
                      .map((py) => {
                        const matchingStmt = myStatements.find((st) => st.statementData?.payoutId === py.id);
                        return (
                          <div key={py.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-emerald-200 space-y-2">
                            <div className="flex justify-between items-center">
                              <div>
                                <p className="font-extrabold text-slate-900">{py.id}</p>
                                <p className="text-[10px] text-slate-500 font-semibold">{py.paidDateStr} • {py.bankOrUpiMasked}</p>
                              </div>
                              <span className="font-extrabold text-[#15803D] text-sm">+₹{py.netPaidAmount}</span>
                            </div>
                            {matchingStmt?.statementData && (
                              <button
                                type="button"
                                onClick={() => setSharedSellerStatementData(matchingStmt.statementData)}
                                className="w-full bg-[#0F5132] text-[#FDE047] font-extrabold py-1.5 rounded-xl text-[10px]"
                              >
                                📄 View / Save Statement PDF
                              </button>
                            )}
                          </div>
                        );
                      })
                  )}
                </div>
              )}

              {activeLedgerTab === 'orders' && (
                <div className="space-y-2">
                  <h3 className="font-extrabold text-slate-900 px-1">Order Earnings ({myDeliveredFarmerOrders.length})</h3>
                  {myDeliveredFarmerOrders.length === 0 ? (
                    <div className="bg-white rounded-3xl p-5 text-center text-slate-400 font-bold border border-slate-100">
                      No completed orders yet.
                    </div>
                  ) : (
                    myDeliveredFarmerOrders
                      .filter((ord) => {
                        const q = ledgerSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          (ord.id || '').toLowerCase().includes(q) ||
                          (ord.buyerName || '').toLowerCase().includes(q) ||
                          formatOrderDateLabel(ord).toLowerCase().includes(q)
                        );
                      })
                      .map((ord) => (
                        <div key={ord.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex justify-between items-center">
                          <div>
                            <p className="font-extrabold text-slate-900">#{ord.id} • {ord.buyerName}</p>
                            <p className="text-[10px] text-slate-500">{formatOrderDateLabel(ord)}</p>
                          </div>
                          <div className="text-right space-y-1">
                            <span className="font-extrabold text-[#15803D] text-sm block">+₹{getFarmerOrderEarn(ord)}</span>
                            <button
                              type="button"
                              onClick={() => openOrderInvoiceReceipt(ord)}
                              className="text-[9px] font-extrabold text-[#0F5132] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded"
                            >
                              📄 Receipt
                            </button>
                          </div>
                        </div>
                      ))
                  )}
                </div>
              )}
            </main>
          );
        })()}


        {activeTab === 'support' && (
          <main className="p-4 space-y-3.5 text-xs">
            <div className="flex items-center space-x-2.5">
              <button type="button" onClick={() => setActiveTab('home')} className="p-2 rounded-full bg-white shadow-sm border border-slate-100">
                <ArrowLeft className="h-4 w-4 text-slate-800" />
              </button>
              <h2 className="text-base font-extrabold text-slate-900">Farmer Help & Support</h2>
            </div>

            <div className="bg-gradient-to-r from-[#0F5132] to-[#15803D] text-white rounded-3xl p-4 shadow-md space-y-2">
              <p className="text-[11px] text-emerald-100 font-bold">Rythu Basket Nellore Farmer Desk</p>
              <h3 className="text-lg font-extrabold">24/7 Helpline: 8328261103</h3>
              <p className="text-[11px] text-emerald-100 leading-relaxed">
                పంట లిస్టింగ్, ఆర్డర్ కన్ఫర్మేషన్, APMC మార్కెట్ ధరలు, లేదా పేమెంట్ల గురించి సహాయం కోసం మాకు కాల్ చేయండి.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <a
                  href="tel:8328261103"
                  className="bg-[#FEF9C3] text-[#0F5132] font-extrabold py-2.5 rounded-xl text-center shadow flex items-center justify-center space-x-1.5"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>Call Helpline</span>
                </a>
                <button
                  type="button"
                  onClick={() => setShowSellerAiModal(true)}
                  className="bg-white/15 border border-white/30 text-white font-extrabold py-2.5 rounded-xl text-center flex items-center justify-center space-x-1.5"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#FDE047]" />
                  <span>Ask AI Assist</span>
                </button>
              </div>
            </div>
          </main>
        )}

        {activeTab === 'profile' && renderSharedProfileTab()}

        {renderSellerAiAssistantWidget()}

        <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur border-t border-emerald-100 px-2 py-2 flex justify-around items-center z-40 shadow-[0_-4px_16px_rgba(15,81,50,0.08)]">
          {[
            { id: 'home', icon: Home, label: 'Home' },
            { id: 'browse', icon: Grid, label: 'Buy' },
            { id: 'b2bCart', icon: ShoppingCart, label: `Cart (${Object.values(b2bCart || {}).reduce((a, b) => a + Number(b || 0), 0)})` },
            { id: 'sellStock', icon: Plus, label: 'Sell' },
            { id: 'orders', icon: ClipboardList, label: 'Orders' },
            { id: 'profile', icon: User, label: 'Profile' },
          ].map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`rb-pill-tab ${isActive ? 'rb-pill-active' : ''}`}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                <span className="rb-pill-label">{t.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    );
  }
  // 5. WHOLESALE & RETAIL SHOPS PORTAL
  // =========================================================================
  if (currentUser.role === 'wholesale' || currentUser.role === 'retail') {
    const isWholesale = currentUser.role === 'wholesale';
    const shopRoleTitle = isWholesale ? 'Wholesale Mandi HQ' : 'Retail Shop HQ';
    const shopCartCount = Object.values(b2bCart || {}).reduce((a, b) => a + Number(b || 0), 0);
    const myShopProducts = products.filter((p) => p.farmerId === currentUser.id);
    const myDeliveredShopOrders = orders.filter(
      (o) => (o.status === 'Delivered' || o.status === 'Delivery Completed') && doesOrderMatchSeller(o, currentUser)
    );
    const todayStr = new Date().toDateString();
    const shopTodaysEarnings = myDeliveredShopOrders
      .filter((o) => new Date(o.deliveredAt || o.createdAt || Date.now()).toDateString() === todayStr)
      .reduce((s, o) => s + Number(o.total || 0), 0);

    return (
      <div style={fontStyle} className="min-h-screen bg-[#F5F7F5] max-w-md mx-auto relative pb-24 text-slate-800 shadow-2xl">
        <WelcomeSmileModal />

        <header className="bg-white px-4 py-3 flex items-center justify-between border-b border-slate-100 sticky top-0 z-30">
          <div className="flex items-center space-x-2 min-w-0">
            <MapPin className="h-4 w-4 text-[#15803D] flex-shrink-0" />
            <span className="text-xs font-extrabold text-slate-900 truncate">
              {currentUser.name} • {currentUser.address || 'Nellore'}
            </span>
          </div>
          <span className="bg-emerald-50 text-[#15803D] text-xs font-extrabold px-3 py-1 rounded-full flex-shrink-0">
            ₹{currentUser.wallet || 0}
          </span>
        </header>

        {activeTab === 'home' && (
          <main className="p-4 space-y-4 text-xs">
            {renderRoleGifBanner()}
            {renderBroadcastOrderAlertsAndPickupTracking()}

            <div className="bg-gradient-to-r from-[#DCFCE7] via-[#BBF7D0] to-[#86EFAC] rounded-3xl p-4 shadow-sm flex items-center justify-between">
              <div className="space-y-2 max-w-[58%]">
                <span className="bg-white/90 text-[#0F5132] text-[10px] font-extrabold px-2.5 py-0.5 rounded-full inline-block">
                  {shopRoleTitle}
                </span>
                <h2 className="text-base font-extrabold text-[#0F5132] leading-snug">
                  {isWholesale ? 'Bulk Mandi Stock & Orders' : 'Manage Shop Stock & Sales'}
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('sellStock')}
                  className="bg-[#15803D] text-white font-extrabold px-3.5 py-2 rounded-xl shadow text-xs"
                >
                  {isWholesale ? 'Add Wholesale Stock →' : 'Add Shop Stock →'}
                </button>
              </div>
              <img
                src={isWholesale ? WHOLESALE_HERO_IMG : RETAIL_HERO_IMG}
                alt={shopRoleTitle}
                className="h-24 w-24 rounded-2xl object-cover object-top shadow"
              />
            </div>

            <div className="bg-gradient-to-r from-[#0F5132] to-[#16A34A] text-white rounded-3xl p-4 shadow-md flex items-center justify-between">
              <div>
                <p className="text-emerald-100 font-bold">Today's {isWholesale ? 'Wholesale' : 'Shop'} Sales</p>
                <h3 className="text-2xl font-extrabold mt-0.5">
                  ₹{shopTodaysEarnings} <span className="text-xs text-[#FDE047]">Live</span>
                </h3>
              </div>
              <TrendingUp className="h-9 w-9 text-[#FDE047]" />
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              {[
                { id: 'sellStock', label: 'My Stock', icon: Package, bg: 'bg-emerald-50 text-[#15803D]' },
                { id: 'browse', label: 'Buy Stock', icon: Grid, bg: 'bg-sky-50 text-sky-700' },
                { id: 'marketRates', label: 'Market Rates', icon: TrendingUp, bg: 'bg-amber-50 text-amber-700' },
                { id: 'orders', label: 'Orders', icon: ClipboardList, bg: 'bg-orange-50 text-orange-700' },
                { id: 'earnings', label: 'Payments', icon: Wallet, bg: 'bg-teal-50 text-teal-700' },
                { id: 'profile', label: 'Profile', icon: User, bg: 'bg-rose-50 text-rose-700' },
              ].map((tile) => {
                const Icon = tile.icon;
                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => setActiveTab(tile.id)}
                    className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 flex flex-col items-center space-y-1.5"
                  >
                    <div className={`h-11 w-11 rounded-2xl ${tile.bg} flex items-center justify-center`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-[11px] font-extrabold text-slate-800">{tile.label}</span>
                  </button>
                );
              })}
            </div>
          </main>
        )}

        {activeTab === 'sellStock' && (
          <main className="p-4 space-y-3.5 text-xs">
            <div className="flex items-center space-x-2">
              <button type="button" onClick={() => setActiveTab('home')} className="p-2 rounded-full bg-white shadow-sm">
                <ArrowLeft className="h-4 w-4" />
              </button>
              <h2 className="text-base font-extrabold text-slate-900">
                {isWholesale ? 'List Wholesale Stock' : 'List Retail Shop Stock'}
              </h2>
            </div>
            {renderPostProductForm(
              currentUser.role,
              isWholesale ? 'Publish Wholesale Stock' : 'Publish Shop Product'
            )}

            {myShopProducts.length > 0 && (
              <div className="space-y-2 pt-1">
                <h3 className="text-xs font-extrabold text-[#0F5132]">My Active Listed Items ({myShopProducts.length})</h3>
                {myShopProducts.map((mp) => (
                  <div key={mp.id} className="bg-white rounded-2xl p-3 border border-slate-100 shadow-sm flex items-center justify-between gap-2">
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <img src={mp.img} alt={mp.nameEn} className="h-11 w-11 rounded-xl object-cover bg-slate-50 border flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="font-extrabold text-slate-900 truncate">{mp.nameEn} ({mp.nameTe})</p>
                        <p className="text-[10px] font-bold text-slate-500">
                          Stock: {mp.stockKg} {mp.unit} • Price: ₹{mp.retailPrice}/{mp.unit}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const nextState = !mp.inStock;
                        setProducts((prev) => prev.map((x) => (x.id === mp.id ? { ...x, inStock: nextState } : x)));
                        updateDoc(doc(db, 'products', mp.id), { inStock: nextState }).catch(() => {});
                        notify(`${mp.nameEn} marked ${nextState ? 'In Stock' : 'Out of Stock'}!`);
                      }}
                      className={`px-2.5 py-1 rounded-lg font-extrabold text-[10px] flex-shrink-0 ${
                        mp.inStock ? 'bg-emerald-100 text-[#15803D]' : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {mp.inStock ? '● In Stock' : '○ Out of Stock'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </main>
        )}

        {activeTab === 'browse' && (
          <main className="p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <button type="button" onClick={() => setActiveTab('home')} className="p-2 rounded-full bg-white shadow-sm">
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <h2 className="text-base font-extrabold text-slate-900">Browse Farm & Wholesale Stock</h2>
              </div>
              {shopCartCount > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab('b2bCart')}
                  className="bg-[#15803D] text-white font-extrabold px-3 py-1.5 rounded-xl text-[11px]"
                >
                  Cart ({shopCartCount})
                </button>
              )}
            </div>

            {products
              .filter((p) => p.farmerId !== currentUser.id)
              .map((p) => {
                const q = b2bCart[p.id] || 0;
                const unitRate = isWholesale ? p.farmerDirectPrice || p.retailPrice : p.wholesalePrice || p.retailPrice;
                return (
                  <div key={p.id} className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center space-x-3 min-w-0">
                      <img src={p.img} alt={p.nameEn} className="h-14 w-14 rounded-2xl object-cover bg-slate-50 flex-shrink-0" />
                      <div className="min-w-0">
                        <h4 className="font-extrabold text-slate-900 truncate">{p.nameEn} ({p.nameTe})</h4>
                        <p className="text-[10px] text-slate-500 truncate">{p.farmerName}</p>
                        <p className="text-xs font-extrabold text-[#15803D] mt-0.5">₹{unitRate}/{p.unit}</p>
                      </div>
                    </div>
                    {q === 0 ? (
                      <button
                        type="button"
                        onClick={() => setB2bCart({ ...b2bCart, [p.id]: 1 })}
                        className="bg-[#15803D] text-white font-extrabold px-3.5 py-2 rounded-xl text-[11px] flex-shrink-0"
                      >
                        Add +
                      </button>
                    ) : (
                      <div className="flex items-center bg-[#15803D] text-white rounded-xl px-2.5 py-1.5 space-x-2 font-extrabold flex-shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setB2bCart((c) => {
                              const n = { ...c };
                              if (n[p.id] <= 1) delete n[p.id];
                              else n[p.id]--;
                              return n;
                            })
                          }
                        >
                          -
                        </button>
                        <span>{q}</span>
                        <button type="button" onClick={() => setB2bCart({ ...b2bCart, [p.id]: q + 1 })}>+</button>
                      </div>
                    )}
                  </div>
                );
              })}
          </main>
        )}

        {activeTab === 'b2bCart' && (() => {
          const entries = Object.entries(b2bCart || {});
          const b2bSubtotal = entries.reduce((sum, [id, qty]) => {
            const p = products.find((x) => x.id === id);
            if (!p) return sum;
            const rate = isWholesale ? p.farmerDirectPrice || p.retailPrice : p.wholesalePrice || p.retailPrice;
            return sum + Number(rate || 0) * Number(qty || 0);
          }, 0);

          return (
            <main className="p-4 space-y-3 text-xs">
              <div className="flex items-center space-x-2">
                <button type="button" onClick={() => setActiveTab('browse')} className="p-2 rounded-full bg-white shadow-sm">
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <h2 className="text-base font-extrabold text-slate-900">Stock Purchase Cart ({shopCartCount})</h2>
              </div>

              {entries.length === 0 ? (
                <div className="bg-white rounded-3xl p-6 text-center text-slate-500 font-bold">
                  Your purchase cart is empty.
                </div>
              ) : (
                <>
                  {entries.map(([id, qty]) => {
                    const p = products.find((x) => x.id === id);
                    if (!p) return null;
                    const rate = isWholesale ? p.farmerDirectPrice || p.retailPrice : p.wholesalePrice || p.retailPrice;
                    return (
                      <div key={id} className="bg-white rounded-2xl p-3 border border-slate-100 flex justify-between items-center">
                        <div>
                          <p className="font-extrabold text-slate-900">{p.nameEn}</p>
                          <p className="text-[10px] text-slate-500">{qty} × ₹{rate} = ₹{qty * rate}</p>
                        </div>
                        <span className="font-extrabold text-[#15803D]">₹{qty * rate}</span>
                      </div>
                    );
                  })}
                  <div className="bg-white rounded-2xl p-3.5 border border-emerald-200 flex justify-between font-extrabold text-sm">
                    <span>Total Amount</span>
                    <span className="text-[#15803D]">₹{b2bSubtotal}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const itemsArr = entries
                        .map(([id, qty]) => {
                          const p = products.find((x) => x.id === id);
                          if (!p) return null;
                          const rate = isWholesale ? p.farmerDirectPrice || p.retailPrice : p.wholesalePrice || p.retailPrice;
                          return {
                            id: p.id,
                            name: p.nameEn,
                            unit: p.unit || 'Kg',
                            qty: Number(qty) || 1,
                            price: Number(rate || 0),
                            img: p.img,
                            sellerId: p.farmerId || null,
                            sellerName: p.farmerName || 'Rythu Basket Hub, Nellore',
                            sellerLat: Number(p.sellerLat) || 14.445,
                            sellerLng: Number(p.sellerLng) || 79.985,
                            postedByRole: p.postedByRole || 'farmer',
                          };
                        })
                        .filter(Boolean);

                      const ordId = 'B2B' + Math.floor(123450 + Math.random() * 800000);
                      const newOrd = {
                        id: ordId,
                        buyerId: currentUser.id,
                        buyerRole: currentUser.role,
                        buyerName: currentUser.name,
                        buyerMobile: currentUser.mobile,
                        buyerEmail: currentUser.email,
                        buyerAddress: currentUser.address || 'Nellore, Andhra Pradesh',
                        items: itemsArr,
                        pickupStops: buildPickupStopsFromItems(itemsArr),
                        total: b2bSubtotal,
                        status: 'Order Placed',
                        createdAt: Date.now(),
                        date: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                      };
                      setOrders((prev) => [newOrd, ...prev]);
                      setDoc(doc(db, 'orders', newOrd.id), newOrd).catch(() => {});
                      setB2bCart({});
                      setActiveTab('orders');
                      notify(`Stock Order #${newOrd.id} placed!`);
                    }}
                    className="w-full bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow-md text-sm"
                  >
                    Place Stock Order (₹{b2bSubtotal}) →
                  </button>
                </>
              )}
            </main>
          );
        })()}

        {activeTab === 'orders' && (
          <main className="p-4 space-y-3 text-xs">
            <h2 className="text-base font-extrabold">{shopRoleTitle} Orders ({myDeliveredShopOrders.length} Delivered)</h2>
            {renderBroadcastOrderAlertsAndPickupTracking()}
            {orders
              .filter(
                (o) =>
                  doesOrderMatchCustomer(o, currentUser) ||
                  doesOrderMatchSeller(o, currentUser) ||
                  (o.pickupStops || []).some((st) => st.sellerRole === currentUser.role)
              )
              .slice(0, 20)
              .map((ord) => (
                <div key={ord.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 space-y-1">
                  <div className="flex justify-between font-extrabold">
                    <span>Order #{ord.id} • {ord.buyerName}</span>
                    <span className={ord.status === 'Not Delivered' ? 'text-rose-700' : 'text-[#15803D]'}>{ord.status}</span>
                  </div>
                  {ord.status === 'Not Delivered' && (
                    <p className="text-[10px] font-extrabold text-rose-700">
                      Returned to Seller • Reason: {ord.notDeliveredReason || 'Not Delivered'}
                    </p>
                  )}
                  <p className="text-[11px] font-bold text-slate-600">
                    {(ord.items || []).map((i) => `${i.qty} ${i.unit || 'Kg'} ${i.name}`).join(', ')}
                  </p>
                  <p className="font-extrabold text-[#15803D]">Total: ₹{ord.total} • {formatOrderDateLabel(ord)}</p>
                </div>
              ))}
          </main>
        )}

        {activeTab === 'marketRates' && (
          <main className="p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between bg-white p-3.5 rounded-2xl border border-orange-200">
              <div>
                <h2 className="text-sm font-extrabold text-[#EA580C]">Today's Live Nellore APMC Market Rates</h2>
                <p className="text-[10px] text-slate-500 font-bold">Source: Data.gov.in / Agmarknet APMC Feed</p>
              </div>
              <button
                type="button"
                onClick={refreshLiveNelloreMandiRates}
                className="bg-orange-50 text-[#EA580C] p-2 rounded-xl border border-orange-200"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
            {marketRates.map((mr) => (
              <div key={mr.id} className="bg-white rounded-2xl p-3.5 shadow-sm flex justify-between items-center">
                <div>
                  <span className="font-extrabold text-slate-900">{mr.cropEn} • {mr.cropTe}</span>
                  <p className="text-[10px] text-slate-400 font-bold">{mr.mandi}</p>
                </div>
                <div className="text-right">
                  <span className="font-extrabold text-[#15803D] text-sm">₹{mr.modalKg}/Kg</span>
                  <p className="text-[10px] text-slate-500">Min ₹{mr.minKg} • Max ₹{mr.maxKg}</p>
                </div>
              </div>
            ))}
          </main>
        )}

        {activeTab === 'earnings' && (() => {
          const myPayouts = payoutRecords.filter((pr) => doesPayoutMatchUser(pr, currentUser));
          const myStatements = broadcastOffers.filter(
            (bo) => bo.targetUserId === currentUser.id && bo.category === 'seller_statement'
          );
          const totalPayoutReceived = myPayouts.reduce((s, p) => s + Number(p.netPaidAmount || 0), 0);
          const getShopOrderEarn = (ord) => {
            const myStop = (ord.pickupStops || []).find(
              (st) => st.acceptedByUserId === currentUser.id || st.sellerId === currentUser.id
            );
            return Number(myStop?.stopSubtotal || ord.total || 0);
          };
          const totalEarnedAll = myDeliveredShopOrders.reduce((s, o) => s + getShopOrderEarn(o), 0);
          const pendingWithdraw = Math.max(0, totalEarnedAll - totalPayoutReceived);
          const settledOrderIds = new Set(myPayouts.flatMap((py) => py.orderIds || []));
          const pendingOrdersList = myDeliveredShopOrders.filter((o) => !settledOrderIds.has(o.id));
          const activeLedgerTab = ledgerFilter === 'settled' ? 'settled' : ledgerFilter === 'orders' ? 'orders' : 'pending';

          return (
            <main className="p-4 text-xs space-y-3.5">
              <div className="flex items-center space-x-2.5">
                <button type="button" onClick={() => setActiveTab('home')} className="p-2 rounded-full bg-white shadow-sm border border-slate-100">
                  <ArrowLeft className="h-4 w-4 text-slate-800" />
                </button>
                <h2 className="text-base font-extrabold text-slate-900">Payments & Earnings</h2>
              </div>

              <div className="bg-gradient-to-r from-[#0F5132] to-[#16A34A] text-white rounded-3xl p-4 shadow-md space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] text-emerald-100 font-bold">Net Payable Balance</p>
                    <h3 className="text-2xl font-extrabold mt-0.5">₹{pendingWithdraw}</h3>
                  </div>
                  <span className="bg-white/15 text-[#FDE047] text-[10px] font-extrabold px-3 py-1 rounded-full">
                    Today: ₹{shopTodaysEarnings}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1 text-center">
                  <div className="bg-white/15 rounded-2xl p-2.5">
                    <span className="text-[9px] text-emerald-100 block">Gross Earned</span>
                    <strong className="text-xs font-extrabold">₹{totalEarnedAll}</strong>
                  </div>
                  <div className="bg-white/15 rounded-2xl p-2.5">
                    <span className="text-[9px] text-emerald-100 block">Paid Out</span>
                    <strong className="text-xs font-extrabold">₹{totalPayoutReceived}</strong>
                  </div>
                </div>
              </div>

              {pendingWithdraw > 0 && (
                <button
                  type="button"
                  onClick={async () => {
                    const reqId = 'wreq_' + Date.now();
                    const reqObj = {
                      id: reqId,
                      category: 'seller_withdrawal_request',
                      tag: `${currentUser.role.toUpperCase()} WITHDRAWAL • ₹${pendingWithdraw}`,
                      targetUserId: null,
                      message: `${currentUser.role === 'wholesale' ? 'Wholesaler' : 'Retailer'} ${currentUser.name} (+91 ${currentUser.mobile}) requested bank payout of ₹${pendingWithdraw} (${myDeliveredShopOrders.length} orders).`,
                      createdAt: Date.now(),
                      date: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
                    };
                    setBroadcastOffers((prev) => [reqObj, ...prev]);
                    await setDoc(doc(db, 'broadcastOffers', reqId), reqObj).catch(() => {});
                    notify(`Withdrawal request for ₹${pendingWithdraw} sent to Admin!`);
                  }}
                  className="w-full bg-[#15803D] hover:bg-[#0F5132] text-white font-extrabold py-3.5 rounded-2xl shadow-md text-xs"
                >
                  Request Bank Withdrawal (₹{pendingWithdraw}) →
                </button>
              )}

              <div className="bg-white rounded-3xl p-3 shadow-sm border border-slate-100 space-y-2.5">
                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2">
                  <Search className="h-3.5 w-3.5 text-slate-400 mr-2" />
                  <input
                    type="text"
                    value={ledgerSearch}
                    onChange={(e) => setLedgerSearch(e.target.value)}
                    placeholder="Search Order ID, Payout ID, Customer..."
                    className="w-full bg-transparent text-[11px] font-bold focus:outline-none"
                  />
                  {ledgerSearch && (
                    <button type="button" onClick={() => setLedgerSearch('')} className="text-slate-400 font-extrabold">✕</button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'pending', label: `Pending Payments (₹${pendingWithdraw})` },
                    { id: 'settled', label: `Settled (${myPayouts.length})` },
                    { id: 'orders', label: `Orders (${myDeliveredShopOrders.length})` },
                  ].map((tabOpt) => (
                    <button
                      key={tabOpt.id}
                      type="button"
                      onClick={() => setLedgerFilter(tabOpt.id)}
                      className={`py-2 px-1 rounded-xl font-extrabold text-[10px] transition ${
                        activeLedgerTab === tabOpt.id
                          ? 'bg-[#15803D] text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {tabOpt.label}
                    </button>
                  ))}
                </div>
              </div>

              {activeLedgerTab === 'pending' && (
                <div className="space-y-2">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold text-[#0F5132]">Pending Settlement from Admin</p>
                      <p className="text-base font-extrabold text-[#15803D]">₹{pendingWithdraw}</p>
                    </div>
                    <span className="text-[10px] font-extrabold bg-white text-[#15803D] px-2.5 py-1 rounded-full border border-emerald-200">
                      {pendingWithdraw > 0 ? 'Awaiting Admin Payout' : 'All Settled ✓'}
                    </span>
                  </div>

                  {pendingWithdraw > 0 && pendingOrdersList.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="font-extrabold text-slate-900 px-1">Unsettled Delivered Orders ({pendingOrdersList.length})</h3>
                      {pendingOrdersList
                        .filter((ord) => {
                          const q = ledgerSearch.trim().toLowerCase();
                          if (!q) return true;
                          return (
                            (ord.id || '').toLowerCase().includes(q) ||
                            (ord.buyerName || '').toLowerCase().includes(q) ||
                            formatOrderDateLabel(ord).toLowerCase().includes(q)
                          );
                        })
                        .map((ord) => (
                          <div key={ord.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex justify-between items-center">
                            <div>
                              <p className="font-extrabold text-slate-900">#{ord.id} • {ord.buyerName}</p>
                              <p className="text-[10px] text-slate-500">{formatOrderDateLabel(ord)}</p>
                            </div>
                            <span className="font-extrabold text-amber-700 text-sm">₹{getShopOrderEarn(ord)}</span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}

              {activeLedgerTab === 'settled' && (
                <div className="space-y-2">
                  <h3 className="font-extrabold text-slate-900 px-1">Admin Settled Payments ({myPayouts.length})</h3>
                  {myPayouts.length === 0 ? (
                    <div className="bg-white rounded-3xl p-5 text-center text-slate-400 font-bold border border-slate-100">
                      No payouts settled by Admin yet.
                    </div>
                  ) : (
                    myPayouts
                      .filter((py) => {
                        const q = ledgerSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          (py.id || '').toLowerCase().includes(q) ||
                          (py.paidDateStr || '').toLowerCase().includes(q) ||
                          (py.bankOrUpiMasked || '').toLowerCase().includes(q)
                        );
                      })
                      .map((py) => {
                        const matchingStmt = myStatements.find((st) => st.statementData?.payoutId === py.id);
                        return (
                          <div key={py.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-emerald-200 space-y-2">
                            <div className="flex justify-between items-center">
                              <div>
                                <p className="font-extrabold text-slate-900">{py.id}</p>
                                <p className="text-[10px] text-slate-500 font-semibold">{py.paidDateStr} • {py.bankOrUpiMasked}</p>
                              </div>
                              <span className="font-extrabold text-[#15803D] text-sm">+₹{py.netPaidAmount}</span>
                            </div>
                            {matchingStmt?.statementData && (
                              <button
                                type="button"
                                onClick={() => setSharedSellerStatementData(matchingStmt.statementData)}
                                className="w-full bg-[#0F5132] text-[#FDE047] font-extrabold py-1.5 rounded-xl text-[10px]"
                              >
                                📄 View / Save Statement PDF
                              </button>
                            )}
                          </div>
                        );
                      })
                  )}
                </div>
              )}

              {activeLedgerTab === 'orders' && (
                <div className="space-y-2">
                  <h3 className="font-extrabold text-slate-900 px-1">Order Earnings ({myDeliveredShopOrders.length})</h3>
                  {myDeliveredShopOrders.length === 0 ? (
                    <div className="bg-white rounded-3xl p-5 text-center text-slate-400 font-bold border border-slate-100">
                      No completed orders yet.
                    </div>
                  ) : (
                    myDeliveredShopOrders
                      .filter((ord) => {
                        const q = ledgerSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          (ord.id || '').toLowerCase().includes(q) ||
                          (ord.buyerName || '').toLowerCase().includes(q) ||
                          formatOrderDateLabel(ord).toLowerCase().includes(q)
                        );
                      })
                      .map((ord) => (
                        <div key={ord.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex justify-between items-center">
                          <div>
                            <p className="font-extrabold text-slate-900">#{ord.id} • {ord.buyerName}</p>
                            <p className="text-[10px] text-slate-500">{formatOrderDateLabel(ord)}</p>
                          </div>
                          <div className="text-right space-y-1">
                            <span className="font-extrabold text-[#15803D] text-sm block">+₹{getShopOrderEarn(ord)}</span>
                            <button
                              type="button"
                              onClick={() => openOrderInvoiceReceipt(ord)}
                              className="text-[9px] font-extrabold text-[#0F5132] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded"
                            >
                              📄 Receipt
                            </button>
                          </div>
                        </div>
                      ))
                  )}
                </div>
              )}
            </main>
          );
        })()}

        {activeTab === 'profile' && renderSharedProfileTab()}

        {renderSellerAiAssistantWidget()}

        <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur border-t border-emerald-100 px-2 py-2 flex justify-around items-center z-40 shadow-[0_-4px_16px_rgba(15,81,50,0.08)]">
          {[
            { id: 'home', icon: Home, label: 'Home' },
            { id: 'browse', icon: Grid, label: 'Buy' },
            { id: 'b2bCart', icon: ShoppingCart, label: `Cart (${shopCartCount})` },
            { id: 'sellStock', icon: Plus, label: 'Sell' },
            { id: 'orders', icon: ClipboardList, label: 'Orders' },
            { id: 'profile', icon: User, label: 'Profile' },
          ].map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`rb-pill-tab ${isActive ? 'rb-pill-active' : ''}`}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                <span className="rb-pill-label">{t.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    );
  }

  // 6. DELIVERY PARTNER PORTAL (V136 — Reference UI & Full 8-Stage GPS Workflow)
  // =========================================================================
  if (currentUser.role === 'delivery') {
    const isTe = lang === 'te';

    const availOrders = orders.filter((o) => {
      if (
        o.status === 'Delivered' ||
        o.status === 'Delivery Completed' ||
        o.status === 'Not Delivered' ||
        o.status === 'Order Rejected' ||
        o.status === 'Cancelled by Customer'
      ) {
        return false;
      }
      if (
        [
          'Preparing',
          'Order Accepted',
          'Delivery Partner Assigned',
          'Partner Assigned',
          'Navigating to Pickup',
          'Reached Pickup',
          'Order Picked Up',
          'Navigating to Customer',
          'Reached Customer',
          'Out for Delivery',
        ].includes(o.status)
      ) {
        return true;
      }
      const stops = o.pickupStops || [];
      const hasSellerAcceptance =
        stops.some((s) => s.stopStatus === 'Accepted') ||
        ['Order Partially Accepted', 'Order Fully Accepted'].includes(o.status);
      return hasSellerAcceptance;
    });

    const delivOrders = orders.filter(
      (o) =>
        (o.status === 'Delivered' || o.status === 'Delivery Completed') &&
        (!o.driverMobile ||
          String(o.driverMobile).replace(/\D/g, '') === String(currentUser.mobile || '').replace(/\D/g, '') ||
          String(o.driverName || '').trim().toLowerCase() === String(currentUser.name || '').trim().toLowerCase())
    );
    const weeklyCompleted = currentUser.weeklyOrders || delivOrders.length;

    const nowDate = new Date();
    const todayStr = nowDate.toDateString();
    const weekAgoTs = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const monthAgoTs = Date.now() - 30 * 24 * 60 * 60 * 1000;

    const myDeliveredRiderOrders = delivOrders;

    const riderTodaysOrders = myDeliveredRiderOrders.filter(
      (o) => new Date(o.deliveredAt || o.createdAt || Date.now()).toDateString() === todayStr
    );
    const riderTodaysEarnings = riderTodaysOrders.reduce(
      (s, o) => s + Number(o.totalRiderPayout || calculateRiderDistanceFee(o.distanceKm || 2.4)),
      0
    );
    const riderTotalDistanceKm = myDeliveredRiderOrders
      .reduce((s, o) => s + Number(o.distanceKm || 2.4), 0)
      .toFixed(1);

    const myRiderPayoutRecords = payoutRecords.filter(
      (pr) => pr.sellerId === currentUser.id || pr.sellerMobile === currentUser.mobile
    );
    const riderGrossCodCashCollected = myDeliveredRiderOrders
      .filter((o) => {
        const pm = (o.paymentMethod || o.payMode || '').toString().toLowerCase();
        return (pm === 'cod' || pm.includes('cash')) && o.collectionMethod !== 'qr';
      })
      .reduce((s, o) => s + Number(o.total || 0), 0);
    const riderCodCashAlreadySettled = myRiderPayoutRecords.reduce(
      (s, pr) => s + Number(pr.codCashDeducted || 0),
      0
    );
    const riderCodCashInHand = Math.max(0, riderGrossCodCashCollected - riderCodCashAlreadySettled);

    // Helper: Get fresh live GPS coordinates with graceful fallback on denial/timeout
    const getFreshRiderGps = () =>
      new Promise((resolve) => {
        const fallbackLat = liveGpsLocation?.lat || currentUser.lat || mapPinCoords.lat || 14.4426;
        const fallbackLng = liveGpsLocation?.lng || currentUser.lng || mapPinCoords.lng || 79.9865;
        if (!navigator.geolocation) {
          resolve({ lat: fallbackLat, lng: fallbackLng, live: false });
          return;
        }
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const lat = Number(pos.coords.latitude.toFixed(6));
            const lng = Number(pos.coords.longitude.toFixed(6));
            setLiveGpsLocation((prev) => ({
              ...(prev || { id: 'live_gps', tag: 'Current GPS (Live)' }),
              lat,
              lng,
            }));
            resolve({ lat, lng, live: true });
          },
          () => {
            notify(
              isTe
                ? 'GPS అనుమతి నిరాకరించబడింది లేదా సిగ్నల్ లేదు — సేవ్ చేసిన లొకేషన్ ఉపయోగించబడుతోంది.'
                : 'GPS unavailable or denied — using last known rider location.'
            );
            resolve({ lat: fallbackLat, lng: fallbackLng, live: false });
          },
          { enableHighAccuracy: true, timeout: 6000, maximumAge: 5000 }
        );
      });

    // Helper: Parse village/mandal from address string or seller user record
    const extractVillageMandal = (addrText = '', userMatch = null) => {
      if (userMatch?.village || userMatch?.mandal) {
        return [userMatch.village, userMatch.mandal].filter(Boolean).join(', ');
      }
      const parts = String(addrText || '')
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);
      if (parts.length >= 2) return `${parts[parts.length - 2]}, ${parts[parts.length - 1]}`;
      return parts[0] || 'Nellore District';
    };

    // 8-Stage Delivery Status Workflow Progression
    const WORKFLOW_STAGES = [
      'New Order',
      'Order Accepted',
      'Navigating to Pickup',
      'Reached Pickup',
      'Order Picked Up',
      'Navigating to Customer',
      'Reached Customer',
      'Delivery Completed',
    ];

    const getNormalizedWorkflowStage = (ord) => {
      if (!ord) return 'New Order';
      if (ord.deliveryWorkflowStage && WORKFLOW_STAGES.includes(ord.deliveryWorkflowStage)) {
        return ord.deliveryWorkflowStage;
      }
      if (ord.status === 'Delivered' || ord.status === 'Delivery Completed') return 'Delivery Completed';
      if (ord.status === 'Reached Customer') return 'Reached Customer';
      if (ord.status === 'Out for Delivery' || ord.status === 'Navigating to Customer') return 'Navigating to Customer';
      if (ord.status === 'Order Picked Up') return 'Order Picked Up';
      if (ord.status === 'Reached Pickup') return 'Reached Pickup';
      if (ord.status === 'Navigating to Pickup') return 'Navigating to Pickup';
      if (
        confirmedOrderIds.includes(ord.id) ||
        Boolean(ord.driverMobile) ||
        ['Delivery Partner Assigned', 'Partner Assigned', 'Order Accepted'].includes(ord.status)
      ) {
        return 'Order Accepted';
      }
      return 'New Order';
    };

    const isPickupConfirmedForOrder = (ord) => {
      const stg = getNormalizedWorkflowStage(ord);
      if (['Order Picked Up', 'Navigating to Customer', 'Reached Customer', 'Delivery Completed'].includes(stg)) {
        return true;
      }
      const stops = ord?.pickupStops || [];
      return stops.length > 0 && stops.filter((s) => s.stopStatus === 'Accepted').every((s) => s.pickedUp);
    };

    const updateOrderWorkflowStage = async (ord, nextStage, extraPatch = {}) => {
      const statusMap = {
        'Order Accepted': 'Order Accepted',
        'Navigating to Pickup': 'Navigating to Pickup',
        'Reached Pickup': 'Reached Pickup',
        'Order Picked Up': 'Order Picked Up',
        'Navigating to Customer': 'Out for Delivery',
        'Reached Customer': 'Reached Customer',
        'Delivery Completed': 'Delivered',
      };
      const mappedStatus = extraPatch.status || statusMap[nextStage] || ord.status;
      const patch = {
        deliveryWorkflowStage: nextStage,
        status: mappedStatus,
        driverName: currentUser.name,
        driverMobile: currentUser.mobile,
        driverUpdatedAt: Date.now(),
        ...extraPatch,
      };
      setOrders((prev) => prev.map((o) => (o.id === ord.id ? { ...o, ...patch } : o)));
      await updateDoc(doc(db, 'orders', ord.id), patch).catch(() => {});
    };

    const handleMarkOrderPickedUp = async (ord, stopIdx = 0) => {
      const stops = [...(ord.pickupStops || [])];
      if (stops[stopIdx]) {
        stops[stopIdx] = { ...stops[stopIdx], pickedUp: true };
      }
      const acceptedStops = stops.filter((s) => s.stopStatus === 'Accepted');
      const allAcceptedPicked =
        acceptedStops.length > 0
          ? acceptedStops.every((s) => s.pickedUp)
          : stops.every((s) => s.pickedUp);

      const nextStage = allAcceptedPicked ? 'Order Picked Up' : 'Navigating to Pickup';
      const nextStatus = allAcceptedPicked ? 'Order Picked Up' : 'Navigating to Pickup';

      await updateOrderWorkflowStage(ord, nextStage, {
        pickupStops: stops,
        status: nextStatus,
        pickedUpAt: Date.now(),
      });

      await notifyCustomerOrderStage(
        ord,
        'Order Picked Up',
        `Order #${ord.id} has been collected from ${stops[stopIdx]?.sellerName || 'the store'} by ${currentUser.name}.`
      );
      await notifySellersOrderStage(
        ord,
        'Order Picked Up',
        `Order #${ord.id} picked up by ${currentUser.name}.`
      );
      notify(isTe ? `ఆర్డర్ #${ord.id} పికప్ నిర్ధారించబడింది!` : `Order #${ord.id} Pickup Confirmed!`);
    };

    const requiresB2bDeliveryOtp = (ord) =>
      ['wholesale', 'retail'].includes((ord?.buyerRole || '').toLowerCase()) || Boolean(ord?.b2bOtp);

    const verifyB2bDeliveryOtp = (ord) => {
      if (!requiresB2bDeliveryOtp(ord)) return true;
      const expectedOtp = String(ord?.b2bOtp || '').trim();
      const enteredOtp = String(riderOtpInputs[ord.id] || '').trim();
      if (!enteredOtp || enteredOtp !== expectedOtp) {
        notify(
          isTe
            ? `${ord.buyerName} వద్ద ఉన్న 4-అంకెల OTP నమోదు చేయండి!`
            : `Enter valid 4-digit Delivery OTP from ${ord.buyerName} before confirming delivery!`
        );
        return false;
      }
      return true;
    };

    const handleCompleteDelivery = async (ord, collectionMethod = 'prepaid') => {
      if (!isPickupConfirmedForOrder(ord)) {
        notify(
          isTe
            ? 'ముందుగా పికప్ నిర్ధారించండి (Confirm Order Pickup)!'
            : 'Please confirm Order Pickup before confirming Delivery!'
        );
        return false;
      }
      if (!verifyB2bDeliveryOtp(ord)) return false;

      const stopsCount = (ord.pickupStops || []).length || 1;
      const baseFee = ord.riderBaseFee || calculateRiderDistanceFee(ord.distanceKm || 2.4);
      const multiBonus = ord.riderMultiStopBonus ?? Math.max(0, stopsCount - 1) * 15;
      const totalEarned = baseFee + multiBonus;
      const deliveredTs = Date.now();

      setProducts((prev) =>
        prev.map((p) => {
          const orderedItem = ord.items.find((it) => it.id === p.id);
          if (!orderedItem) return p;
          return { ...p, stockKg: Math.max(0, p.stockKg - orderedItem.qty) };
        })
      );

      await updateOrderWorkflowStage(ord, 'Delivery Completed', {
        status: 'Delivered',
        paymentStatus: 'PAID',
        collectionMethod,
        deliveredAt: deliveredTs,
      });

      const stops = ord.pickupStops || [];
      for (const st of stops) {
        const targetSellerId = st.acceptedByUserId || st.sellerId;
        if (targetSellerId) {
          const sellerUser = users.find((u) => u.id === targetSellerId);
          if (sellerUser) {
            const sellerNewWallet = Number(sellerUser.wallet || 0) + Number(st.stopSubtotal || ord.total || 0);
            updateDoc(doc(db, 'users', sellerUser.id), { wallet: sellerNewWallet }).catch(() => {});
          }
        }
      }

      const nextRiderWallet = (currentUser.wallet || 0) + totalEarned;
      setCurrentUser({
        ...currentUser,
        wallet: nextRiderWallet,
        weeklyOrders: weeklyCompleted + 1,
      });
      await updateDoc(doc(db, 'users', currentUser.id), {
        wallet: nextRiderWallet,
        weeklyOrders: weeklyCompleted + 1,
      }).catch(() => {});

      await notifyCustomerOrderStage(
        ord,
        'Delivery Completed',
        `Order #${ord.id} Delivered Fresh! Thank you for shopping with Rythu Basket.`
      );
      await notifySellersOrderStage(
        ord,
        'Delivery Completed',
        `Order #${ord.id} delivered by ${currentUser.name}.`
      );

      sendAutomaticInvoiceEmail(ord);
      setDeliverySuccessData({
        orderId: ord.id,
        earned: totalEarned,
        buyerName: ord.buyerName,
      });
      setDeliverySubScreen('deliverySuccess');
      return true;
    };

    const isCodOrder = (ord) => {
      const pm = (ord?.paymentMethod || ord?.payMode || '').toString().toLowerCase();
      return pm === 'cod' || pm.includes('cash') || ord?.paymentStatus === 'COD_PENDING';
    };

    const appQrPayload = encodeURIComponent(
      `upi://pay?pa=${encodeURIComponent(merchantUpiId)}&pn=${encodeURIComponent('Rythu Basket Nellore')}&cu=INR`
    );
    const appQrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${appQrPayload}`;

    // Resolve active selected order for Order Details / On The Way / New Order Popup
    const activeOrderObj =
      orders.find((o) => o.id === selectedDeliveryOrderId) ||
      availOrders[0] ||
      null;

    const unacceptedNewOrders = availOrders.filter(
      (o) => getNormalizedWorkflowStage(o) === 'New Order'
    );

    // Helper to extract rich Pickup & Drop details for any order
    const getOrderLocationDetails = (ord) => {
      const stops = ord?.pickupStops || [];
      const primaryStop =
        stops.find((s) => s.stopStatus === 'Accepted' && !s.pickedUp) ||
        stops[0] ||
        {};
      const sellerUser = users.find(
        (u) => u.id === (primaryStop.acceptedByUserId || primaryStop.sellerId || ord?.sellerId)
      );
      const buyerUser = users.find((u) => u.id === ord?.buyerId);

      const pickupShopName =
        primaryStop.sellerName ||
        ord?.sellerName ||
        sellerUser?.name ||
        'Rythu Basket Partner Store';
      const pickupPersonName =
        primaryStop.acceptedByUserName ||
        sellerUser?.ownerName ||
        sellerUser?.name ||
        pickupShopName;
      const pickupMobile =
        primaryStop.sellerMobile ||
        sellerUser?.mobile ||
        '8328261103';
      const pickupLat = Number(primaryStop.sellerLat || ord?.sellerLat || sellerUser?.lat) || 14.4498;
      const pickupLng = Number(primaryStop.sellerLng || ord?.sellerLng || sellerUser?.lng) || 79.9882;
      const pickupFullAddress =
        primaryStop.sellerAddress ||
        sellerUser?.address ||
        ord?.sellerAddress ||
        'Nellore District, Andhra Pradesh';
      const pickupVillageMandal = extractVillageMandal(pickupFullAddress, sellerUser);

      const riderLat = liveGpsLocation?.lat || ord?.driverLat || currentUser.lat || mapPinCoords.lat || 14.4380;
      const riderLng = liveGpsLocation?.lng || ord?.driverLng || currentUser.lng || mapPinCoords.lng || 79.9810;

      const distRiderToPickupKm = calculateAccurateDistanceKm(
        riderLat,
        riderLng,
        pickupLat,
        pickupLng
      );

      const dropCustomerName = ord?.buyerName || buyerUser?.name || 'Customer';
      const dropCustomerMobile = ord?.buyerMobile || buyerUser?.mobile || '';
      const dropLat = Number(ord?.buyerLat || buyerUser?.lat) || 14.4345;
      const dropLng = Number(ord?.buyerLng || buyerUser?.lng) || 79.9781;
      const dropFullAddress =
        ord?.buyerAddress ||
        buyerUser?.address ||
        'Nellore, Andhra Pradesh';
      const dropVillageMandal = extractVillageMandal(dropFullAddress, buyerUser);

      const distPickupToDropKm = calculateAccurateDistanceKm(
        pickupLat,
        pickupLng,
        dropLat,
        dropLng
      );
      const distRiderToDropKm = calculateAccurateDistanceKm(
        riderLat,
        riderLng,
        dropLat,
        dropLng
      );

      const pickupEta = getTrafficAndDeliveryEta(distRiderToPickupKm, 'Partner Assigned');
      const deliveryEta = getTrafficAndDeliveryEta(distRiderToDropKm, 'Out for Delivery');

      return {
        stops,
        primaryStop,
        pickupShopName,
        pickupPersonName,
        pickupMobile,
        pickupLat,
        pickupLng,
        pickupFullAddress,
        pickupVillageMandal,
        distRiderToPickupKm,
        pickupEta,
        dropCustomerName,
        dropCustomerMobile,
        dropLat,
        dropLng,
        dropFullAddress,
        dropVillageMandal,
        distPickupToDropKm,
        distRiderToDropKm,
        deliveryEta,
        riderLat,
        riderLng,
      };
    };

    // Launch Google Maps Directions & Navigation
    const handleLaunchRouteToPickup = async (ord) => {
      const gps = await getFreshRiderGps();
      const loc = getOrderLocationDetails(ord);
      const gMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${gps.lat},${gps.lng}&destination=${loc.pickupLat},${loc.pickupLng}&travelmode=driving`;

      await updateOrderWorkflowStage(ord, 'Navigating to Pickup', {
        driverLat: gps.lat,
        driverLng: gps.lng,
        driverCoords: `${gps.lat}, ${gps.lng}`,
      });

      setSelectedDeliveryOrderId(ord.id);
      setDeliverySubScreen('onTheWay');
      window.open(gMapsUrl, '_blank', 'noopener,noreferrer');
      notify(
        isTe
          ? `పికప్ రూట్ ప్రారంభమైంది (${loc.distRiderToPickupKm} km • ~${loc.pickupEta.etaMinutes} నిమిషాలు)`
          : `Navigating to Pickup (${loc.distRiderToPickupKm} km • ~${loc.pickupEta.etaMinutes} mins)`
      );
    };

    const handleLaunchRouteToDelivery = async (ord) => {
      if (!isPickupConfirmedForOrder(ord)) {
        notify(
          isTe
            ? 'ముందుగా పికప్ నిర్ధారించండి! ఆ తర్వాతే డెలివరీ రూట్ ఓపెన్ అవుతుంది.'
            : 'Confirm Order Pickup first before navigating to Delivery!'
        );
        return;
      }
      const gps = await getFreshRiderGps();
      const loc = getOrderLocationDetails(ord);
      const gMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${gps.lat},${gps.lng}&destination=${loc.dropLat},${loc.dropLng}&travelmode=driving`;

      await updateOrderWorkflowStage(ord, 'Navigating to Customer', {
        status: 'Out for Delivery',
        driverLat: gps.lat,
        driverLng: gps.lng,
        driverCoords: `${gps.lat}, ${gps.lng}`,
      });

      await notifyCustomerOrderStage(
        ord,
        'Out for Delivery',
        `Order #${ord.id} is Out for Delivery! Arriving in ~${loc.deliveryEta.etaMinutes} mins (${loc.distRiderToDropKm} km).`
      );

      setSelectedDeliveryOrderId(ord.id);
      setDeliverySubScreen('onTheWay');
      window.open(gMapsUrl, '_blank', 'noopener,noreferrer');
      notify(
        isTe
          ? `డెలివరీ రూట్ ప్రారంభమైంది (${loc.distRiderToDropKm} km • ~${loc.deliveryEta.etaMinutes} నిమిషాలు)`
          : `Navigating to Customer (${loc.distRiderToDropKm} km • ~${loc.deliveryEta.etaMinutes} mins)`
      );
    };

    // =====================================================================
    // SCREEN A: NEW ORDER AVAILABLE! (GREEN FULL-SCREEN ALERT CARD)
    // =====================================================================
    if (deliverySubScreen === 'newOrderModal' && unacceptedNewOrders.length > 0) {
      const newOrd =
        unacceptedNewOrders.find((o) => o.id === selectedDeliveryOrderId) ||
        unacceptedNewOrders[0];
      const loc = getOrderLocationDetails(newOrd);
      const earnAmt = newOrd.totalRiderPayout || calculateRiderDistanceFee(newOrd.distanceKm || 2.4);

      return (
        <div style={fontStyle} className="min-h-screen bg-gradient-to-b from-[#0B4F24] via-[#126E33] to-[#0B4F24] max-w-md mx-auto text-white p-5 flex flex-col justify-between shadow-2xl">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setDeliverySubScreen('dashboard')}
              className="h-9 w-9 rounded-full bg-white/15 flex items-center justify-center"
            >
              <ArrowLeft className="h-5 w-5 text-white" />
            </button>
            <span className="bg-[#FDE047] text-slate-900 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase">
              {isTe ? 'కొత్త ఆర్డర్ • NEW ORDER' : 'STAGE 1 • NEW ORDER'}
            </span>
          </div>

          <div className="text-center space-y-2 my-3">
            <div className="relative inline-flex items-center justify-center h-16 w-16 rounded-full bg-white/15 border border-white/25 mx-auto animate-bounce">
              <Bell className="h-8 w-8 text-[#FDE047]" />
              <span className="absolute -top-1 -right-1 h-6 w-6 rounded-full bg-rose-600 text-white text-xs font-extrabold flex items-center justify-center border-2 border-white">
                {unacceptedNewOrders.length}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              {isTe ? 'కొత్త ఆర్డర్ సిద్ధంగా ఉంది!' : 'New Order Available!'}
            </h1>
            <p className="text-xs text-emerald-100 font-semibold">
              Order #{newOrd.id} • {(newOrd.buyerRole || 'Customer').toUpperCase()}
            </p>
          </div>

          <div className="bg-white text-slate-900 rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="text-center border-b border-slate-100 pb-3">
              <span className="text-[11px] font-extrabold uppercase text-[#15803D] tracking-wide">
                {newOrd.isFoodOrder ? 'Food Delivery Order' : 'Grocery & Farm Order'}
              </span>
              <h2 className="text-3xl font-black text-slate-900 mt-1">₹{newOrd.total}</h2>
              <span className="inline-block mt-1 bg-emerald-50 text-[#15803D] font-extrabold text-[11px] px-3 py-0.5 rounded-full">
                {isTe ? `మీ సంపాదన: ₹${earnAmt}` : `Your Delivery Earning: ₹${earnAmt}`}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-start space-x-2.5">
                <MapPin className="h-4 w-4 text-rose-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-extrabold text-slate-900">{loc.pickupShopName}</p>
                  <p className="text-[11px] text-slate-500">{loc.pickupVillageMandal}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2.5">
                <Navigation className="h-4 w-4 text-[#15803D] flex-shrink-0" />
                <p className="font-extrabold text-slate-800">
                  {loc.distRiderToPickupKm} km to Pickup • {loc.distPickupToDropKm} km to Drop
                </p>
              </div>
              <div className="flex items-center space-x-2.5">
                <ClipboardList className="h-4 w-4 text-amber-600 flex-shrink-0" />
                <p className="font-bold text-slate-600">
                  Deliver in ~{loc.pickupEta.etaMinutes + loc.deliveryEta.etaMinutes} mins
                </p>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={async () => {
                  const gps = await getFreshRiderGps();
                  setConfirmedOrderIds((prev) => [...new Set([...prev, newOrd.id])]);
                  await updateOrderWorkflowStage(newOrd, 'Order Accepted', {
                    status: 'Order Accepted',
                    driverLat: gps.lat,
                    driverLng: gps.lng,
                  });
                  setSelectedDeliveryOrderId(newOrd.id);
                  setDeliverySubScreen('orderDetails');
                  notify(
                    isTe
                      ? `ఆర్డర్ #${newOrd.id} అంగీకరించబడింది!`
                      : `Order #${newOrd.id} Accepted! Open Pickup & Drop details.`
                  );
                }}
                className="w-full bg-[#15803D] hover:bg-[#0F5132] text-white font-extrabold py-3.5 rounded-2xl shadow-lg text-sm"
              >
                {isTe ? '✓ ఆర్డర్ అంగీకరించండి (Accept Order)' : '✓ Accept Order'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setDeliverySubScreen('dashboard');
                  notify('Skipped order alert');
                }}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold py-3 rounded-2xl text-xs"
              >
                {isTe ? 'తిరస్కరించండి (Reject)' : 'Reject'}
              </button>
            </div>
          </div>

          <div className="h-2" />
        </div>
      );
    }

    // =====================================================================
    // SCREEN B: ORDER DETAILS SCREEN (TWO SEPARATE LOCATION CARDS + ROUTE BUTTONS)
    // =====================================================================
    if (deliverySubScreen === 'orderDetails' && activeOrderObj) {
      const ord = activeOrderObj;
      const loc = getOrderLocationDetails(ord);
      const stage = getNormalizedWorkflowStage(ord);
      const pickupConfirmed = isPickupConfirmedForOrder(ord);
      const stageIdx = WORKFLOW_STAGES.indexOf(stage);
      const isMarkedNotDelivered = ord.status === 'Not Delivered';
      const codOrder = isCodOrder(ord);
      const collectAmt = Number(ord.total || 0);
      const notDeliveredReasons = [
        'Customer Not Available',
        'Customer Not Responding',
        'Wrong / Incomplete Address',
        'Customer Refused to Accept Order',
        'Customer Requested Reschedule / Later Delivery',
        'Phone Switched Off / Unreachable',
      ];

      return (
        <div style={fontStyle} className="min-h-screen bg-[#F5F7F5] max-w-md mx-auto relative pb-28 text-slate-800 shadow-2xl">

          {/* Header */}
          <header className="bg-white px-4 py-3.5 flex items-center justify-between border-b border-slate-100 sticky top-0 z-30">
            <button
              type="button"
              onClick={() => setDeliverySubScreen('dashboard')}
              className="h-9 w-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-800"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <h1 className="text-base font-extrabold text-slate-900">
              {isTe ? 'ఆర్డర్ వివరాలు • Order Details' : 'Order Details'}
            </h1>
            <a
              href="tel:8328261103"
              className="h-9 w-9 rounded-full bg-emerald-50 text-[#15803D] flex items-center justify-center"
              title="Support"
            >
              <Phone className="h-4 w-4" />
            </a>
          </header>

          <main className="p-4 space-y-3.5 text-xs">
            {/* Order ID Pill & 8-Stage Status Progress */}
            <div className="bg-white rounded-3xl p-3.5 shadow-sm border border-emerald-100 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="bg-emerald-100 text-[#0F5132] font-extrabold px-3.5 py-1 rounded-full text-xs">
                  Order #{ord.id}
                </span>
                <span className="bg-amber-50 text-amber-800 border border-amber-200 font-extrabold px-2.5 py-1 rounded-full text-[10px]">
                  {stage}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1 text-[9px] font-extrabold text-center">
                {[
                  { label: '1. Accepted', active: stageIdx >= 1 },
                  { label: '2. Pickup', active: stageIdx >= 4 },
                  { label: '3. On Way', active: stageIdx >= 5 },
                  { label: '4. Delivered', active: stageIdx >= 7 },
                ].map((step) => (
                  <div
                    key={step.label}
                    className={`py-1 px-1 rounded-lg ${                      step.active ? 'bg-[#15803D] text-white' : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {step.label}
                  </div>
                ))}
              </div>
            </div>

            {/* CARD 1: PICKUP LOCATION CARD */}
            <div className="bg-white rounded-3xl p-4 shadow-sm border-2 border-emerald-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="h-9 w-9 rounded-2xl bg-emerald-100 text-[#15803D] flex items-center justify-center">
                    <Store className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#15803D] block">
                      {isTe ? 'పికప్ లొకేషన్ • PICKUP LOCATION' : 'PICKUP LOCATION'}
                    </span>
                    <h2 className="text-sm font-extrabold text-slate-900">{loc.pickupShopName}</h2>
                  </div>
                </div>
                <span className="bg-emerald-50 text-[#15803D] font-extrabold text-[10px] px-2.5 py-1 rounded-full">
                  📍 {loc.distRiderToPickupKm} km
                </span>
              </div>

              <div className="bg-slate-50 rounded-2xl p-3 space-y-1.5 text-[11px]">
                <p className="text-slate-700">
                  <span className="text-slate-400 font-bold">{isTe ? 'పికప్ వ్యక్తి:' : 'Pickup Person:'}</span>{' '}
                  <strong className="text-slate-900">{loc.pickupPersonName}</strong>
                </p>
                <p className="text-slate-700 flex items-start space-x-1">
                  <MapPin className="h-3.5 w-3.5 text-[#15803D] flex-shrink-0 mt-0.5" />
                  <span>
                    <strong>{loc.pickupFullAddress}</strong>
                  </span>
                </p>
                <p className="text-slate-700">
                  <span className="text-slate-400 font-bold">{isTe ? 'గ్రామం / మండలం:' : 'Village / Mandal:'}</span>{' '}
                  <strong className="text-slate-900">{loc.pickupVillageMandal}</strong>
                </p>
                <p className="text-[#15803D] font-extrabold">
                  {isTe
                    ? `మీ ప్రస్తుత లొకేషన్ నుండి దూరం: ${loc.distRiderToPickupKm} km (~${loc.pickupEta.etaMinutes} నిమిషాలు)`
                    : `Distance from your location: ${loc.distRiderToPickupKm} km (~${loc.pickupEta.etaMinutes} mins)`}
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <a
                  href={`tel:${loc.pickupMobile}`}
                  className="flex-1 bg-emerald-50 hover:bg-emerald-100 text-[#15803D] border border-emerald-200 font-extrabold py-2.5 px-3 rounded-2xl flex items-center justify-center space-x-1.5"
                >
                  <Phone className="h-4 w-4" />
                  <span>{isTe ? 'షాప్‌కు కాల్ చేయండి' : 'Contact Shop'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDeliveryOrderId(ord.id);
                    setDeliverySubScreen('onTheWay');
                  }}
                  className="bg-slate-900 text-white font-extrabold py-2.5 px-3 rounded-2xl text-[11px]"
                >
                  {isTe ? 'లైవ్ మ్యాప్' : 'Live Map'}
                </button>
              </div>

              {/* Prominent GREEN Button: ROUTE TO PICKUP */}
              <button
                type="button"
                onClick={() => handleLaunchRouteToPickup(ord)}
                className="w-full bg-[#15803D] hover:bg-[#0F5132] text-white font-extrabold py-3.5 px-4 rounded-2xl shadow-lg text-sm flex items-center justify-center space-x-2"
              >
                <MapPin className="h-5 w-5 text-[#FDE047]" />
                <span>{isTe ? '📍 పికప్‌కు రూట్ (ROUTE TO PICKUP)' : '📍 ROUTE TO PICKUP'}</span>
              </button>

              {/* Pickup Workflow Action Buttons */}
              {!pickupConfirmed ? (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    disabled={stage === 'Reached Pickup'}
                    onClick={async () => {
                      await updateOrderWorkflowStage(ord, 'Reached Pickup');
                      notify(isTe ? 'పికప్ లొకేషన్‌కు చేరుకున్నారు!' : 'Marked: I Have Reached Pickup');
                    }}
                    className={`py-2.5 px-2 rounded-xl font-extrabold text-[11px] border ${                      stage === 'Reached Pickup'
                        ? 'bg-amber-100 text-amber-900 border-amber-300'
                        : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {stage === 'Reached Pickup'
                      ? '✓ Reached Pickup'
                      : isTe
                      ? 'పికప్‌కు చేరుకున్నాను'
                      : 'I Have Reached Pickup'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const nextStopIdx = Math.max(0, (ord.pickupStops || []).findIndex((s) => s.stopStatus === 'Accepted' && !s.pickedUp));
                      handleMarkOrderPickedUp(ord, nextStopIdx);
                    }}
                    className="bg-[#FDE047] hover:bg-amber-300 text-slate-900 font-extrabold py-2.5 px-2 rounded-xl shadow text-[11px]"
                  >
                    {isTe ? '✓ ఆర్డర్ పికప్ నిర్ధారించు' : '✓ Confirm Order Pickup'}
                  </button>
                </div>
              ) : (
                <div className="bg-emerald-100 text-[#0F5132] font-extrabold py-2.5 px-3 rounded-xl text-center text-xs">
                  ✓ {isTe ? 'ఆర్డర్ పికప్ పూర్తయింది (Order Picked Up)' : 'Order Picked Up Confirmed'}
                </div>
              )}
            </div>

            {/* CARD 2: DROP LOCATION CARD */}
            <div className="bg-white rounded-3xl p-4 shadow-sm border-2 border-rose-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="h-9 w-9 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
                    <Home className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-rose-600 block">
                      {isTe ? 'డ్రాప్ లొకేషన్ • DROP LOCATION' : 'DROP LOCATION'}
                    </span>
                    <h2 className="text-sm font-extrabold text-slate-900">{loc.dropCustomerName}</h2>
                  </div>
                </div>
                <span className="bg-rose-50 text-rose-700 font-extrabold text-[10px] px-2.5 py-1 rounded-full">
                  📍 {loc.distPickupToDropKm} km
                </span>
              </div>

              <div className="bg-slate-50 rounded-2xl p-3 space-y-1.5 text-[11px]">
                <p className="text-slate-700">
                  <span className="text-slate-400 font-bold">{isTe ? 'కస్టమర్ మొబైల్:' : 'Customer Mobile:'}</span>{' '}
                  <strong className="text-slate-900">+91 {loc.dropCustomerMobile}</strong>
                </p>
                <p className="text-slate-700 flex items-start space-x-1">
                  <MapPin className="h-3.5 w-3.5 text-rose-600 flex-shrink-0 mt-0.5" />
                  <span>
                    <strong>{loc.dropFullAddress}</strong>
                  </span>
                </p>
                <p className="text-slate-700">
                  <span className="text-slate-400 font-bold">{isTe ? 'గ్రామం / మండలం:' : 'Village / Mandal:'}</span>{' '}
                  <strong className="text-slate-900">{loc.dropVillageMandal}</strong>
                </p>
                <p className="text-rose-700 font-extrabold">
                  {isTe
                    ? `పికప్ నుండి దూరం: ${loc.distPickupToDropKm} km (~${loc.deliveryEta.etaMinutes} నిమిషాలు)`
                    : `Distance from pickup location: ${loc.distPickupToDropKm} km (~${loc.deliveryEta.etaMinutes} mins)`}
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <a
                  href={`tel:${loc.dropCustomerMobile}`}
                  className="flex-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-extrabold py-2.5 px-3 rounded-2xl flex items-center justify-center space-x-1.5"
                >
                  <Phone className="h-4 w-4" />
                  <span>{isTe ? 'కస్టమర్‌కు కాల్ చేయండి' : 'Call Customer'}</span>
                </a>
                <a
                  href={`sms:${loc.dropCustomerMobile}`}
                  className="bg-slate-100 text-slate-800 font-extrabold py-2.5 px-3 rounded-2xl flex items-center justify-center"
                  title="Message Customer"
                >
                  <MessageSquare className="h-4 w-4" />
                </a>
              </div>

              {/* Prominent RED Button: ROUTE TO DELIVERY */}
              <button
                type="button"
                disabled={!pickupConfirmed}
                onClick={() => handleLaunchRouteToDelivery(ord)}
                className={`w-full font-extrabold py-3.5 px-4 rounded-2xl shadow-lg text-sm flex items-center justify-center space-x-2 ${                  pickupConfirmed
                    ? 'bg-[#DC2626] hover:bg-red-700 text-white'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <MapPin className="h-5 w-5" />
                <span>
                  {isTe ? '📍 డెలివరీకి రూట్ (ROUTE TO DELIVERY)' : '📍 ROUTE TO DELIVERY'}
                </span>
              </button>

              {!pickupConfirmed && (
                <p className="text-[10px] font-bold text-amber-700 text-center">
                  {isTe
                    ? '* ముందుగా పికప్ నిర్ధారించిన తర్వాతే డెలివరీ రూట్ ఎనేబుల్ అవుతుంది.'
                    : '* Confirm Order Pickup above to unlock Route to Delivery & Delivery confirmation.'}
                </p>
              )}

              {/* Customer Arrival & Delivery Confirmation Controls */}
              {pickupConfirmed && !isMarkedNotDelivered && (
                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    disabled={stage === 'Reached Customer'}
                    onClick={async () => {
                      await updateOrderWorkflowStage(ord, 'Reached Customer');
                      notify(
                        isTe
                          ? 'కస్టమర్ లొకేషన్‌కు చేరుకున్నారు!'
                          : 'Marked: I Have Reached Customer Location'
                      );
                    }}
                    className={`w-full py-2.5 px-3 rounded-xl font-extrabold text-xs border ${                      stage === 'Reached Customer'
                        ? 'bg-emerald-100 text-[#0F5132] border-emerald-300'
                        : 'bg-slate-900 text-white border-slate-900'
                    }`}
                  >
                    {stage === 'Reached Customer'
                      ? '✓ Reached Customer Location'
                      : isTe
                      ? 'కస్టమర్ లొకేషన్‌కు చేరుకున్నాను'
                      : 'I Have Reached Customer Location'}
                  </button>

                  {requiresB2bDeliveryOtp(ord) && (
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
                      placeholder="Enter 4-Digit Buyer OTP *"
                      className="w-full bg-white border-2 border-sky-400 rounded-xl py-2.5 text-center text-base font-extrabold tracking-[0.45em]"
                    />
                  )}

                  {codOrder ? (
                    <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3 space-y-2">
                      <p className="text-[11px] font-extrabold text-amber-950">
                        COD Collect Amount: ₹{collectAmt}
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => handleCompleteDelivery(ord, 'cash')}
                          className="bg-[#15803D] text-white font-extrabold py-2.5 rounded-xl text-[11px]"
                        >
                          Confirm Delivery (Cash)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOrders((prev) =>
                              prev.map((o) =>
                                o.id === ord.id ? { ...o, qrModalOpen: !o.qrModalOpen } : o
                              )
                            );
                          }}
                          className="bg-slate-900 text-[#FDE047] font-extrabold py-2.5 rounded-xl text-[11px]"
                        >
                          {ord.qrModalOpen ? 'Hide QR' : 'Show QR'}
                        </button>
                      </div>
                      {ord.qrModalOpen && (
                        <div className="bg-white p-2.5 rounded-xl text-center space-y-1.5 border">
                          <img src={appQrImageUrl} alt="QR" className="h-32 w-32 mx-auto" />
                          <button
                            type="button"
                            onClick={() => handleCompleteDelivery(ord, 'qr')}
                            className="w-full bg-[#15803D] text-white font-extrabold py-2 rounded-lg text-[11px]"
                          >
                            ✓ QR Paid — Confirm Delivery
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleCompleteDelivery(ord, 'prepaid')}
                      className="w-full bg-[#15803D] hover:bg-[#0F5132] text-white font-extrabold py-3.5 rounded-2xl shadow-md text-sm"
                    >
                      {isTe
                        ? `✓ డెలివరీ పూర్తి చేయండి (Confirm Delivery • Earn ₹${ord.totalRiderPayout || calculateRiderDistanceFee(ord.distanceKm || 2.4)})`
                        : `✓ Confirm Delivery (Earn ₹${ord.totalRiderPayout || calculateRiderDistanceFee(ord.distanceKm || 2.4)})`}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Order Items Card */}
            <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-slate-900 text-xs">
                  Order Items ({(ord.items || []).length})
                </h3>
                <span className="font-extrabold text-[#15803D] text-sm">
                  Total: ₹{ord.total}
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {(ord.items || []).map((it, idx) => (
                  <div key={idx} className="py-2 flex items-center justify-between">
                    <div className="flex items-center space-x-2.5">
                      <img
                        src={it.img || 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=100&q=80'}
                        alt={it.name}
                        className="h-9 w-9 rounded-xl object-cover bg-slate-50"
                      />
                      <div>
                        <p className="font-extrabold text-slate-900">{it.name}</p>
                        <p className="text-[10px] text-slate-500">
                          Qty: {it.qty} {it.unit || 'Kg'}
                        </p>
                      </div>
                    </div>
                    <span className="font-extrabold text-slate-800">
                      ₹{Number(it.price || 0) * Number(it.qty || 1)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Not Delivered Option */}
            {pickupConfirmed && !isMarkedNotDelivered && (
              <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-3 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setOrders((prev) =>
                      prev.map((o) =>
                        o.id === ord.id
                          ? {
                              ...o,
                              notDeliveredOpen: !o.notDeliveredOpen,
                              notDeliveredReason: o.notDeliveredReason || notDeliveredReasons[0],
                            }
                          : o
                      )
                    );
                  }}
                  className="w-full bg-rose-600 text-white font-extrabold py-2.5 rounded-xl text-xs"
                >
                  ✕ Not Delivered
                </button>
                {ord.notDeliveredOpen && (
                  <div className="bg-white p-2.5 rounded-xl border border-rose-200 space-y-2">
                    <select
                      value={ord.notDeliveredReason || notDeliveredReasons[0]}
                      onChange={(e) => {
                        const val = e.target.value;
                        setOrders((prev) =>
                          prev.map((o) => (o.id === ord.id ? { ...o, notDeliveredReason: val } : o))
                        );
                      }}
                      className="w-full bg-slate-50 border rounded-xl px-2.5 py-2 font-bold text-xs"
                    >
                      {notDeliveredReasons.map((rOpt) => (
                        <option key={rOpt} value={rOpt}>
                          {rOpt}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={async () => {
                        const chosenReason = ord.notDeliveredReason || notDeliveredReasons[0];
                        await updateOrderWorkflowStage(ord, 'New Order', {
                          status: 'Not Delivered',
                          notDeliveredReason: chosenReason,
                          notDeliveredOpen: false,
                          handedBackToSeller: true,
                        });
                        setDeliverySubScreen('dashboard');
                        notify(`Marked Not Delivered: ${chosenReason}`);
                      }}
                      className="w-full bg-slate-900 text-white font-extrabold py-2 rounded-xl text-[11px]"
                    >
                      Submit Not Delivered Reason
                    </button>
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      );
    }

    // =====================================================================
    // SCREEN C: ON THE WAY — LIVE NAVIGATION INTERFACE
    // =====================================================================
    if (deliverySubScreen === 'onTheWay' && activeOrderObj) {
      const ord = activeOrderObj;
      const loc = getOrderLocationDetails(ord);
      const pickupConfirmed = isPickupConfirmedForOrder(ord);
      const stage = getNormalizedWorkflowStage(ord);
      const headingToPickup = !pickupConfirmed;

      const activeDistKm = headingToPickup ? loc.distRiderToPickupKm : loc.distRiderToDropKm;
      const activeEtaMins = headingToPickup ? loc.pickupEta.etaMinutes : loc.deliveryEta.etaMinutes;
      const activeGoogleNavUrl = headingToPickup
        ? `https://www.google.com/maps/dir/?api=1&origin=${loc.riderLat},${loc.riderLng}&destination=${loc.pickupLat},${loc.pickupLng}&travelmode=driving`
        : `https://www.google.com/maps/dir/?api=1&origin=${loc.riderLat},${loc.riderLng}&destination=${loc.dropLat},${loc.dropLng}&travelmode=driving`;

      return (
        <div style={fontStyle} className="min-h-screen bg-[#F5F7F5] max-w-md mx-auto relative pb-24 text-slate-800 shadow-2xl">

          <header className="bg-white px-4 py-3.5 flex items-center justify-between border-b border-slate-100 sticky top-0 z-30">
            <button
              type="button"
              onClick={() => setDeliverySubScreen('orderDetails')}
              className="h-9 w-9 rounded-full bg-slate-100 flex items-center justify-center"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="text-center">
              <h1 className="text-base font-extrabold text-slate-900">
                {isTe ? 'మార్గంలో ఉన్నారు • On the Way' : 'On the Way'}
              </h1>
              <p className="text-[10px] font-bold text-[#15803D]">{stage}</p>
            </div>
            <a
              href="tel:8328261103"
              className="h-9 w-9 rounded-full bg-emerald-50 text-[#15803D] flex items-center justify-center"
            >
              <Phone className="h-4 w-4" />
            </a>
          </header>

          <main className="p-4 space-y-3.5 text-xs">
            {/* Floating Distance & ETA Callout Pill + Live Map */}
            <div className="relative">
              <div className="mb-2 bg-white border-2 border-[#15803D] rounded-2xl px-4 py-2.5 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-extrabold uppercase text-slate-400 block">
                    {headingToPickup
                      ? isTe
                        ? 'పికప్ దూరం & సమయం'
                        : 'Remaining to Pickup'
                      : isTe
                      ? 'కస్టమర్ దూరం & సమయం'
                      : 'Remaining to Customer'}
                  </span>
                  <span className="text-base font-black text-slate-900">
                    {activeDistKm} km • ≈ {activeEtaMins} mins
                  </span>
                </div>
                <a
                  href={activeGoogleNavUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`${                    headingToPickup ? 'bg-[#15803D]' : 'bg-[#DC2626]'
                  } text-white font-extrabold px-3.5 py-2.5 rounded-xl shadow flex items-center space-x-1.5 text-xs`}
                >
                  <Navigation className="h-4 w-4" />
                  <span>{isTe ? 'Google Maps నావిగేషన్' : 'Navigate'}</span>
                </a>
              </div>

              <LiveScooterMap
                trackingMode="delivery_active"
                showRouteAction={true}
                isHeadingToPickup={headingToPickup}
                lat={loc.riderLat}
                lng={loc.riderLng}
                title={`On the Way #${ord.id}`}
                height={250}
                orderObj={{
                  ...ord,
                  driverLat: loc.riderLat,
                  driverLng: loc.riderLng,
                  sellerLat: loc.pickupLat,
                  sellerLng: loc.pickupLng,
                  buyerLat: loc.dropLat,
                  buyerLng: loc.dropLng,
                }}
                routeUrl={activeGoogleNavUrl}
                badgeText={
                  headingToPickup
                    ? `🏪 Pickup: ${loc.distRiderToPickupKm} km • ~${loc.pickupEta.etaMinutes} min`
                    : `🏠 Drop: ${loc.distRiderToDropKm} km • ~${loc.deliveryEta.etaMinutes} min`
                }
              />
            </div>

            {/* 3-Node Delivery Progress Indicator (Picked Up -> On the Way -> Arriving Soon) */}
            <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className="h-10 w-10 rounded-full bg-emerald-100 text-[#15803D] flex items-center justify-center font-extrabold">
                    <User className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block">
                      {headingToPickup ? 'Pickup Store' : 'Customer'}
                    </span>
                    <p className="font-extrabold text-slate-900 text-sm">
                      {headingToPickup ? loc.pickupShopName : loc.dropCustomerName}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-extrabold text-slate-500">Order #{ord.id}</span>
              </div>

              {/* Contact Buttons: Shop & Customer */}
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={`tel:${loc.pickupMobile}`}
                  className="bg-emerald-50 text-[#15803D] border border-emerald-200 font-extrabold py-2.5 px-3 rounded-xl flex items-center justify-center space-x-1.5 text-[11px]"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>{isTe ? 'షాప్ కాంటాక్ట్' : 'Contact Shop'}</span>
                </a>
                <a
                  href={`tel:${loc.dropCustomerMobile}`}
                  className="bg-rose-50 text-rose-700 border border-rose-200 font-extrabold py-2.5 px-3 rounded-xl flex items-center justify-center space-x-1.5 text-[11px]"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>{isTe ? 'కస్టమర్ కాంటాక్ట్' : 'Call Customer'}</span>
                </a>
              </div>

              {/* Progress Bar */}
              <div className="pt-1">
                <div className="flex items-center justify-between text-[10px] font-extrabold">
                  <div className="flex flex-col items-center">
                    <span
                      className={`h-6 w-6 rounded-full flex items-center justify-center mb-1 ${                        pickupConfirmed ? 'bg-[#15803D] text-white' : 'bg-amber-500 text-white'
                      }`}
                    >
                      ✓
                    </span>
                    <span className="text-slate-800">Picked Up</span>
                  </div>
                  <div className={`flex-1 h-1 mx-2 rounded ${pickupConfirmed ? 'bg-[#15803D]' : 'bg-slate-200'}`} />
                  <div className="flex flex-col items-center">
                    <span
                      className={`h-6 w-6 rounded-full flex items-center justify-center mb-1 ${                        pickupConfirmed ? 'bg-[#15803D] text-white' : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      🛵
                    </span>
                    <span className="text-slate-800">On the Way</span>
                  </div>
                  <div
                    className={`flex-1 h-1 mx-2 rounded ${                      stage === 'Reached Customer' || stage === 'Delivery Completed'
                        ? 'bg-[#15803D]'
                        : 'bg-slate-200'
                    }`}
                  />
                  <div className="flex flex-col items-center">
                    <span
                      className={`h-6 w-6 rounded-full flex items-center justify-center mb-1 ${                        stage === 'Reached Customer' || stage === 'Delivery Completed'
                          ? 'bg-[#15803D] text-white'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      🏠
                    </span>
                    <span className="text-slate-800">Arriving Soon</span>
                  </div>
                </div>
              </div>

              {/* Quick Stage Action Button on Map Screen */}
              {headingToPickup ? (
                <button
                  type="button"
                  onClick={() => handleMarkOrderPickedUp(ord, 0)}
                  className="w-full bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow text-xs"
                >
                  {isTe ? '✓ ఆర్డర్ పికప్ నిర్ధారించండి (Confirm Order Pickup)' : '✓ Confirm Order Pickup'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setDeliverySubScreen('orderDetails')}
                  className="w-full bg-[#DC2626] text-white font-extrabold py-3.5 rounded-2xl shadow text-xs"
                >
                  {isTe
                    ? '📍 డెలివరీ పూర్తి చేయడానికి వివరాలు తెరవండి'
                    : '📍 Proceed to Confirm Delivery'}
                </button>
              )}
            </div>
          </main>
        </div>
      );
    }

    // =====================================================================
    // SCREEN D: DELIVERY SUCCESSFUL! CELEBRATION SCREEN
    // =====================================================================
    if (deliverySubScreen === 'deliverySuccess' && deliverySuccessData) {
      return (
        <div style={fontStyle} className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-emerald-50 max-w-md mx-auto p-6 flex flex-col items-center justify-between text-center shadow-2xl">
          <div className="h-4" />
          <div className="space-y-4 w-full">
            <div className="h-24 w-24 rounded-full bg-[#15803D] text-white flex items-center justify-center mx-auto shadow-xl ring-8 ring-emerald-100">
              <Check className="h-12 w-12 stroke-[3]" />
            </div>
            <h1 className="text-2xl font-black text-slate-900">
              {isTe ? 'డెలివరీ విజయవంతమైంది!' : 'Delivery Successful!'}
            </h1>
            <p className="text-xs font-bold text-slate-500">
              {isTe
                ? `అద్భుతం! మీరు ఆర్డర్ #${deliverySuccessData.orderId} సమయానికి డెలివరీ చేశారు.`
                : `Great Job! You delivered Order #${deliverySuccessData.orderId} on time.`}
            </p>

            <div className="bg-emerald-100/80 border border-emerald-300 rounded-3xl p-4 max-w-xs mx-auto">
              <span className="text-[11px] font-extrabold text-[#0F5132] block">
                {isTe ? 'సంపాదించిన మొత్తం • Earnings Earned' : 'Earnings Earned'}
              </span>
              <span className="text-3xl font-black text-[#15803D] mt-1 block">
                ₹{deliverySuccessData.earned}
              </span>
            </div>

            <div className="space-y-2.5 pt-2 max-w-xs mx-auto">
              <button
                type="button"
                onClick={() => {
                  setDeliverySuccessData(null);
                  setDeliverySubScreen('dashboard');
                  setActiveTab('home');
                }}
                className="w-full bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow-md text-sm"
              >
                {isTe ? 'హోమ్‌కు తిరిగి వెళ్ళండి (Back to Home)' : 'Back to Home'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setDeliverySuccessData(null);
                  setDeliverySubScreen('dashboard');
                  setActiveTab('earnings');
                }}
                className="w-full bg-white border-2 border-[#15803D] text-[#15803D] font-extrabold py-3 rounded-2xl text-xs"
              >
                {isTe ? 'సంపాదన చూడండి (View Earnings)' : 'View Earnings'}
              </button>
            </div>
          </div>

          <img
            src={DELIVERY_HERO_IMG}
            alt="Rythu Basket Rider"
            className="h-32 w-full object-cover rounded-3xl border border-emerald-200 shadow-sm mt-4"
          />
        </div>
      );
    }

    // =====================================================================
    // MAIN DELIVERY PARTNER SHELL (HOME / MY ORDERS / EARNINGS / PROFILE)
    // =====================================================================
    return (
      <div style={fontStyle} className="min-h-screen bg-[#F5F7F5] max-w-md mx-auto relative pb-24 text-slate-800 shadow-2xl">
        <WelcomeSmileModal />

        {/* Premium Rythu Basket Header */}
        <header className="bg-white px-4 py-3 flex items-center justify-between border-b border-slate-100 sticky top-0 z-30">
          <div className="flex items-center space-x-2.5">
            <img
              src="/icon-512.png"
              alt="Rythu Basket"
              className="h-10 w-10 rounded-full border-2 border-[#15803D] object-cover"
            />
            <div>
              <h1 className="text-base font-extrabold text-[#15803D] leading-tight">
                Rythu Basket
              </h1>
              <p className="text-[10px] font-bold text-slate-500">Fresh • Healthy • Local</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => setLang(lang === 'te' ? 'en' : 'te')}
              className="bg-emerald-50 text-[#15803D] px-2.5 py-1 rounded-full text-[10px] font-extrabold border border-emerald-200"
            >
              {isTe ? 'EN' : 'తెలుగు'}
            </button>
            <button
              type="button"
              onClick={() => {
                if (unacceptedNewOrders.length > 0) {
                  setSelectedDeliveryOrderId(unacceptedNewOrders[0].id);
                  setDeliverySubScreen('newOrderModal');
                } else {
                  notify(isTe ? 'కొత్త ఆర్డర్లు లేవు' : 'No new order alerts right now');
                }
              }}
              className="relative h-9 w-9 rounded-full bg-slate-100 flex items-center justify-center"
            >
              <Bell className="h-4 w-4 text-slate-800" />
              {unacceptedNewOrders.length > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center">
                  {unacceptedNewOrders.length}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* TAB 1: HOME DASHBOARD */}
        {activeTab === 'home' && (
          <main className="p-4 space-y-4 text-xs">
            {renderRoleGifBanner()}

            {/* Green Hero Welcome Card */}
            <div className="bg-gradient-to-r from-[#0E5A2B] via-[#15803D] to-[#22C55E] text-white rounded-3xl p-4 shadow-lg flex items-center justify-between overflow-hidden relative">
              <div className="space-y-1.5 max-w-[60%]">
                <span className="bg-white/20 text-[#FDE047] text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase">
                  {currentUser.name} 🛵
                </span>
                <h2 className="text-lg font-extrabold leading-tight">
                  {isTe ? 'స్వాగతం డెలివరీ పార్ట్‌నర్!' : 'Welcome Delivery Partner!'}
                </h2>
                <p className="text-[11px] text-emerald-100">
                  {isTe ? 'సంతోషాన్ని డెలివరీ చేద్దాం...' : "Let's deliver happiness..."}
                </p>
                <p className="text-[10px] text-[#FDE047] font-bold flex items-center space-x-1 pt-0.5">
                  <MapPin className="h-3 w-3 flex-shrink-0" />
                  <span className="truncate">{currentUser.address || 'Nellore'}</span>
                </p>
              </div>
              <img
                src={DELIVERY_HERO_IMG}
                alt="Rider"
                className="h-24 w-24 rounded-2xl object-cover border-2 border-white/40 shadow-md flex-shrink-0"
              />
            </div>

            {/* Online / Offline Toggle Row */}
            <div className="bg-white rounded-2xl px-4 py-3 shadow-sm border border-slate-100 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span
                  className={`h-3 w-3 rounded-full ${                    isRiderOnline ? 'bg-[#15803D] animate-pulse' : 'bg-slate-400'
                  }`}
                />
                <span className="font-extrabold text-sm text-slate-900">
                  {isRiderOnline
                    ? isTe
                      ? 'ఆన్‌లైన్ (Online)'
                      : 'Online'
                    : isTe
                    ? 'ఆఫ్‌లైన్ (Offline)'
                    : 'Offline'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsRiderOnline(!isRiderOnline);
                  notify(
                    !isRiderOnline
                      ? isTe
                        ? 'మీరు ఇప్పుడు ఆన్‌లైన్‌లో ఉన్నారు!'
                        : 'You are now ONLINE!'
                      : isTe
                      ? 'మీరు ఆఫ్‌లైన్‌లోకి వెళ్లారు'
                      : 'You are now OFFLINE'
                  );
                }}
                className={`w-12 h-6 rounded-full p-0.5 transition flex items-center ${                  isRiderOnline ? 'bg-[#15803D] justify-end' : 'bg-slate-300 justify-start'
                }`}
              >
                <span className="h-5 w-5 rounded-full bg-white shadow" />
              </button>
            </div>

            {/* 2x2 Metrics Grid (Today Orders, Today Earnings, Total Distance, Rating) */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center space-x-3">
                <div className="h-10 w-10 rounded-xl bg-emerald-50 text-[#15803D] flex items-center justify-center flex-shrink-0">
                  <ShoppingCart className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400">
                    {isTe ? 'నేటి ఆర్డర్లు' : 'Today Orders'}
                  </p>
                  <p className="text-lg font-extrabold text-slate-900">{riderTodaysOrders.length}</p>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center space-x-3">
                <div className="h-10 w-10 rounded-xl bg-emerald-50 text-[#15803D] flex items-center justify-center flex-shrink-0">
                  <Wallet className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400">
                    {isTe ? 'నేటి సంపాదన' : 'Today Earnings'}
                  </p>
                  <p className="text-lg font-extrabold text-[#15803D]">₹{riderTodaysEarnings}</p>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center space-x-3">
                <div className="h-10 w-10 rounded-xl bg-emerald-50 text-[#15803D] flex items-center justify-center flex-shrink-0">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400">
                    {isTe ? 'మొత్తం దూరం' : 'Total Distance'}
                  </p>
                  <p className="text-lg font-extrabold text-slate-900">{riderTotalDistanceKm} km</p>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center space-x-3">
                <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400">
                    {isTe ? 'రేటింగ్' : 'Rating'}
                  </p>
                  <p className="text-lg font-extrabold text-slate-900">4.9 ★</p>
                </div>
              </div>
            </div>

            {/* New Order Alert Banner if available */}
            {unacceptedNewOrders.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSelectedDeliveryOrderId(unacceptedNewOrders[0].id);
                  setDeliverySubScreen('newOrderModal');
                }}
                className="w-full bg-amber-50 border-2 border-amber-400 rounded-2xl p-3.5 flex items-center justify-between shadow-sm animate-pulse"
              >
                <div className="flex items-center space-x-2.5 text-left">
                  <Bell className="h-5 w-5 text-amber-600 flex-shrink-0" />
                  <div>
                    <p className="font-extrabold text-amber-950 text-xs">
                      {unacceptedNewOrders.length} New Order Available!
                    </p>
                    <p className="text-[10px] font-bold text-amber-800">
                      Tap to inspect & Accept Order #{unacceptedNewOrders[0].id}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-amber-700" />
              </button>
            )}

            {/* Primary Green CTA: View New Orders */}
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className="w-full bg-gradient-to-r from-[#0F5132] to-[#15803D] text-white font-extrabold py-4 px-5 rounded-full shadow-lg flex items-center justify-between text-sm"
            >
              <span>
                {isTe
                  ? `కొత్త ఆర్డర్లు చూడండి (${availOrders.length})`
                  : `View New Orders (${availOrders.length})`}
              </span>
              <ChevronRight className="h-5 w-5" />
            </button>

            {/* Quick Active Order Card on Home if any */}
            {availOrders.length > 0 && (() => {
              const topOrd = availOrders[0];
              const loc = getOrderLocationDetails(topOrd);
              const stage = getNormalizedWorkflowStage(topOrd);
              return (
                <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold bg-emerald-50 text-[#15803D] px-2.5 py-0.5 rounded-full">
                      ACTIVE • #{topOrd.id}
                    </span>
                    <span className="text-[10px] font-extrabold text-amber-700">{stage}</span>
                  </div>
                  <p className="font-extrabold text-slate-900">
                    {loc.pickupShopName} → {loc.dropCustomerName}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Pickup: {loc.distRiderToPickupKm} km • Drop: {loc.distPickupToDropKm} km • Earn ₹
                    {topOrd.totalRiderPayout || calculateRiderDistanceFee(topOrd.distanceKm || 2.4)}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDeliveryOrderId(topOrd.id);
                      setDeliverySubScreen('orderDetails');
                    }}
                    className="w-full bg-[#15803D] text-white font-extrabold py-2.5 rounded-xl text-xs"
                  >
                    {isTe ? 'ఆర్డర్ వివరాలు & రూట్ తెరవండి →' : 'Open Order Details & Routes →'}
                  </button>
                </div>
              );
            })()}
          </main>
        )}

        {/* TAB 2: MY ORDERS (ACTIVE & COMPLETED LIST -> OPENS ORDER DETAILS SCREEN) */}
        {activeTab === 'orders' && (
          <main className="p-4 space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDelivFilter('available')}
                className={`py-2.5 rounded-2xl font-extrabold border ${                  delivFilter === 'available'
                    ? 'bg-[#15803D] text-white border-[#15803D] shadow'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                {isTe ? `యాక్టివ్ ఆర్డర్లు (${availOrders.length})` : `Active Orders (${availOrders.length})`}
              </button>
              <button
                type="button"
                onClick={() => setDelivFilter('completed')}
                className={`py-2.5 rounded-2xl font-extrabold border ${                  delivFilter === 'completed'
                    ? 'bg-[#15803D] text-white border-[#15803D] shadow'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                {isTe ? `పూర్తయినవి (${delivOrders.length})` : `Completed (${delivOrders.length})`}
              </button>
            </div>

            {delivFilter === 'available' ? (
              availOrders.length === 0 ? (
                <div className="bg-white rounded-3xl p-8 text-center font-bold text-slate-400">
                  {isTe
                    ? 'ప్రస్తుతం పికప్ కోసం సిద్ధంగా ఉన్న ఆర్డర్లు లేవు.'
                    : 'No accepted orders ready for pickup right now.'}
                </div>
              ) : (
                availOrders.map((ord) => {
                  const loc = getOrderLocationDetails(ord);
                  const stage = getNormalizedWorkflowStage(ord);
                  const isNewUnaccepted = stage === 'New Order';
                  const earnAmt =
                    ord.totalRiderPayout || calculateRiderDistanceFee(ord.distanceKm || 2.4);

                  return (
                    <div
                      key={ord.id}
                      className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-3"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center space-x-1.5">
                            <h3 className="font-extrabold text-sm text-slate-900">#{ord.id}</h3>
                            <span className="bg-amber-50 text-amber-800 text-[9px] font-extrabold px-2 py-0.5 rounded-full">
                              {stage}
                            </span>
                          </div>
                          <p className="text-[11px] font-bold text-slate-600 mt-0.5">
                            {loc.pickupShopName} → {loc.dropCustomerName}
                          </p>
                        </div>
                        <span className="bg-emerald-50 text-[#15803D] font-extrabold px-2.5 py-1 rounded-full">
                          Earn ₹{earnAmt}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-2xl text-[10px]">
                        <div>
                          <span className="text-slate-400 font-bold block">PICKUP</span>
                          <strong className="text-slate-800 truncate block">{loc.pickupShopName}</strong>
                          <span className="text-[#15803D] font-extrabold">
                            {loc.distRiderToPickupKm} km away
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-bold block">DROP</span>
                          <strong className="text-slate-800 truncate block">{loc.dropCustomerName}</strong>
                          <span className="text-rose-600 font-extrabold">
                            {loc.distPickupToDropKm} km from pickup
                          </span>
                        </div>
                      </div>

                      {isNewUnaccepted ? (
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedDeliveryOrderId(ord.id);
                              setDeliverySubScreen('newOrderModal');
                            }}
                            className="bg-amber-100 text-amber-950 font-extrabold py-3 rounded-xl text-xs"
                          >
                            View Alert
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const gps = await getFreshRiderGps();
                              setConfirmedOrderIds((prev) => [...new Set([...prev, ord.id])]);
                              await updateOrderWorkflowStage(ord, 'Order Accepted', {
                                status: 'Order Accepted',
                                driverLat: gps.lat,
                                driverLng: gps.lng,
                              });
                              setSelectedDeliveryOrderId(ord.id);
                              setDeliverySubScreen('orderDetails');
                              notify(`Order #${ord.id} Accepted!`);
                            }}
                            className="bg-[#15803D] text-white font-extrabold py-3 rounded-xl shadow text-xs"
                          >
                            ✓ Accept Order
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedDeliveryOrderId(ord.id);
                            setDeliverySubScreen('orderDetails');
                          }}
                          className="w-full bg-[#15803D] hover:bg-[#0F5132] text-white font-extrabold py-3 rounded-2xl shadow text-xs flex items-center justify-center space-x-1.5"
                        >
                          <MapPin className="h-4 w-4 text-[#FDE047]" />
                          <span>
                            {isTe
                              ? 'ఆర్డర్ వివరాలు & నావిగేషన్ తెరవండి'
                              : 'Open Order Details & Routes'}
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })
              )
            ) : (
              delivOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="bg-white rounded-2xl p-3.5 shadow-sm border flex justify-between items-center"
                >
                  <div>
                    <p className="font-extrabold">
                      #{ord.id} • {ord.buyerName}
                    </p>
                    <p className="text-[10px] text-slate-500">{formatOrderDateLabel(ord)}</p>
                  </div>
                  <span className="font-extrabold text-[#15803D]">
                    +₹{ord.totalRiderPayout || calculateRiderDistanceFee(ord.distanceKm || 2.4)}
                  </span>
                </div>
              ))
            )}
          </main>
        )}

        {/* TAB 3: EARNINGS (TODAY / THIS WEEK / THIS MONTH) */}
        {activeTab === 'earnings' && (() => {
          const filteredByPeriod = myDeliveredRiderOrders.filter((o) => {
            const ts = Number(o.deliveredAt || o.createdAt || Date.now());
            if (earningsPeriodFilter === 'today') {
              return new Date(ts).toDateString() === todayStr;
            }
            if (earningsPeriodFilter === 'week') {
              return ts >= weekAgoTs;
            }
            return ts >= monthAgoTs;
          });

          const periodDeliveryCharges = filteredByPeriod.reduce(
            (s, o) => s + Number(o.totalRiderPayout || calculateRiderDistanceFee(o.distanceKm || 2.4)),
            0
          );
          const periodIncentives = filteredByPeriod.length >= 5 ? 50 : 0;
          const periodTotalEarnings = periodDeliveryCharges + periodIncentives;

          const myPayouts = payoutRecords.filter(
            (pr) => pr.sellerId === currentUser.id || pr.sellerMobile === currentUser.mobile
          );
          const totalPayoutReceived = myPayouts.reduce((s, p) => s + Number(p.netPaidAmount || 0), 0);
          const totalEarnedAll = myDeliveredRiderOrders.reduce(
            (s, o) => s + Number(o.totalRiderPayout || calculateRiderDistanceFee(o.distanceKm || 2.4)),
            0
          );
          const pendingWithdraw = Math.max(0, totalEarnedAll - totalPayoutReceived);

          return (
            <main className="p-4 text-xs space-y-3.5">
              <div className="bg-gradient-to-r from-[#0F5132] to-[#15803D] text-white rounded-3xl p-5 shadow-md flex items-center justify-between">
                <div>
                  <p className="text-emerald-100 font-bold">
                    {earningsPeriodFilter === 'today'
                      ? 'Today Earnings'
                      : earningsPeriodFilter === 'week'
                      ? 'This Week Earnings'
                      : 'This Month Earnings'}
                  </p>
                  <h3 className="text-3xl font-black mt-0.5">₹{periodTotalEarnings}</h3>
                  <p className="text-[10px] text-[#FDE047] font-extrabold mt-1">
                    COD Cash in Hand: ₹{riderCodCashInHand} • Withdrawable: ₹{pendingWithdraw}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-2xl bg-white/15 flex items-center justify-center">
                  <Wallet className="h-6 w-6 text-[#FDE047]" />
                </div>
              </div>

              {/* Period Filter Pills: Today / This Week / This Month */}
              <div className="grid grid-cols-3 gap-2 bg-white p-1.5 rounded-2xl border border-slate-100 shadow-sm">
                {[
                  { id: 'today', label: 'Today' },
                  { id: 'week', label: 'This Week' },
                  { id: 'month', label: 'This Month' },
                ].map((pTab) => (
                  <button
                    key={pTab.id}
                    type="button"
                    onClick={() => setEarningsPeriodFilter(pTab.id)}
                    className={`py-2 rounded-xl font-extrabold text-[11px] transition ${                      earningsPeriodFilter === pTab.id
                        ? 'bg-[#15803D] text-white shadow'
                        : 'text-slate-600'
                    }`}
                  >
                    {pTab.label}
                  </button>
                ))}
              </div>

              {/* Earnings Breakdown Card */}
              <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-2">
                <div className="flex justify-between font-bold text-slate-600">
                  <span>Delivery Charges ({filteredByPeriod.length} orders)</span>
                  <strong className="text-slate-900">₹{periodDeliveryCharges}</strong>
                </div>
                <div className="flex justify-between font-bold text-slate-600">
                  <span>Incentives</span>
                  <strong className="text-slate-900">₹{periodIncentives}</strong>
                </div>
                <div className="bg-emerald-50 rounded-xl p-2.5 flex justify-between items-center font-extrabold text-[#0F5132]">
                  <span>Total Earnings</span>
                  <span className="text-base text-[#15803D]">₹{periodTotalEarnings}</span>
                </div>
              </div>

              {pendingWithdraw > 0 && (
                <button
                  type="button"
                  onClick={async () => {
                    const reqId = 'wreq_' + Date.now();
                    const reqObj = {
                      id: reqId,
                      category: 'rider_withdrawal_request',
                      tag: `RIDER WITHDRAWAL • ₹${pendingWithdraw}`,
                      targetUserId: null,
                      message: `Delivery Partner ${currentUser.name} (+91 ${currentUser.mobile}) requested bank withdrawal of ₹${pendingWithdraw} (${myDeliveredRiderOrders.length} deliveries).`,
                      createdAt: Date.now(),
                      date: new Date().toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      }),
                    };
                    setBroadcastOffers((prev) => [reqObj, ...prev]);
                    await setDoc(doc(db, 'broadcastOffers', reqId), reqObj).catch(() => {});
                    notify(`Withdrawal request for ₹${pendingWithdraw} sent to Admin!`);
                  }}
                  className="w-full bg-[#15803D] hover:bg-[#0F5132] text-white font-extrabold py-3 rounded-2xl shadow text-xs"
                >
                  Request Bank Withdrawal (₹{pendingWithdraw}) →
                </button>
              )}

              {/* Recent Transactions */}
              <div className="space-y-2">
                <h3 className="font-extrabold text-slate-900">
                  Recent Transactions ({filteredByPeriod.length})
                </h3>
                {filteredByPeriod.length === 0 ? (
                  <div className="bg-white rounded-2xl p-5 text-center text-slate-400 font-bold">
                    No completed deliveries in this period.
                  </div>
                ) : (
                  filteredByPeriod.map((ord) => {
                    const earned = Number(
                      ord.totalRiderPayout || calculateRiderDistanceFee(ord.distanceKm || 2.4)
                    );
                    return (
                      <div
                        key={ord.id}
                        className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex justify-between items-center"
                      >
                        <div className="flex items-center space-x-2.5">
                          <span className="h-7 w-7 rounded-full bg-emerald-100 text-[#15803D] flex items-center justify-center font-extrabold">
                            ✓
                          </span>
                          <div>
                            <p className="font-extrabold text-slate-900">Order #{ord.id}</p>
                            <p className="text-[10px] text-slate-500">
                              {formatOrderDateLabel(ord)} • Delivered
                            </p>
                          </div>
                        </div>
                        <span className="font-extrabold text-[#15803D] text-sm">+ ₹{earned}</span>
                      </div>
                    );
                  })
                )}
              </div>
            </main>
          );
        })()}

        {/* TAB 4: PROFILE */}
        {activeTab === 'profile' && renderSharedProfileTab()}

        {renderSellerAiAssistantWidget()}

        {/* 4-Tab Bottom Navigation Bar Matching Reference Image: Home | My Orders | Earnings | Profile */}
        <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t px-4 py-2.5 flex justify-around items-center z-40 shadow-lg">
          <button
            type="button"
            onClick={() => {
              setDeliverySubScreen('dashboard');
              setActiveTab('home');
            }}
            className={`rb-pill-tab ${activeTab === 'home' ? 'rb-pill-active' : ''}`}
          >
            <Home className="h-5 w-5 flex-shrink-0" />
            <span className="rb-pill-label">{isTe ? 'హోమ్' : 'Home'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setDeliverySubScreen('dashboard');
              setActiveTab('orders');
            }}
            className={`rb-pill-tab ${activeTab === 'orders' ? 'rb-pill-active' : ''}`}
          >
            <ClipboardList className="h-5 w-5 flex-shrink-0" />
            <span className="rb-pill-label">{isTe ? 'నా ఆర్డర్లు' : 'My Orders'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setDeliverySubScreen('dashboard');
              setActiveTab('earnings');
            }}
            className={`flex flex-col items-center text-[10px] font-extrabold ${              activeTab === 'earnings' ? 'text-[#15803D]' : 'text-slate-400'
            }`}
          >
            <Wallet className="h-5 w-5 mb-0.5" />
            <span>{isTe ? 'సంపాదన' : 'Earnings'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setDeliverySubScreen('dashboard');
              setActiveTab('profile');
            }}
            className={`flex flex-col items-center text-[10px] font-extrabold ${              activeTab === 'profile' ? 'text-[#15803D]' : 'text-slate-400'
            }`}
          >
            <User className="h-5 w-5 mb-0.5" />
            <span>{isTe ? 'ప్రొఫైల్' : 'Profile'}</span>
          </button>
        </nav>
      </div>
    );
  }

// =========================================================================
  // 7. MASTER ADMIN & SUB-ADMIN HQ (100% COMPLETE CODE)
  // =========================================================================
  const handleAdminCatalogPhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFileToDataUrl(file);
      setCatImgPreview(compressed);
      notify('Product photo ready!');
    } catch {
      notify('Could not process image file.');
    }
  };

  const handleAddMasterCatalogItem = (e) => {
    e.preventDefault();
    if (!catNameEn.trim()) return;
    const finalImg =
      catImgPreview ||
      catImgUrl.trim() ||
      'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80';

    if (editingCatalogItemId) {
      const updatedItem = {
        id: editingCatalogItemId,
        nameEn: catNameEn.trim(),
        nameTe: catNameTe.trim() || EN_TO_TE[catNameEn.trim().toLowerCase()] || catNameEn.trim(),
        cat: catCategory,
        defaultUnit: catUnit,
        img: finalImg,
      };
      setMasterCatalog((prev) => prev.map((c) => (c.id === editingCatalogItemId ? updatedItem : c)));
      setDoc(doc(db, 'masterCatalog', editingCatalogItemId), updatedItem, { merge: true }).catch(() => {});
      setEditingCatalogItemId(null);
      setCatNameEn('');
      setCatNameTe('');
      setCatImgPreview('');
      setCatImgUrl('');
      notify(`Updated "${updatedItem.nameEn}" (${catCategory}) in Master Catalogue!`);
      return;
    }

    const newItem = {
      id: 'cat_' + Date.now(),
      nameEn: catNameEn.trim(),
      nameTe: catNameTe.trim() || EN_TO_TE[catNameEn.trim().toLowerCase()] || catNameEn.trim(),
      cat: catCategory,
      defaultUnit: catUnit,
      img: finalImg,
    };

    setMasterCatalog((prev) => [newItem, ...prev]);
    setDoc(doc(db, 'masterCatalog', newItem.id), newItem).catch(() => {});
    setCatNameEn('');
    setCatNameTe('');
    setCatImgPreview('');
    setCatImgUrl('');
    notify(`Added "${newItem.nameEn}" (${catCategory}) to Master Catalog!`);
  };

  const handleDeleteCatalogItem = (itemId) => {
    setMasterCatalog((prev) => prev.filter((c) => c.id !== itemId));
    deleteDoc(doc(db, 'masterCatalog', itemId)).catch(() => {});
    notify('Removed from Master Catalog');
  };

  const handleAdminCategoryPhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFileToDataUrl(file);
      setNewCatImgPreview(compressed);
      notify('Category icon uploaded!');
    } catch {
      notify('Could not process category image.');
    }
  };

const handleSaveCategory = (e) => {
    e.preventDefault();
    if (!newCatEn.trim()) return;
    const finalImg =
      newCatImgPreview ||
      newCatImgUrl.trim() ||
      'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=200&q=80';

    const catObj = {
      id: editingCatId || newCatEn.trim(),
      labelEn: newCatEn.trim(),
      labelTe: newCatTe.trim() || newCatEn.trim(),
      isDailyEssential: newCatDaily,
      img: finalImg,
    };

    const nextList = editingCatId
      ? categoriesList.map((c) => (c.id === editingCatId ? catObj : c))
      : [catObj, ...categoriesList];

    setCategoriesList(nextList);
    nextList.forEach((item) => {
      setDoc(doc(db, 'categories', item.id), item).catch(() => {});
    });

    setEditingCatId(null);
    setNewCatEn('');
    setNewCatTe('');
    setNewCatImgPreview('');
    setNewCatImgUrl('');
    notify(editingCatId ? 'Category Updated Across All Pages!' : 'New Category Added!');
  };

  const handleDeleteCategory = (catId) => {
    setCategoriesList((prev) => prev.filter((c) => c.id !== catId));
    deleteDoc(doc(db, 'categories', catId)).catch(() => {});
    notify('Category Deleted');
  };

  const handleSaveCoupon = (e) => {
    e.preventDefault();
    if (!cpCode.trim() || !cpTitle.trim()) return;
    const couponObj = {
      id: editingCouponId || 'cp_' + Date.now(),
      code: cpCode.trim().toUpperCase(),
      title: cpTitle.trim(),
      subtitle: `Valid on orders above ₹${cpMinOrder || 0}`,
      discount: Number(cpDiscount || 0),
      minOrder: Number(cpMinOrder || 0),
      badge: cpBadge.trim().toUpperCase() || 'OFFER',
      active: true,
    };

    const nextCoupons = editingCouponId
      ? couponsList.map((c) => (c.id === editingCouponId ? couponObj : c))
      : [couponObj, ...couponsList];

    setCouponsList(nextCoupons);
    nextCoupons.forEach((cp) => {
      setDoc(doc(db, 'coupons', cp.id), cp).catch(() => {});
    });

    setEditingCouponId(null);
    setCpCode('');
    setCpTitle('');
    setCpDiscount('30');
    setCpMinOrder('149');
    notify(editingCouponId ? 'Coupon Updated!' : 'New Coupon Published to Customer Page!');
  };

const handleDeleteCoupon = (cpId) => {
    setCouponsList((prev) => prev.filter((c) => c.id !== cpId));
    deleteDoc(doc(db, 'coupons', cpId)).catch(() => {});
    notify('Coupon Removed');
  };

  const handleGrantSubAdminAccess = (e) => {
    e.preventDefault();
    const cleanM = subMobile.replace(/\D/g, '');
    const cleanE = subEmail.trim().toLowerCase();
    if (!subName.trim() || (!isValidIndianMobile(cleanM) && !isValidEmail(cleanE))) {
      notify('Enter valid Sub-Admin Name and 10-digit Mobile or Email!');
      return;
    }
    const newSub = {
      id: 'sub_' + Date.now(),
      name: subName.trim(),
      mobile: cleanM,
      email: cleanE,
      permissions: subPermissions,
      active: true,
      grantedBy: currentUser.name,
    };
    setSubAdmins((prev) => [newSub, ...prev]);
    setDoc(doc(db, 'subAdmins', newSub.id), newSub).catch(() => {});
    setSubName('');
    setSubMobile('');
    setSubEmail('');
    notify(`Sub-Admin Access Granted to ${newSub.name}!`);
  };

  const renderAdminPanelBody = () => (
    <div className="space-y-3 text-xs">
          {adminTab === 'gifBanners' && (
            <div className="space-y-3">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const finalGif = gifBannerPreview || gifBannerUrl.trim();
                  if (!finalGif) {
                    notify('Please upload an image/GIF or paste a URL!');
                    return;
                  }
                  const bannerId = editingBannerId || 'gif_' + Date.now();
                  const bannerData = {
                    id: bannerId,
                    targetRole: gifBannerTargetRole,
                    tag: gifBannerTag.trim() || 'SPECIAL OFFER',
                    title: gifBannerTitle.trim(),
                    subtitle: gifBannerSubtitle.trim(),
                    gifSrc: finalGif,
                    active: true,
                    createdAt: Date.now(),
                  };

                  if (editingBannerId) {
                    setHeroGifBanners((prev) => prev.map((b) => (b.id === editingBannerId ? bannerData : b)));
                  } else {
                    setHeroGifBanners((prev) => [bannerData, ...prev]);
                  }

                  await setDoc(doc(db, 'heroGifBanners', bannerId), bannerData).catch(() => {});
                  setEditingBannerId(null);
                  setGifBannerTitle('');
                  setGifBannerSubtitle('');
                  setGifBannerPreview('');
                  setGifBannerUrl('');
                  notify(editingBannerId ? 'Poster / Banner Updated!' : 'Poster / Banner Published Live!');
                }}
                className="bg-white p-4 rounded-3xl border border-purple-200 shadow-sm space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-sm text-purple-800">
                    {editingBannerId ? 'Edit Poster / GIF Banner' : 'Upload Poster / Animated GIF Banner'}
                  </h3>
                  {editingBannerId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBannerId(null);
                        setGifBannerTitle('');
                        setGifBannerSubtitle('');
                        setGifBannerPreview('');
                        setGifBannerUrl('');
                      }}
                      className="text-rose-600 font-extrabold text-[11px]"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div>
                  <label className="text-[10px] font-extrabold text-slate-500 uppercase block mb-1">
                    Where to Display? (ఎక్కడ కనిపించాలి?)
                  </label>
                  <select
                    value={gifBannerTargetRole}
                    onChange={(e) => setGifBannerTargetRole(e.target.value)}
                    className="w-full bg-purple-50 border border-purple-200 rounded-xl px-3 py-2.5 font-extrabold text-purple-900"
                  >
                    <option value="landing">🏠 Landing Home Page (Contact Support కింద)</option>
                    <option value="all">🌐 All Pages & All Roles (అన్ని పేజీలలో)</option>
                    <option value="customer">🛒 Customers Only (కస్టమర్లకు మాత్రమే)</option>
                    <option value="farmer">🌾 Farmers Only (రైతులకు మాత్రమే)</option>
                    <option value="wholesale">🏭 Wholesalers Only (హోల్‌సేల్ షాపులకు)</option>
                    <option value="retail">🏪 Retail Shops Only (రిటైల్ షాపులకు)</option>
                    <option value="delivery">🛵 Delivery Partners Only (డెలివరీ పార్టనర్లకు)</option>
                  </select>
                </div>

    <label className="block border-2 border-dashed border-purple-300 bg-purple-50/50 rounded-2xl p-3 text-center cursor-pointer">
                  {(gifBannerPreview || gifBannerUrl) ? (
                    <img
                      src={gifBannerPreview || gifBannerUrl}
                      alt="Poster Preview"
                      className="h-28 w-full rounded-xl object-cover mx-auto mb-1"
                    />
                  ) : (
                    <Camera className="h-6 w-6 text-purple-700 mx-auto mb-1" />
                  )}
                  <span className="font-extrabold text-purple-800 block">
                    {(gifBannerPreview || gifBannerUrl) ? 'Tap to Change Poster / GIF' : 'Tap to Upload Poster (.JPG / .PNG / .GIF)'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (file.type === 'image/gif') {
                        if (file.size > 900 * 1024) {
                          notify('GIF > 900KB! Use smaller GIF or paste URL.');
                          return;
                        }
                        const reader = new FileReader();
                        reader.onload = (ev) => setGifBannerPreview(ev.target.result);
                        reader.readAsDataURL(file);
                      } else {
                        const compressed = await compressImageFileToDataUrl(file);
                        setGifBannerPreview(compressed);
                      }
                    }}
                    className="hidden"
                  />
                </label>

                <input
                  type="url"
                  value={gifBannerUrl}
                  onChange={(e) => setGifBannerUrl(e.target.value)}
                  placeholder="Or paste Image / GIF URL (Optional)"
                  className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-semibold text-[11px]"
                />

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={gifBannerTag}
                    onChange={(e) => setGifBannerTag(e.target.value.toUpperCase())}
                    placeholder="Badge Tag (Optional)"
                    className="bg-slate-50 border rounded-xl px-3 py-2 font-extrabold"
                  />
                  <input
                    type="text"
                    value={gifBannerTitle}
                    onChange={(e) => setGifBannerTitle(e.target.value)}
                    placeholder="Poster Title (Optional)"
                    className="bg-slate-50 border rounded-xl px-3 py-2 font-bold"
                  />
                </div>

  <input
                  type="text"
                  value={gifBannerSubtitle}
                  onChange={(e) => setGifBannerSubtitle(e.target.value)}
                  placeholder="Subtitle / Offer Details (Optional)"
                  className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-bold"
                />

                <button type="submit" className="w-full bg-purple-700 text-white font-extrabold py-3 rounded-2xl shadow text-sm">
                  {editingBannerId ? '💾 Update Poster / Banner' : '🎬 Publish Poster / Banner Live'}
                </button>
              </form>

              {/* LIST OF ALL UPLOADED POSTERS WITH EDIT, ON/OFF & DELETE */}
              {heroGifBanners.map((gb) => (
                <div key={gb.id} className="bg-white p-3 rounded-2xl border flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-3 min-w-0">
                    <img src={gb.gifSrc} alt={gb.title} className="h-14 w-20 rounded-xl object-cover flex-shrink-0" />
                    <div className="min-w-0">
                      <div className="flex items-center space-x-1">
                        <span className="text-[9px] font-extrabold bg-slate-900 text-[#FDE047] px-2 py-0.5 rounded uppercase">
                          {gb.targetRole === 'landing' ? 'Landing Home' : gb.targetRole || 'all'}
                        </span>
                        <span className="text-[9px] font-extrabold bg-purple-100 text-purple-900 px-2 py-0.5 rounded">{gb.tag}</span>
                      </div>
                      <p className="font-extrabold text-slate-900 truncate mt-0.5">{gb.title || 'Promo Poster'}</p>
                      <p className="text-[10px] text-slate-500 truncate">{gb.subtitle}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        const nextActive = gb.active === false;
                        setHeroGifBanners((prev) => prev.map((x) => (x.id === gb.id ? { ...x, active: nextActive } : x)));
                        updateDoc(doc(db, 'heroGifBanners', gb.id), { active: nextActive }).catch(() => {});
                      }}
                      className={`px-2 py-1 rounded-lg font-extrabold text-[10px] ${                        gb.active !== false ? 'bg-emerald-100 text-[#15803D]' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {gb.active !== false ? 'ON' : 'OFF'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingBannerId(gb.id);
                        setGifBannerTargetRole(gb.targetRole || 'landing');
                        setGifBannerTag(gb.tag || 'SPECIAL OFFER');
                        setGifBannerTitle(gb.title || '');
                        setGifBannerSubtitle(gb.subtitle || '');
                        setGifBannerUrl(gb.gifSrc || '');
                        setGifBannerPreview('');
                      }}
                      className="p-2 text-[#15803D] bg-emerald-50 rounded-xl"
                      title="Edit / Change Poster"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setHeroGifBanners((prev) => prev.filter((x) => x.id !== gb.id));
                        deleteDoc(doc(db, 'heroGifBanners', gb.id)).catch(() => {});
                        notify('Poster / Banner Deleted');
                      }}
                      className="p-2 text-rose-600 bg-rose-50 rounded-xl"
                      title="Delete Poster"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 2. SEND OFFER NOTIFICATION TO ALL REGISTERED USERS */}
          {adminTab === 'broadcast' && (
            <div className="space-y-3">
              <div className="bg-white p-4 rounded-3xl border border-orange-200 shadow-sm space-y-2.5">
                <h3 className="font-extrabold text-sm text-[#EA580C]">Send Offer Notification to All Registered Users</h3>
                <div className="flex flex-wrap gap-1.5">
                  {['SPECIAL OFFER', 'NEW APP VERSION', 'FESTIVE DEAL', 'FLASH SALE'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setPromoOfferTag(preset)}
                      className={`text-[9px] font-extrabold px-2.5 py-1 rounded-full border ${                        promoOfferTag === preset
                          ? 'bg-[#EA580C] text-white border-[#EA580C]'
                          : 'bg-orange-50 text-orange-900 border-orange-200'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={promoOfferTag}
                  onChange={(e) => setPromoOfferTag(e.target.value.toUpperCase())}
                  placeholder="Offer / App Version Tag (e.g., SPECIAL OFFER or NEW APP VERSION)"
                  className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-extrabold"
                />
                <textarea
                  rows={3}
                  value={promoMsgText}
                  onChange={(e) => setPromoMsgText(e.target.value)}
                  placeholder='e.g., "Aakali avuthunda? Aithe neekosam fresh noodles & fruits wait chesthunnaayi, ipude order chesuko!"'
                  className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-bold"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!promoMsgText.trim()) return;
                    const newOffer = {
                      id: 'bo_' + Date.now(),
                      category: 'admin_offer',
                      tag: promoOfferTag || 'OFFER',
                      message: promoMsgText.trim(),
                      createdAt: Date.now(),
                      date: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
                    };
                    setBroadcastOffers((prev) => [newOffer, ...prev]);
                    setDoc(doc(db, 'broadcastOffers', newOffer.id), newOffer).catch(() => {});

                    const allTokens = users.map((u) => u.fcmToken).filter(Boolean);
                    if (allTokens.length > 0) {
                      fetch('/api/send-push', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          tokens: allTokens,
                          title: `Rythu Basket • ${newOffer.tag}`,
                          body: newOffer.message,
                        }),
                      }).catch(() => {});
                    }

                    setPromoMsgText('');
                    notify('Offer App Notification Sent to All Users!');
                  }}
                  className="w-full bg-[#EA580C] text-white font-extrabold py-3 rounded-2xl shadow text-sm"
                >
                  Send App Notification to All Users 🔔
                </button>
              </div>

{broadcastOffers
                .filter(
                  (bo) =>
                    !bo.targetUserId &&
                    bo.category !== 'order_status' &&
                    bo.category !== 'wallet_credit' &&
                    !(bo.tag || '').toUpperCase().startsWith('ORDER ') &&
                    (bo.tag || '').toUpperCase() !== 'OUT FOR DELIVERY' &&
                    (bo.tag || '').toUpperCase() !== 'REFUND PROCESSED'
                )
                .map((bo) => (
                <div key={bo.id} className="bg-white p-3 rounded-2xl border flex items-center justify-between">
                  <div>
                    <span className="text-[9px] font-extrabold bg-amber-100 text-amber-900 px-2 py-0.5 rounded">{bo.tag}</span>
                    <p className="font-bold text-slate-800 mt-1">{bo.message}</p>
                    <p className="text-[9px] text-slate-400">{bo.date}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setBroadcastOffers((prev) => prev.filter((x) => x.id !== bo.id));
                      deleteDoc(doc(db, 'broadcastOffers', bo.id)).catch(() => {});
                    }}
                    className="p-2 text-rose-600 bg-rose-50 rounded-xl"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* 3. CREDIT CUSTOMER WALLET + LOCK SCREEN PUSH NOTIFICATION */}
          {adminTab === 'walletCredit' && (
            <div className="space-y-3 bg-white p-4 rounded-3xl border border-emerald-200 shadow-sm">
              <h3 className="font-extrabold text-sm text-[#15803D]">Credit Cashback / Bonus to Customer Wallet</h3>
              <select
                value={walletUserId}
                onChange={(e) => setWalletUserId(e.target.value)}
                className="w-full bg-slate-50 border rounded-xl px-3 py-2.5 font-extrabold"
              >
                <option value="">-- Select Registered Customer --</option>
                {users
                  .filter((u) => u.role === 'customer')
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} (+91 {c.mobile}) • Wallet: ₹{c.wallet || 0}
                    </option>
                  ))}
              </select>

              <input
                type="number"
                value={walletCreditAmt}
                onChange={(e) => setWalletCreditAmt(e.target.value)}
                placeholder="Amount to Credit (₹)"
                className="w-full bg-slate-50 border rounded-xl px-3 py-2.5 font-extrabold text-[#15803D]"
              />
              <input
                type="text"
                value={walletReason}
                onChange={(e) => setWalletReason(e.target.value)}
                placeholder="Reason / Offer Note"
                className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-bold"
              />

              <button
                type="button"
                onClick={async () => {
                  const targetUser = users.find((u) => u.id === walletUserId);
                  const amt = Number(walletCreditAmt);
                  if (!targetUser || amt <= 0) {
                    notify('Select a customer and enter valid amount!');
                    return;
                  }
                  const newWalletBal = Number(targetUser.wallet || 0) + amt;

                  setUsers((prev) =>
                    prev.map((u) => (u.id === targetUser.id ? { ...u, wallet: newWalletBal } : u))
                  );
                  await setDoc(
                    doc(db, 'users', targetUser.id),
                    { ...targetUser, wallet: newWalletBal },
                    { merge: true }
                  ).catch(() => {});

const walletAlertObj = {
                    id: 'bo_' + Date.now(),
                    category: 'wallet_credit',
                    tag: 'WALLET CREDITED ₹' + amt,
                    targetUserId: targetUser.id,
                    message: `Namaste ${targetUser.name}! ₹${amt} credited to your Rythu Basket Wallet (${walletReason}). Updated Balance: ₹${newWalletBal}.`,
                    createdAt: Date.now(),
                    date: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
                  };
                  setBroadcastOffers((prev) => [walletAlertObj, ...prev]);
                  await setDoc(doc(db, 'broadcastOffers', walletAlertObj.id), walletAlertObj).catch(() => {});

                  if (targetUser.fcmToken) {
                    fetch('/api/send-push', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        tokens: [targetUser.fcmToken],
                        title: `Rythu Basket • ₹${amt} Wallet Credited!`,
                        body: walletAlertObj.message,
                      }),
                    }).catch(() => {});
                  }

                  notify(`₹${amt} Credited & App Notification Sent to ${targetUser.name}!`);
                }}
                className="w-full bg-[#15803D] text-white font-extrabold py-3.5 rounded-2xl shadow text-sm"
              >
                Credit Wallet & Send App Notification 🔔
              </button>
            </div>
          )}

          {/* 4. SUB-ADMINS */}
          {adminTab === 'subadmins' && isCurrentUserMasterAdmin && (
            <div className="space-y-3">
              <form onSubmit={handleGrantSubAdminAccess} className="bg-white rounded-3xl p-4 shadow-sm border border-amber-300 space-y-2.5">
                <h3 className="font-extrabold text-sm text-slate-900 flex items-center space-x-1.5">
                  <UserPlus className="h-4 w-4 text-[#15803D]" />
                  <span>Grant Sub-Admin Access to Staff / Partner</span>
                </h3>
                <input type="text" required value={subName} onChange={(e) => setSubName(e.target.value)} placeholder="Sub-Admin Full Name *" className="w-full bg-slate-50 border rounded-xl px-3 py-2.5 font-bold" />
                <div className="grid grid-cols-2 gap-2">
                  <input type="tel" maxLength={10} value={subMobile} onChange={(e) => setSubMobile(e.target.value.replace(/\D/g, ''))} placeholder="Mobile Number (10 digits)" className="bg-slate-50 border rounded-xl px-3 py-2.5 font-bold" />
                  <input type="email" value={subEmail} onChange={(e) => setSubEmail(e.target.value)} placeholder="Email ID (For OTP Reg)" className="bg-slate-50 border rounded-xl px-3 py-2.5 font-bold" />
                </div>
                <select value={subPermissions} onChange={(e) => setSubPermissions(e.target.value)} className="w-full bg-emerald-50/60 border border-emerald-200 rounded-xl px-3 py-2.5 font-extrabold text-[#15803D]">
                  <option value="Catalogue, Categories, Coupons & Approvals">Access: Full Operations</option>
                  <option value="Catalogue & Categories Only">Access: Catalogue & Categories Only</option>
                  <option value="Seller Approvals & Coupons">Access: Seller Approvals & Coupons</option>
                </select>
                <button type="submit" className="w-full bg-[#15803D] text-white font-extrabold py-3 rounded-2xl shadow text-sm">
                  + Grant Sub-Admin Access
                </button>
              </form>

              <div className="space-y-2">
                {subAdmins.length === 0 ? (
                  <div className="bg-white rounded-2xl p-5 text-center text-slate-400 font-bold">No Sub-Admins added yet.</div>
                ) : (
                  subAdmins.map((sa) => (
                    <div key={sa.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between">
                      <div>
                        <h4 className="font-extrabold text-slate-900">{sa.name}</h4>
                        <p className="text-[10px] font-bold text-slate-500">{sa.mobile ? `+91 ${sa.mobile}` : ''} {sa.email ? `• ${sa.email}` : ''}</p>
                        <p className="text-[10px] font-extrabold text-[#15803D] mt-0.5">{sa.permissions}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSubAdmins((prev) => prev.filter((x) => x.id !== sa.id));
                          deleteDoc(doc(db, 'subAdmins', sa.id)).catch(() => {});
                          notify(`Revoked Sub-Admin access for ${sa.name}`);
                        }}
                        className="p-2 text-rose-600 bg-rose-50 rounded-xl font-extrabold text-[10px]"
                      >
                        Revoke
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

{/* 5. MASTER CATALOGUE */}
          {adminTab === 'catalogue' && (() => {
            const acq = adminCatalogSearch.trim().toLowerCase();
            const filteredAdminCatalog = masterCatalog.filter((item) => {
              const catMatch = adminCatalogFilter === 'All' || item.cat === adminCatalogFilter;
              const qMatch =
                !acq ||
                (item.nameEn || '').toLowerCase().includes(acq) ||
                (item.nameTe || '').includes(adminCatalogSearch.trim()) ||
                (item.cat || '').toLowerCase().includes(acq);
              return catMatch && qMatch;
            });

            return (
              <div className="space-y-3">
                <form id="admin-catalogue-form" onSubmit={handleAddMasterCatalogItem} className="bg-white rounded-3xl p-4 shadow-sm border border-emerald-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-1.5 font-extrabold text-[#15803D] text-sm">
                      <Image className="h-4 w-4" />
                      <span>{editingCatalogItemId ? 'Update Product & Picture' : 'Add Product & Picture to Catalogue'}</span>
                    </div>
                    {editingCatalogItemId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCatalogItemId(null);
                          setCatNameEn('');
                          setCatNameTe('');
                          setCatImgPreview('');
                          setCatImgUrl('');
                        }}
                        className="text-[10px] font-extrabold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full"
                      >
                        Cancel Edit ✕
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={catNameEn}
                      onChange={(e) => {
                        setCatNameEn(e.target.value);
                        const autoTe = EN_TO_TE[e.target.value.trim().toLowerCase()];
                        if (autoTe) setCatNameTe(autoTe);
                      }}
                      placeholder="Product Name (English) *"
                      className="bg-slate-50 border rounded-xl px-3 py-2.5 font-bold"
                    />
                    <input
                      type="text"
                      required
                      value={catNameTe}
                      onChange={(e) => setCatNameTe(e.target.value)}
                      placeholder="పేరు తెలుగులో *"
                      className="bg-emerald-50/70 border border-emerald-200 rounded-xl px-3 py-2.5 font-bold text-[#15803D]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <select value={catCategory} onChange={(e) => setCatCategory(e.target.value)} className="bg-slate-50 border rounded-xl px-3 py-2.5 font-extrabold">
                      {categoriesList.map((c) => (
                        <option key={c.id} value={c.labelEn}>{c.labelEn}</option>
                      ))}
                    </select>
                    <select value={catUnit} onChange={(e) => setCatUnit(e.target.value)} className="bg-slate-50 border rounded-xl px-3 py-2.5 font-extrabold">
                      <option value="Kg">Default Unit: Kg</option>
                      <option value="Grams">Default Unit: Grams</option>
                      <option value="Litres">Default Unit: Litres</option>
                    </select>
                  </div>

                  <label className="block border-2 border-dashed border-emerald-300 bg-emerald-50/40 rounded-2xl p-3 text-center cursor-pointer">
                    {catImgPreview ? (
                      <img src={catImgPreview} alt="Preview" className="h-20 w-20 rounded-xl object-cover mx-auto mb-1 border" />
                    ) : (
                      <Camera className="h-6 w-6 text-[#15803D] mx-auto mb-1" />
                    )}
                    <span className="font-extrabold text-[#15803D] block">
                      {catImgPreview ? 'Change Uploaded Photo' : 'Tap to Upload Product Photo'}
                    </span>
                    <input type="file" accept="image/*" onChange={handleAdminCatalogPhotoUpload} className="hidden" />
                  </label>

                  <input
                    type="url"
                    value={catImgUrl}
                    onChange={(e) => setCatImgUrl(e.target.value)}
                    placeholder="Or paste Image URL (Optional)"
                    className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-semibold text-[11px]"
                  />

                  <button type="submit" className="w-full bg-[#15803D] text-white font-extrabold py-3 rounded-2xl shadow text-sm">
                    {editingCatalogItemId ? '✓ Update Catalogue Product' : '+ Save to Master Catalogue'}
                  </button>
                </form>

                {/* FILTER & SEARCH CATALOGUE ITEMS */}
                <div className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2">
                      <Search className="h-3.5 w-3.5 text-slate-400 mr-1.5 flex-shrink-0" />
                      <input
                        type="text"
                        value={adminCatalogSearch}
                        onChange={(e) => setAdminCatalogSearch(e.target.value)}
                        placeholder="Search catalogue..."
                        className="w-full bg-transparent text-[11px] font-bold focus:outline-none"
                      />
                      {adminCatalogSearch && (
                        <button type="button" onClick={() => setAdminCatalogSearch('')} className="text-slate-400 font-extrabold">✕</button>
                      )}
                    </div>
                    <select
                      value={adminCatalogFilter}
                      onChange={(e) => setAdminCatalogFilter(e.target.value)}
                      className="bg-emerald-50/70 border border-emerald-200 rounded-xl px-2.5 py-2 font-extrabold text-[11px] text-[#0F5132]"
                    >
                      <option value="All">All Categories ({masterCatalog.length})</option>
                      {categoriesList.map((c) => (
                        <option key={c.id} value={c.labelEn}>
                          {c.labelEn} ({masterCatalog.filter((m) => m.cat === c.labelEn).length})
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="text-[10px] font-extrabold text-slate-500">
                    Showing {filteredAdminCatalog.length} items • Tap <strong>Edit</strong> on any product to upload/update its photo
                  </p>
                </div>

                <div className="space-y-2">
                  {filteredAdminCatalog.map((item) => (
                    <div key={item.id} className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 flex items-center justify-between gap-2">
                      <div className="flex items-center space-x-3 min-w-0 flex-1">
                        <img src={item.img} alt={item.nameEn} className="h-12 w-12 rounded-xl object-cover bg-slate-100 flex-shrink-0 border" />
                        <div className="min-w-0">
                          <h4 className="font-extrabold text-slate-900 truncate">{item.nameEn}</h4>
                          <p className="text-[11px] font-bold text-[#15803D] truncate">{item.nameTe}</p>
                          <p className="text-[9.5px] font-bold text-slate-500 truncate">{item.cat} • Unit: {item.defaultUnit}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-1.5 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCatalogItemId(item.id);
                            setCatNameEn(item.nameEn);
                            setCatNameTe(item.nameTe);
                            setCatCategory(item.cat || 'Vegetables');
                            setCatUnit(item.defaultUnit || 'Kg');
                            setCatImgPreview(item.img || '');
                            setCatImgUrl('');
                            const formEl = document.getElementById('admin-catalogue-form');
                            if (formEl) formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            notify(`Editing "${item.nameEn}" — Upload new photo & tap Update!`);
                          }}
                          className="px-2.5 py-2 text-[#15803D] bg-emerald-50 border border-emerald-200 rounded-xl font-extrabold text-[10px] flex items-center space-x-1"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCatalogItem(item.id)}
                          className="p-2 text-rose-600 bg-rose-50 rounded-xl"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

{/* 6. CATEGORIES */}
          {adminTab === 'categories' && (
            <div className="space-y-3">
              <form onSubmit={handleSaveCategory} className="bg-white rounded-3xl p-4 shadow-sm border border-emerald-100 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-[#15803D] text-sm">
                    {editingCatId ? 'Edit Category & Icon' : '+ Add New Category'}
                  </span>
                  {editingCatId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatId(null);
                        setNewCatEn('');
                        setNewCatTe('');
                        setNewCatImgPreview('');
                        setNewCatImgUrl('');
                      }}
                      className="text-rose-600 font-bold text-[11px]"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={newCatEn}
                    onChange={(e) => setNewCatEn(e.target.value)}
                    placeholder="Category Name (EN) *"
                    className="bg-slate-50 border rounded-xl px-3 py-2.5 font-bold"
                  />
                  <input
                    type="text"
                    required
                    value={newCatTe}
                    onChange={(e) => setNewCatTe(e.target.value)}
                    placeholder="తెలుగు పేరు *"
                    className="bg-emerald-50/70 border border-emerald-200 rounded-xl px-3 py-2.5 font-bold text-[#15803D]"
                  />
                </div>

                <label className="flex items-center justify-between bg-slate-50 border rounded-xl px-3 py-2.5 font-bold">
                  <span>Show in Customer "Daily essentials"</span>
                  <input
                    type="checkbox"
                    checked={newCatDaily}
                    onChange={(e) => setNewCatDaily(e.target.checked)}
                    className="accent-[#15803D] h-4 w-4"
                  />
                </label>

                <label className="block border-2 border-dashed border-emerald-300 bg-emerald-50/40 rounded-2xl p-3 text-center cursor-pointer">
                  {(newCatImgPreview || newCatImgUrl) ? (
                    <img src={newCatImgPreview || newCatImgUrl} alt="Icon Preview" className="h-16 w-16 rounded-xl object-cover mx-auto mb-1 border" />
                  ) : (
                    <Camera className="h-6 w-6 text-[#15803D] mx-auto mb-1" />
                  )}
                  <span className="font-extrabold text-[#15803D] block">
                    Tap to Change / Upload Category Icon
                  </span>
                  <input type="file" accept="image/*" onChange={handleAdminCategoryPhotoUpload} className="hidden" />
                </label>

                <input
                  type="url"
                  value={newCatImgUrl}
                  onChange={(e) => setNewCatImgUrl(e.target.value)}
                  placeholder="Or paste Category Icon URL"
                  className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-semibold text-[11px]"
                />

                <button type="submit" className="w-full bg-[#15803D] text-white font-extrabold py-3 rounded-2xl shadow text-sm">
                  {editingCatId ? 'Update Category Everywhere' : '+ Add Category'}
                </button>
              </form>

<div className="space-y-2">
                {categoriesList.map((cat) => (
                  <div key={cat.id} className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center space-x-3 min-w-0">
                      <img src={cat.img} alt={cat.labelEn} className="h-12 w-12 rounded-xl object-cover flex-shrink-0" />
                      <div className="min-w-0">
                        <h4 className="font-extrabold text-slate-900 truncate">{cat.labelEn}</h4>
                        <p className="text-[10px] font-bold text-[#15803D] truncate">{cat.labelTe}</p>
                        {cat.isDailyEssential !== false && (
                          <span className="text-[9px] font-extrabold bg-emerald-50 text-[#15803D] px-1.5 py-0.5 rounded">Daily Essential</span>
                        )}
                      </div>
                    </div>
                    <div className="flex space-x-1.5 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCatId(cat.id);
                          setNewCatEn(cat.labelEn);
                          setNewCatTe(cat.labelTe);
                          setNewCatDaily(cat.isDailyEssential !== false);
                          setNewCatImgUrl(cat.img);
                          setNewCatImgPreview('');
                        }}
                        className="p-2 text-[#15803D] bg-emerald-50 rounded-xl"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="p-2 text-rose-600 bg-rose-50 rounded-xl"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. COUPONS */}
          {adminTab === 'coupons' && (
            <div className="space-y-3">
              <form onSubmit={handleSaveCoupon} className="bg-white rounded-3xl p-4 shadow-sm border border-amber-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-[#EA580C] text-sm">
                    {editingCouponId ? 'Edit Coupon / Offer' : '+ Create New Coupon / Offer'}
                  </span>
                  {editingCouponId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCouponId(null);
                        setCpCode('');
                        setCpTitle('');
                      }}
                      className="text-rose-600 font-bold text-[11px]"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={cpCode}
                    onChange={(e) => setCpCode(e.target.value.toUpperCase())}
                    placeholder="Coupon Code (e.g., SAVE40) *"
                    className="bg-slate-50 border rounded-xl px-3 py-2.5 font-mono font-extrabold"
                  />
                  <input
                    type="text"
                    value={cpBadge}
                    onChange={(e) => setCpBadge(e.target.value.toUpperCase())}
                    placeholder="Tag (e.g., MEGA SAVER)"
                    className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5 font-extrabold"
                  />
                </div>

<input
                  type="text"
                  required
                  value={cpTitle}
                  onChange={(e) => setCpTitle(e.target.value)}
                  placeholder="Offer Title (e.g., Flat ₹40 OFF on Vegetables) *"
                  className="w-full bg-slate-50 border rounded-xl px-3 py-2.5 font-bold"
                />

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400">Discount Amount (₹)</label>
                    <input
                      type="number"
                      required
                      value={cpDiscount}
                      onChange={(e) => setCpDiscount(e.target.value)}
                      className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-extrabold text-[#15803D]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400">Min Order Amount (₹)</label>
                    <input
                      type="number"
                      required
                      value={cpMinOrder}
                      onChange={(e) => setCpMinOrder(e.target.value)}
                      className="w-full bg-slate-50 border rounded-xl px-3 py-2 font-extrabold"
                    />
                  </div>
                </div>

                <button type="submit" className="w-full bg-[#15803D] text-white font-extrabold py-3 rounded-2xl shadow text-sm">
                  {editingCouponId ? 'Update Coupon' : '+ Publish Coupon to Customer Page'}
                </button>
              </form>

              <div className="space-y-2">
                {couponsList.map((cp) => (
                  <div key={cp.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-extrabold bg-emerald-50 text-[#15803D] px-2 py-0.5 rounded border border-emerald-200">
                          {cp.code}
                        </span>
                        <span className="text-[10px] font-extrabold text-amber-700">₹{cp.discount} OFF (Min ₹{cp.minOrder})</span>
                      </div>
                      <p className="font-bold text-slate-800 mt-1">{cp.title}</p>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const updated = { ...cp, active: !cp.active };
                          setCouponsList((prev) => prev.map((x) => (x.id === cp.id ? updated : x)));
                          updateDoc(doc(db, 'coupons', cp.id), { active: updated.active }).catch(() => {});
                          notify(updated.active ? 'Coupon Activated!' : 'Coupon Paused');
                        }}
                        className={`px-2.5 py-1 rounded-lg font-extrabold text-[10px] ${cp.active ? 'bg-emerald-100 text-[#15803D]' : 'bg-slate-200 text-slate-600'}`}
                      >
                        {cp.active ? 'ON' : 'OFF'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCouponId(cp.id);
                          setCpCode(cp.code);
                          setCpTitle(cp.title);
                          setCpDiscount(String(cp.discount));
                          setCpMinOrder(String(cp.minOrder));
                          setCpBadge(cp.badge || 'OFFER');
                        }}
                        className="p-2 text-[#15803D] bg-emerald-50 rounded-xl"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCoupon(cp.id)}
                        className="p-2 text-rose-600 bg-rose-50 rounded-xl"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

{/* 8. APPROVALS & DELETE SHOPS / FARMERS / DELIVERY PARTNERS */}
          {adminTab === 'approvals' && (
            <div className="space-y-2.5">
              {users
                .filter((u) => u.role === 'farmer' || u.role === 'wholesale' || u.role === 'retail' || u.role === 'restaurant' || u.role === 'delivery')
                .map((u) => (
                  <div key={u.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-extrabold uppercase bg-emerald-50 text-[#15803D] px-2 py-0.5 rounded">{u.role}</span>
                      <h4 className="font-extrabold text-sm mt-1 truncate">{u.name}</h4>
                      <p className="text-slate-500 truncate">{u.email} • +91 {u.mobile}</p>
                      <p className="text-[10px] text-slate-400">{u.village}</p>
                    </div>
                    <div className="flex items-center space-x-1.5 flex-shrink-0">
                      <button
                        onClick={() => {
                          const nextApproved = !u.approved;
                          setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, approved: nextApproved } : x)));
                          updateDoc(doc(db, 'users', u.id), { approved: nextApproved }).catch(() => {});
                          if (nextApproved && u.fcmToken) {
                            fetch('/api/send-push', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                tokens: [u.fcmToken],
                                title: 'Rythu Basket • Account Approved! 🎉',
                                body: `Namaste ${u.name}! Your ${u.role} account is approved. You can now accept orders!`,
                              }),
                            }).catch(() => {});
                          }
                          notify(nextApproved ? `${u.name} Approved!` : `${u.name} Approval Revoked`);
                        }}
                        className={`px-3.5 py-2 rounded-xl font-extrabold ${u.approved ? 'bg-emerald-50 text-[#15803D]' : 'bg-[#15803D] text-white'}`}
                      >
                        {u.approved ? 'Approved' : 'Approve'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUsers((prev) => prev.filter((x) => x.id !== u.id));
                          deleteDoc(doc(db, 'users', u.id)).catch(() => {});
                          setProducts((prev) => prev.filter((p) => p.sellerId !== u.id));
                          notify(`Deleted ${u.name} (${u.role})`);
                        }}
                        className="p-2 text-rose-600 bg-rose-50 rounded-xl"
                        title="Delete Shop / Partner"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* 9. CUSTOMER CONCERNS & REFUND PROCESSING (WALLET OR DIRECT PAYMENT METHOD) */}
          {adminTab === 'concernsRefunds' && (
            <div className="space-y-3">
              <div className="bg-white p-3.5 rounded-2xl border border-rose-200 flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-sm text-rose-800">Customer Concerns & Refunds</h3>
                  <p className="text-[10px] text-slate-500 font-bold">
                    Verify concern & refund via Customer Wallet or Direct Payment Method
                  </p>
                </div>
                <span className="bg-rose-100 text-rose-800 font-extrabold px-2.5 py-1 rounded-full text-[10px]">
                  {orderConcerns.length} Total
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1">
                {[
                  { id: 'all', label: `All (${orderConcerns.length})` },
                  { id: 'pending', label: `Pending (${orderConcerns.filter((c) => c.status !== 'Refunded' && c.status !== 'Rejected').length})` },
                  { id: 'refunded', label: `Resolved (${orderConcerns.filter((c) => c.status === 'Refunded').length})` },
                  { id: 'rejected', label: `Rejected (${orderConcerns.filter((c) => c.status === 'Rejected').length})` },
                ].map((tabItem) => (
                  <button
                    key={tabItem.id}
                    type="button"
                    onClick={() => setAdminConcernFilter(tabItem.id)}
                    className={`py-2 rounded-xl font-extrabold text-[9px] border transition ${                      adminConcernFilter === tabItem.id
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {tabItem.label}
                  </button>
                ))}
              </div>

              {orderConcerns.filter((cn) =>
                adminConcernFilter === 'pending'
                  ? cn.status !== 'Refunded' && cn.status !== 'Rejected'
                  : adminConcernFilter === 'refunded'
                  ? cn.status === 'Refunded'
                  : adminConcernFilter === 'rejected'
                  ? cn.status === 'Rejected'
                  : true
              ).length === 0 ? (
                <div className="bg-white rounded-2xl p-6 text-center text-slate-400 font-bold">
                  No concerns in this filter.
                </div>
              ) : (
                orderConcerns
                  .filter((cn) =>
                    adminConcernFilter === 'pending'
                      ? cn.status !== 'Refunded' && cn.status !== 'Rejected'
                      : adminConcernFilter === 'refunded'
                      ? cn.status === 'Refunded'
                      : adminConcernFilter === 'rejected'
                      ? cn.status === 'Rejected'
                      : true
                  )
                  .map((cn) => {
                  const isRefunded = cn.status === 'Refunded';
                  const isRejected = cn.status === 'Rejected';
                  return (
                    <div key={cn.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-200 space-y-2">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <div className="flex items-center flex-wrap gap-1">
                            <span className="font-extrabold text-slate-900">#{cn.orderId} • {cn.itemName}</span>
                            <span
                              className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${                                isRefunded
                                  ? 'bg-emerald-100 text-[#15803D]'
                                  : isRejected
                                  ? 'bg-rose-100 text-rose-700'
                                  : 'bg-amber-100 text-amber-900'
                              }`}
                            >
                              {isRefunded
                                ? cn.refundMethod === 'replacement'
                                  ? '✓ Replacement Issued'
                                  : `✓ Refunded ₹${cn.refundedAmount || 0}`
                                : isRejected
                                ? '✕ Rejected'
                                : cn.status || 'Pending'}
                            </span>
                          </div>
                          <p className="text-[11px] font-bold text-rose-700 mt-0.5">
                            Issue: {cn.issueType} • Call Lang: {cn.preferredCallLanguage || 'Telugu'}
                          </p>
                          <p className="text-[10px] text-slate-500 font-semibold">
                            Buyer: {cn.customerName} (+91 {cn.customerMobile}) • Paid Via: {cn.customerPaymentMethod || 'UPI / Wallet'}
                          </p>
                          {cn.proofPhoto && (
                            <img
                              src={cn.proofPhoto}
                              alt="Proof"
                              className="mt-1.5 h-16 w-24 rounded-xl object-cover border border-rose-200"
                            />
                          )}
                        </div>
                        <span className="font-extrabold text-[#15803D] text-xs flex-shrink-0">
                          ₹{cn.itemPrice || 0}
                        </span>
                      </div>

                      {isRefunded ? (
                        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2 text-[10px] font-extrabold text-[#0F5132]">
                          {cn.refundMethod === 'replacement'
                            ? `Replacement Approved for ${cn.itemName}`
                            : `Refunded ₹${cn.refundedAmount} via ${cn.refundMethod === 'wallet' ? 'Rythu Wallet' : `Direct Payment Method (${cn.customerPaymentMethod || 'Original Mode'})`}`}
                        </div>
                      ) : isRejected ? (
                        <div className="bg-rose-50 border border-rose-200 rounded-xl p-2 text-[10px] font-extrabold text-rose-800">
                          Rejected Reason: {cn.rejectionReason || 'Not eligible after verification'}
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setAdminVerifyStep('call_confirm');
                              setRefundMethodChoice('wallet');
                              setRefundAmountInput(String(cn.itemPrice || 30));
                              setRefundModal(cn);
                            }}
                            className="w-full bg-[#15803D] hover:bg-[#0F5132] text-white font-extrabold py-2.5 rounded-xl shadow-sm text-xs"
                          >
                            ✓ Verify
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRejectReasonInput('');
                              setRejectModalConcern(cn);
                            }}
                            className="w-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 font-extrabold py-2.5 rounded-xl text-xs"
                          >
                            ✕ Reject
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}

              {/* ADMIN REJECT CONCERN MODAL WITH REASON -> SENDS NOTIFICATION TO CUSTOMER */}
              {rejectModalConcern && (
                <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                  <div className="bg-white rounded-3xl p-5 max-w-sm w-full space-y-3.5 shadow-2xl border border-rose-200 text-xs">
                    <div className="flex items-start justify-between border-b pb-2.5">
                      <div>
                        <span className="bg-rose-100 text-rose-700 text-[9px] font-extrabold px-2 py-0.5 rounded uppercase">
                          Reject Concern
                        </span>
                        <h3 className="text-base font-extrabold text-slate-900 mt-1">Rejection Reason</h3>
                        <p className="text-[10px] font-bold text-slate-500">
                          Order #{rejectModalConcern.orderId} • {rejectModalConcern.itemName} ({rejectModalConcern.customerName})
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setRejectModalConcern(null)}
                        className="h-7 w-7 rounded-full bg-slate-100 text-slate-600 font-extrabold flex items-center justify-center"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-extrabold text-slate-600 uppercase block">
                        Enter Rejection Reason (Sent to Customer) *
                      </label>
                      <textarea
                        rows={3}
                        value={rejectReasonInput}
                        onChange={(e) => setRejectReasonInput(e.target.value)}
                        placeholder="e.g., Uploaded photo does not match ordered item / Product delivered in fresh condition."
                        className="w-full bg-slate-50 border border-rose-200 rounded-xl p-3 font-bold text-xs focus:outline-none"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={async () => {
                        const reasonClean = rejectReasonInput.trim();
                        if (!reasonClean) {
                          notify('Please enter a rejection reason!');
                          return;
                        }
                        const updatedRejected = {
                          ...rejectModalConcern,
                          status: 'Rejected',
                          rejectionReason: reasonClean,
                          rejectedAt: Date.now(),
                        };
                        setOrderConcerns((prev) =>
                          prev.map((c) => (c.id === rejectModalConcern.id ? updatedRejected : c))
                        );
                        await setDoc(doc(db, 'orderConcerns', rejectModalConcern.id), updatedRejected, { merge: true }).catch(() => {});

                        await notifyCustomerOrderStage(
                          { buyerId: rejectModalConcern.customerId, buyerFcmToken: '' },
                          'Concern Rejected',
                          `Your concern for ${rejectModalConcern.itemName} (Order #${rejectModalConcern.orderId}) was rejected. Reason: ${reasonClean}`
                        );

                        setRejectModalConcern(null);
                        notify(`Concern Rejected & Reason Notification sent to ${rejectModalConcern.customerName}!`);
                      }}
                      className="w-full bg-rose-600 hover:bg-rose-700 text-white font-extrabold py-3.5 rounded-2xl shadow-md text-xs"
                    >
                      Confirm Reject & Send Notification to Customer
                    </button>
                  </div>
                </div>
              )}

              {/* ADMIN VERIFY MODAL: STEP 1 CALL CUSTOMER TO CONFIRM REFUND OR REPLACEMENT -> STEP 2 ISSUE */}
              {refundModal && (
                <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                  <div className="bg-white rounded-3xl p-5 max-w-sm w-full space-y-3.5 shadow-2xl border border-emerald-100 text-xs">
                    <div className="flex items-start justify-between border-b pb-2.5">
                      <div>
                        <span className="bg-emerald-100 text-[#15803D] text-[9px] font-extrabold px-2 py-0.5 rounded uppercase">
                          {adminVerifyStep === 'call_confirm' ? 'Step 1 • Call Customer' : 'Step 2 • Refund / Replacement'}
                        </span>
                        <h3 className="text-base font-extrabold text-slate-900 mt-1">
                          {adminVerifyStep === 'call_confirm' ? 'Call Customer to Confirm' : 'Issue Refund / Replacement'}
                        </h3>
                        <p className="text-[10px] font-bold text-slate-500">
                          Order #{refundModal.orderId} • {refundModal.itemName} ({refundModal.customerName})
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setRefundModal(null)}
                        className="h-7 w-7 rounded-full bg-slate-100 text-slate-600 font-extrabold flex items-center justify-center"
                      >
                        ✕
                      </button>
                    </div>

                    {adminVerifyStep === 'call_confirm' ? (
                      <div className="space-y-3">
                        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 space-y-1">
                          <p className="font-extrabold text-[#0F5132]">
                            Customer: {refundModal.customerName} (+91 {refundModal.customerMobile})
                          </p>
                          <p className="text-[11px] font-bold text-slate-700">
                            Preferred Language: {refundModal.preferredCallLanguage || 'Telugu'} • Item Value: ₹{refundModal.itemPrice || 0}
                          </p>
                          <p className="text-[10px] text-slate-600">
                            Call customer to confirm whether they want a <strong>Refund</strong> or <strong>Replacement</strong>.
                          </p>
                        </div>

                        <a
                          href={`tel:${refundModal.customerMobile || '8328261103'}`}
                          onClick={() => setAdminVerifyStep('resolution_choice')}
                          className="w-full bg-[#15803D] hover:bg-[#0F5132] text-white font-extrabold py-3.5 rounded-2xl shadow-md flex items-center justify-center space-x-2 text-xs"
                        >
                          <Phone className="h-4 w-4 text-[#FDE047]" />
                          <span>Call Customer (+91 {refundModal.customerMobile})</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => setAdminVerifyStep('resolution_choice')}
                          className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold py-2.5 rounded-xl text-[11px]"
                        >
                          Already Called? Proceed to Refund / Replacement →
                        </button>
                      </div>
                    ) : (
                      <>

                    <div>
                      <label className="text-[10px] font-extrabold text-slate-500 uppercase block mb-1">
                        Refund Amount (₹)
                      </label>
                      <input
                        type="number"
                        value={refundAmountInput}
                        onChange={(e) => setRefundAmountInput(e.target.value)}
                        className="w-full bg-slate-50 border-2 border-emerald-200 rounded-xl px-3.5 py-2.5 font-extrabold text-sm text-[#15803D]"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-extrabold text-slate-500 uppercase block">
                        Select Refund Destination
                      </label>
                      <button
                        type="button"
                        onClick={() => setRefundMethodChoice('wallet')}
                        className={`w-full p-3 rounded-2xl border-2 text-left flex items-center justify-between transition ${                          refundMethodChoice === 'wallet'
                            ? 'border-[#15803D] bg-emerald-50'
                            : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div>
                          <p className="font-extrabold text-slate-900">1. Rythu Basket Wallet</p>
                          <p className="text-[10px] text-slate-500 font-semibold">Instant credit to customer wallet balance</p>
                        </div>
                        <span className="font-extrabold text-[#15803D]">Wallet</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRefundMethodChoice('direct_payment')}
                        className={`w-full p-3 rounded-2xl border-2 text-left flex items-center justify-between transition ${                          refundMethodChoice === 'direct_payment'
                            ? 'border-[#15803D] bg-emerald-50'
                            : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div>
                          <p className="font-extrabold text-slate-900">2. Direct Payment Method</p>
                          <p className="text-[10px] text-slate-500 font-semibold">
                            Credit to customer's accepted payment method ({refundModal.customerPaymentMethod || 'UPI / Card'})
                          </p>
                        </div>
                        <span className="font-extrabold text-[#15803D]">Direct</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          const amt = Number(refundAmountInput || 0);
                          if (amt <= 0) {
                            notify('Enter valid refund amount!');
                            return;
                          }
                          if (refundMethodChoice === 'wallet' && refundModal.customerId) {
                            const custObj = users.find((u) => u.id === refundModal.customerId);
                            const nextBal = Number(custObj?.wallet || 0) + amt;
                            setUsers((prev) =>
                              prev.map((u) => (u.id === refundModal.customerId ? { ...u, wallet: nextBal } : u))
                            );
                            await updateDoc(doc(db, 'users', refundModal.customerId), { wallet: nextBal }).catch(() => {});
                          }

                          const updatedConcern = {
                            ...refundModal,
                            status: 'Refunded',
                            refundedAmount: amt,
                            refundMethod: refundMethodChoice,
                            refundedAt: Date.now(),
                          };
                          setOrderConcerns((prev) => prev.map((c) => (c.id === refundModal.id ? updatedConcern : c)));
                          await setDoc(doc(db, 'orderConcerns', refundModal.id), updatedConcern, { merge: true }).catch(() => {});

                          await notifyCustomerOrderStage(
                            { buyerId: refundModal.customerId, buyerFcmToken: '' },
                            'Refund Processed',
                            `₹${amt} refunded for ${refundModal.itemName} (Order #${refundModal.orderId}) via ${refundMethodChoice === 'wallet' ? 'Rythu Wallet' : 'Direct Payment Method'}.`
                          );

                          setRefundModal(null);
                          notify(`₹${amt} Refunded via ${refundMethodChoice === 'wallet' ? 'Wallet' : 'Direct Payment Method'}!`);
                        }}
                        className="w-full bg-[#15803D] hover:bg-[#0F5132] text-white font-extrabold py-3 rounded-2xl shadow-md text-[11px]"
                      >
                        Issue Refund (₹{refundAmountInput || 0})
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          const updatedConcern = {
                            ...refundModal,
                            status: 'Refunded',
                            refundedAmount: Number(refundModal.itemPrice || 0),
                            refundMethod: 'replacement',
                            refundedAt: Date.now(),
                          };
                          setOrderConcerns((prev) => prev.map((c) => (c.id === refundModal.id ? updatedConcern : c)));
                          await setDoc(doc(db, 'orderConcerns', refundModal.id), updatedConcern, { merge: true }).catch(() => {});

                          await notifyCustomerOrderStage(
                            { buyerId: refundModal.customerId, buyerFcmToken: '' },
                            'Replacement Approved',
                            `Free Replacement approved for ${refundModal.itemName} (Order #${refundModal.orderId}) after second verification.`
                          );

                          setRefundModal(null);
                          notify(`Free Replacement Approved for ${refundModal.itemName}!`);
                        }}
                        className="w-full bg-sky-700 hover:bg-sky-800 text-white font-extrabold py-3 rounded-2xl shadow-md text-[11px]"
                      >
                        Issue Replacement
                      </button>
                    </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 10. DELIVERY, EARNINGS & REFUND REPORTS (DAY / WEEK / MONTH / CUSTOM DATE RANGE) */}
          {adminTab === 'reports' && (() => {
            const nowMs = Date.now();
            const dayAgoMs = nowMs - 24 * 60 * 60 * 1000;
            const weekAgoMs = nowMs - 7 * 24 * 60 * 60 * 1000;
            const monthAgoMs = nowMs - 30 * 24 * 60 * 60 * 1000;
            const startMs = reportStartDate ? new Date(`${reportStartDate}T00:00:00`).getTime() : 0;
            const endMs = reportEndDate ? new Date(`${reportEndDate}T23:59:59`).getTime() : nowMs;

            const isInSelectedRange = (ts) => {
              const t = Number(ts || nowMs);
              if (reportPeriod === 'day') return t >= dayAgoMs;
              if (reportPeriod === 'week') return t >= weekAgoMs;
              if (reportPeriod === 'month') return t >= monthAgoMs;
              return t >= startMs && t <= endMs;
            };

            const deliveredInRange = orders.filter(
              (o) => o.status === 'Delivered' && isInSelectedRange(o.deliveredAt || o.createdAt)
            );
            const totalDeliveredCount = deliveredInRange.length;
            const totalEarnedAmount = deliveredInRange.reduce((sum, o) => sum + Number(o.total || 0), 0);

            const refundsInRange = orderConcerns.filter(
              (c) => c.status === 'Refunded' && isInSelectedRange(c.refundedAt || c.createdAt)
            );
            const totalRefundAmount = refundsInRange.reduce((sum, c) => sum + Number(c.refundedAmount || 0), 0);
            const netEarningsAfterRefund = Math.max(0, totalEarnedAmount - totalRefundAmount);

            return (
              <div className="space-y-3">
                <div className="bg-white rounded-3xl p-4 shadow-sm border border-indigo-200 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-extrabold text-sm text-indigo-900">
                      Delivery, Earnings & Refund Report
                    </h3>
                    <div className="flex items-center space-x-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const csvRows = [
                            ['Order ID', 'Customer', 'Mobile', 'Date', 'Items', 'Total (INR)', 'Status'].join(','),
                            ...deliveredInRange.map((o) =>
                              [
                                o.id,
                                `"${(o.buyerName || '').replace(/"/g, '""')}"`,
                                o.buyerMobile || '',
                                `"${new Date(o.deliveredAt || o.createdAt || nowMs).toLocaleDateString('en-IN')}"`,
                                `"${(o.items || []).map((i) => `${i.qty}${i.unit || 'Kg'} ${i.name}`).join('; ').replace(/"/g, '""')}"`,
                                o.total || 0,
                                o.status || 'Delivered',
                              ].join(',')
                            ),
                            ['', '', '', '', 'TOTAL EARNED', totalEarnedAmount, ''].join(','),
                            ['', '', '', '', 'TOTAL REFUNDED', totalRefundAmount, ''].join(','),
                            ['', '', '', '', 'NET EARNINGS', netEarningsAfterRefund, ''].join(','),
                          ].join('\n');
                          const blob = new Blob([csvRows], { type: 'text/csv;charset=utf-8;' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `RythuBasket-Report-${reportPeriod}-${new Date().toISOString().slice(0, 10)}.csv`;
                          a.click();
                          URL.revokeObjectURL(url);
                          notify('Report CSV Downloaded!');
                        }}
                        className="bg-emerald-50 text-[#15803D] border border-emerald-200 px-2.5 py-1.5 rounded-xl font-extrabold text-[10px]"
                      >
                        ⬇ CSV
                      </button>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="bg-indigo-50 text-indigo-800 border border-indigo-200 px-2.5 py-1.5 rounded-xl font-extrabold text-[10px] flex items-center space-x-1"
                      >
                        <Printer className="h-3 w-3" />
                        <span>PDF</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { id: 'day', label: 'Day Wise' },
                      { id: 'week', label: 'Week Wise' },
                      { id: 'month', label: 'Month Wise' },
                      { id: 'custom', label: 'Custom' },
                    ].map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setReportPeriod(p.id)}
                        className={`py-2 rounded-xl font-extrabold text-[10px] border transition ${reportPeriod === p.id ? 'bg-indigo-700 text-white border-indigo-700' : 'bg-indigo-50/60 text-indigo-900 border-indigo-200'}`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  {reportPeriod === 'custom' && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-0.5">From Date</label>
                        <input
                          type="date"
                          value={reportStartDate}
                          onChange={(e) => setReportStartDate(e.target.value)}
                          className="w-full bg-slate-50 border rounded-xl px-2.5 py-2 font-bold text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-0.5">To Date</label>
                        <input
                          type="date"
                          value={reportEndDate}
                          onChange={(e) => setReportEndDate(e.target.value)}
                          className="w-full bg-slate-50 border rounded-xl px-2.5 py-2 font-bold text-xs"
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                    <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-2.5">
                      <p className="text-[10px] font-bold text-slate-600">Delivered Orders</p>
                      <p className="text-base font-extrabold text-[#15803D] mt-0.5">{totalDeliveredCount}</p>
                    </div>
                    <div className="bg-sky-50 border border-sky-200 rounded-2xl p-2.5">
                      <p className="text-[10px] font-bold text-slate-600">Amount Earned</p>
                      <p className="text-base font-extrabold text-sky-800 mt-0.5">₹{totalEarnedAmount}</p>
                    </div>
                    <div className="bg-rose-50 border border-rose-200 rounded-2xl p-2.5">
                      <p className="text-[10px] font-bold text-slate-600">Amount Refunded</p>
                      <p className="text-base font-extrabold text-rose-700 mt-0.5">₹{totalRefundAmount}</p>
                    </div>
                  </div>

                  <div className="bg-slate-900 text-white rounded-2xl p-3 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-[11px] text-slate-200 block">Net Earnings (After Refunds)</span>
                      <span className="font-extrabold text-sm text-[#FDE047]">₹{netEarningsAfterRefund}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const summaryText = `Rythu Basket Report (${reportPeriod.toUpperCase()})\nDelivered Orders: ${totalDeliveredCount}\nAmount Earned: ₹${totalEarnedAmount}\nAmount Refunded: ₹${totalRefundAmount}\nNet Earnings: ₹${netEarningsAfterRefund}`;
                        if (navigator.clipboard) navigator.clipboard.writeText(summaryText).catch(() => {});
                        notify('Report Summary Copied!');
                      }}
                      className="bg-white/15 hover:bg-white/25 text-white text-[10px] font-extrabold px-3 py-1.5 rounded-xl"
                    >
                      Copy Summary
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-extrabold text-xs text-slate-700 px-1">
                    Delivered Orders in Selected Period ({deliveredInRange.length})
                  </h4>
                  {deliveredInRange.length === 0 ? (
                    <div className="bg-white rounded-2xl p-5 text-center text-slate-400 font-bold">
                      No delivered orders found for this period.
                    </div>
                  ) : (
                    deliveredInRange.map((ord) => (
                      <div key={ord.id} className="bg-white rounded-2xl p-3 border border-slate-100 flex items-center justify-between">
                        <div>
                          <p className="font-extrabold text-slate-900">#{ord.id} • {ord.buyerName}</p>
                          <p className="text-[10px] text-slate-500">
                            {new Date(ord.deliveredAt || ord.createdAt || nowMs).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })} • {(ord.items || []).map((i) => `${i.qty}${i.unit || 'Kg'} ${i.name}`).join(', ')}
                          </p>
                        </div>
                        <span className="font-extrabold text-[#15803D] text-xs">+₹{ord.total || 0}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })()}

          {/* SELLER PAYOUT & EXCEL LEDGER TAB */}
          {adminTab === 'payouts' && (() => {
            const allSellers = users.filter((u) => ['farmer', 'wholesale', 'retail', 'restaurant'].includes(u.role));
            const deliveredOrdersAll = orders.filter((o) => o.status === 'Delivered');
            const commPct = Math.max(0, Math.min(100, Number(adminCommissionPct) || 0));

            const maskBankOrUpi = (u) => {
              if (u?.bankAccount && String(u.bankAccount).trim().length > 0) {
                const cleanAcc = String(u.bankAccount).replace(/\s+/g, '');
                const last5 = cleanAcc.slice(-5);
                return `A/C ****${last5}${u.ifscCode ? ` (${u.ifscCode})` : ''}`;
              }
              if (u?.upiId && String(u.upiId).trim().length > 0) {
                return `UPI: ${u.upiId}`;
              }
              return 'Not Provided';
            };

            const getSellerLedgerRow = (seller) => {
              let grossSales = 0;
              let orderCount = 0;

              deliveredOrdersAll.forEach((ord) => {
                const stops = ord.pickupStops || [];
                const matchedStops = stops.filter(
                  (st) =>
                    st.acceptedByUserId === seller.id ||
                    st.sellerId === seller.id ||
                    (st.sellerRole === seller.role &&
                      (st.sellerName || '').toLowerCase().includes((seller.name || '').toLowerCase()))
                );
                if (matchedStops.length > 0) {
                  orderCount += 1;
                  matchedStops.forEach((st) => {
                    grossSales += Number(st.stopSubtotal || 0);
                  });
                } else if (ord.sellerId === seller.id) {
                  orderCount += 1;
                  grossSales += Number(ord.total || 0);
                }
              });

              const sellerOrderIds = new Set(
                deliveredOrdersAll
                  .filter((ord) => {
                    const stops = ord.pickupStops || [];
                    return (
                      ord.sellerId === seller.id ||
                      stops.some(
                        (st) =>
                          st.acceptedByUserId === seller.id ||
                          st.sellerId === seller.id ||
                          (st.sellerRole === seller.role &&
                            (st.sellerName || '').toLowerCase().includes((seller.name || '').toLowerCase()))
                      )
                    );
                  })
                  .map((o) => o.id)
              );

              const refundDeducted = orderConcerns
                .filter((c) => c.status === 'Refunded' && sellerOrderIds.has(c.orderId))
                .reduce((sum, c) => sum + Number(c.refundedAmount || c.itemPrice || 0), 0);

              const roleCommPct = getSellerCommissionRateByRole(seller.role, commPct);
              const netAfterRefunds = Math.max(0, grossSales - refundDeducted);
              const commissionDeducted = Math.round((netAfterRefunds * roleCommPct) / 100);
              const alreadyPaid = payoutRecords
                .filter((pr) => pr.sellerId === seller.id)
                .reduce((sum, pr) => sum + Number(pr.netPaidAmount || 0), 0);

              const netPayable = Math.max(0, netAfterRefunds - commissionDeducted - alreadyPaid);

              return {
                seller,
                roleCommPct,
                orderCount,
                grossSales,
                refundDeducted,
                commissionDeducted,
                alreadyPaid,
                netPayable,
                bankOrUpiMasked: maskBankOrUpi(seller),
              };
            };

            const allLedgerRows = allSellers.map(getSellerLedgerRow);
            const filteredLedgerRows =
              selectedPayoutSellerId === 'ALL'
                ? allLedgerRows
                : allLedgerRows.filter((r) => r.seller.id === selectedPayoutSellerId);

            const summaryTotals = filteredLedgerRows.reduce(
              (acc, r) => ({
                orders: acc.orders + r.orderCount,
                gross: acc.gross + r.grossSales,
                refunds: acc.refunds + r.refundDeducted,
                commission: acc.commission + r.commissionDeducted,
                alreadyPaid: acc.alreadyPaid + r.alreadyPaid,
                netPayable: acc.netPayable + r.netPayable,
              }),
              { orders: 0, gross: 0, refunds: 0, commission: 0, alreadyPaid: 0, netPayable: 0 }
            );

            const sendAutomaticSellerStatementEmailAndAlert = async (entry, row) => {
              const sellerEmail = row.seller?.email || '';
              const totalAlreadyPaidAfter = Number(row.alreadyPaid || 0) + Number(entry.netPaidAmount || 0);
              const remainingBalanceAfter = Math.max(0, Number(row.netPayable || 0) - Number(entry.netPaidAmount || 0));
              const payStatusAfter = remainingBalanceAfter > 0 ? 'Pending' : 'Fully Paid';

              const stmtPayloadObj = {
                payoutId: entry.id,
                paidDateStr: entry.paidDateStr,
                sellerName: row.seller.name,
                sellerType: row.seller.role.charAt(0).toUpperCase() + row.seller.role.slice(1),
                mobile: row.seller.mobile || '',
                bankOrUpi: row.bankOrUpiMasked,
                ordersDelivered: row.orderCount,
                totalSales: row.grossSales,
                refunds: row.refundDeducted,
                commissionPct: row.roleCommPct,
                commission: row.commissionDeducted,
                amountPaidNow: entry.netPaidAmount,
                alreadyPaid: totalAlreadyPaidAfter,
                balanceToPay: remainingBalanceAfter,
                paymentStatus: payStatusAfter,
              };

              const stmtPdfLink = `https://rythu-market.vercel.app/?sellerStatement=${encodeURIComponent(
                JSON.stringify(stmtPayloadObj)
              )}`;

              // Save Seller Statement Alert in Firestore so Seller can view/print Statement PDF anytime in app
              const stmtAlertId = 'stmt_alert_' + Date.now() + '_' + Math.floor(10 + Math.random() * 89);
              const stmtAlertObj = {
                id: stmtAlertId,
                category: 'seller_statement',
                tag: `PAYOUT STATEMENT • ₹${entry.netPaidAmount}`,
                targetUserId: row.seller.id,
                message: `Payout of ₹${entry.netPaidAmount} settled to ${row.bankOrUpiMasked}. Statement ID: ${entry.id}`,
                statementData: stmtPayloadObj,
                statementPdfUrl: stmtPdfLink,
                createdAt: Date.now(),
                date: entry.paidDateStr,
              };
              setBroadcastOffers((prev) => [stmtAlertObj, ...prev]);
              await setDoc(doc(db, 'broadcastOffers', stmtAlertId), stmtAlertObj).catch(() => {});

              if (row.seller?.fcmToken) {
                await sendPushNotificationToTokens(
                  [row.seller.fcmToken],
                  `Rythu Basket • Payout ₹${entry.netPaidAmount} Sent`,
                  `Seller Statement #${entry.id}: ₹${entry.netPaidAmount} settled (${row.bankOrUpiMasked}).`
                );
              }
            };

            const handleRecordSellerPayout = async (row) => {
              if (row.netPayable <= 0) {
                notify(`No pending payout amount for ${row.seller.name}.`);
                return;
              }
              const payoutId = 'PAY-' + Date.now();
              const entry = {
                id: payoutId,
                sellerId: row.seller.id,
                sellerName: row.seller.name,
                sellerRole: row.seller.role.toUpperCase(),
                sellerMobile: row.seller.mobile || '',
                bankOrUpiMasked: row.bankOrUpiMasked,
                grossSales: row.grossSales,
                refundDeducted: row.refundDeducted,
                commissionPct: row.roleCommPct,
                commissionDeducted: row.commissionDeducted,
                netPaidAmount: row.netPayable,
                paidByAdmin: currentUser.name,
                paidAt: Date.now(),
                paidDateStr: new Date().toLocaleString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              };

              setPayoutRecords((prev) => [entry, ...prev]);
              await setDoc(doc(db, 'sellerPayouts', payoutId), entry).catch(() => {});

              const nextWallet = Math.max(0, Number(row.seller.wallet || 0) - row.netPayable);
              setUsers((prev) =>
                prev.map((u) => (u.id === row.seller.id ? { ...u, wallet: nextWallet } : u))
              );
              await updateDoc(doc(db, 'users', row.seller.id), { wallet: nextWallet }).catch(() => {});

              await sendAutomaticSellerStatementEmailAndAlert(entry, row);
              notify(`Paid ₹${row.netPayable} to ${row.seller.name} & Seller Statement PDF sent!`);
            };

            const handlePayAllFilteredSellers = async () => {
              const payableList = filteredLedgerRows.filter((r) => r.netPayable > 0);
              if (payableList.length === 0) {
                notify('All selected sellers are already settled (₹0 pending).');
                return;
              }
              for (const r of payableList) {
                await handleRecordSellerPayout(r);
              }
              notify(`Settled payouts & sent Statement PDFs for ${payableList.length} seller(s)!`);
            };

            const handleDownloadSellerPayoutExcel = async () => {
              const ExcelJS = window.ExcelJS;
              if (!ExcelJS) {
                notify('Excel generator loading... please tap Download again in 2 seconds.');
                return;
              }

              const wb = new ExcelJS.Workbook();
              wb.creator = 'Rythu Basket';
              wb.created = new Date();

              const thinBorder = {
                top: { style: 'thin', color: { argb: 'FFBDBDBD' } },
                left: { style: 'thin', color: { argb: 'FFBDBDBD' } },
                bottom: { style: 'thin', color: { argb: 'FFBDBDBD' } },
                right: { style: 'thin', color: { argb: 'FFBDBDBD' } },
              };
              const rupeeFmt = '₹#,##0.00';

              // ===============================================================
              // TAB 1: Seller Summary (Exact Template Design & Formulas)
              // ===============================================================
              const wsSum = wb.addWorksheet('Seller Summary');
              wsSum.columns = [
                { width: 28 },
                { width: 15 },
                { width: 18 },
                { width: 29 },
                { width: 19 },
                { width: 16 },
                { width: 17 },
                { width: 20 },
                { width: 16 },
                { width: 18 },
                { width: 18 },
              ];

              wsSum.mergeCells('A1:K1');
              const titleSum = wsSum.getCell('A1');
              titleSum.value = 'SELLER PAYMENT SUMMARY';
              titleSum.font = { name: 'Cambria', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
              titleSum.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1B5E20' } };
              titleSum.alignment = { horizontal: 'center', vertical: 'center' };
              wsSum.getRow(1).height = 30;

              wsSum.getCell('A2').value = 'Commission Rate:';
              wsSum.getCell('A2').font = { name: 'Cambria', size: 11, bold: true };
              wsSum.getCell('B2').value = commPct / 100;
              wsSum.getCell('B2').numFmt = '0.0%';
              wsSum.getCell('B2').font = { name: 'Cambria', size: 11, bold: true, color: { argb: 'FF1B5E20' } };

              const sumHeaders = [
                'Seller Name',
                'Seller Type',
                'Mobile Number',
                'Bank A/C (Last 5) / UPI ID',
                'Orders Delivered',
                'Total Sales',
                'Less: Refunds',
                'Less: Commission',
                'Already Paid',
                'Balance To Pay',
                'Payment Status',
              ];
              const hRow = wsSum.getRow(4);
              sumHeaders.forEach((h, i) => {
                const c = hRow.getCell(i + 1);
                c.value = h;
                c.font = { name: 'Cambria', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
                c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E7D32' } };
                c.alignment = { horizontal: 'center', vertical: 'center' };
                c.border = thinBorder;
              });

              const maxSummaryRows = Math.max(50, filteredLedgerRows.length + 10);
              for (let idx = 0; idx < maxSummaryRows; idx++) {
                const rNum = 5 + idx;
                const rowObj = wsSum.getRow(rNum);
                const item = filteredLedgerRows[idx];

                if (item) {
                  const roleCap = item.seller.role.charAt(0).toUpperCase() + item.seller.role.slice(1);
                  rowObj.getCell(1).value = item.seller.name;
                  rowObj.getCell(2).value = roleCap;
                  rowObj.getCell(3).value = String(item.seller.mobile || '');
                  rowObj.getCell(3).numFmt = '@';
                  rowObj.getCell(4).value = item.bankOrUpiMasked;
                  rowObj.getCell(5).value = Number(item.orderCount || 0);
                  rowObj.getCell(5).numFmt = '0';
                  rowObj.getCell(6).value = Number(item.grossSales || 0);
                  rowObj.getCell(7).value = Number(item.refundDeducted || 0);
                }

                rowObj.getCell(8).value = {
                  formula: `IF(A${rNum}="","",ROUND((F${rNum}-G${rNum})*IF(B${rNum}="Farmer",0.03,IF(B${rNum}="Retail",0.04,0.05)),0))`,
                  result: item ? Number(item.commissionDeducted || 0) : undefined,
                };
                rowObj.getCell(9).value = {
                  formula: `IF(A${rNum}="","",SUMIF(Payments!$C$6:$C$205,A${rNum},Payments!$D$6:$D$205))`,
                  result: item ? Number(item.alreadyPaid || 0) : undefined,
                };
                rowObj.getCell(10).value = {
                  formula: `IF(A${rNum}="","",F${rNum}-G${rNum}-H${rNum}-I${rNum})`,
                  result: item ? Number(item.netPayable || 0) : undefined,
                };
                rowObj.getCell(11).value = {
                  formula: `IF(A${rNum}="","",IF(J${rNum}>0,"Pending",IF(J${rNum}<0,"Excess Paid","Fully Paid")))`,
                  result: item ? (item.netPayable > 0 ? 'Pending' : 'Fully Paid') : undefined,
                };

                for (let colIdx = 1; colIdx <= 11; colIdx++) {
                  const cell = rowObj.getCell(colIdx);
                  cell.font = { name: 'Cambria', size: 11 };
                  cell.alignment = { horizontal: 'center', vertical: 'center' };
                  cell.border = thinBorder;
                  if (colIdx >= 6 && colIdx <= 10) cell.numFmt = rupeeFmt;
                  if (colIdx <= 7 && item) {
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFDE7' } };
                  } else if (colIdx >= 8) {
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F8E9' } };
                  }
                }
              }

              // ===============================================================
              // TAB 2: Payments (Exact Template Design & Formulas)
              // ===============================================================
              const wsPay = wb.addWorksheet('Payments');
              wsPay.columns = [
                { width: 24 },
                { width: 28 },
                { width: 30 },
                { width: 18 },
                { width: 22 },
                { width: 32 },
              ];

              wsPay.mergeCells('A1:F1');
              const titlePay = wsPay.getCell('A1');
              titlePay.value = 'PAYMENT HISTORY';
              titlePay.font = { name: 'Cambria', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
              titlePay.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1B5E20' } };
              titlePay.alignment = { horizontal: 'center', vertical: 'center' };
              wsPay.getRow(1).height = 30;

              wsPay.getCell('A3').value = 'TOTAL';
              wsPay.getCell('A3').font = { name: 'Cambria', size: 11, bold: true };
              wsPay.getCell('A3').alignment = { horizontal: 'center', vertical: 'center' };
              wsPay.getCell('A3').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF9C4' } };
              wsPay.getCell('A3').border = thinBorder;

              const relevantHistory =
                selectedPayoutSellerId === 'ALL'
                  ? payoutRecords
                  : payoutRecords.filter((p) => p.sellerId === selectedPayoutSellerId);

              const totalPaidSum = relevantHistory.reduce((s, h) => s + Number(h.netPaidAmount || 0), 0);
              wsPay.getCell('D3').value = { formula: 'SUBTOTAL(109,D6:D205)', result: totalPaidSum };
              wsPay.getCell('D3').font = { name: 'Cambria', size: 11, bold: true };
              wsPay.getCell('D3').alignment = { horizontal: 'center', vertical: 'center' };
              wsPay.getCell('D3').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF9C4' } };
              wsPay.getCell('D3').numFmt = rupeeFmt;
              wsPay.getCell('D3').border = thinBorder;

              const payHeaders = ['Payment ID', 'Payment Date & Time', 'Seller Name', 'Amount Paid', 'Processed By', 'Remarks'];
              const phRow = wsPay.getRow(5);
              payHeaders.forEach((h, i) => {
                const c = phRow.getCell(i + 1);
                c.value = h;
                c.font = { name: 'Cambria', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
                c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E7D32' } };
                c.alignment = { horizontal: 'center', vertical: 'center' };
                c.border = thinBorder;
              });

              relevantHistory.forEach((h, idx) => {
                const rObj = wsPay.getRow(6 + idx);
                rObj.getCell(1).value = h.id;
                rObj.getCell(2).value = h.paidDateStr;
                rObj.getCell(3).value = h.sellerName;
                rObj.getCell(4).value = Number(h.netPaidAmount || 0);
                rObj.getCell(4).numFmt = rupeeFmt;
                rObj.getCell(5).value = h.paidByAdmin || currentUser.name;
                rObj.getCell(6).value = `${h.bankOrUpiMasked} | Sales ₹${h.grossSales} - Ref ₹${h.refundDeducted} - Comm ₹${h.commissionDeducted}`;
                for (let c = 1; c <= 6; c++) {
                  const cell = rObj.getCell(c);
                  cell.font = { name: 'Cambria', size: 11 };
                  cell.alignment = { horizontal: 'center', vertical: 'center' };
                  cell.border = thinBorder;
                  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFDE7' } };
                }
              });

              // ===============================================================
              // TAB 3: Statement (Exact 2-Column Template with Seller Dropdown)
              // ===============================================================
              const wsStmt = wb.addWorksheet('Statement');
              wsStmt.columns = [{ width: 34 }, { width: 40 }];

              wsStmt.mergeCells('A1:B1');
              const titleStmt = wsStmt.getCell('A1');
              titleStmt.value = 'RYTHU BASKET - SELLER STATEMENT';
              titleStmt.font = { name: 'Cambria', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
              titleStmt.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1B5E20' } };
              titleStmt.alignment = { horizontal: 'center', vertical: 'center' };
              wsStmt.getRow(1).height = 30;

              const defaultStmtRow = filteredLedgerRows[0];
              wsStmt.getCell('A3').value = 'Seller ';
              wsStmt.getCell('A3').font = { name: 'Cambria', size: 11, bold: true };
              wsStmt.getCell('A3').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE8F5E9' } };
              wsStmt.getCell('A3').alignment = { horizontal: 'center', vertical: 'center' };
              wsStmt.getCell('A3').border = thinBorder;

              wsStmt.getCell('B3').value = defaultStmtRow ? defaultStmtRow.seller.name : '';
              wsStmt.getCell('B3').font = { name: 'Cambria', size: 11, bold: true };
              wsStmt.getCell('B3').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFDE7' } };
              wsStmt.getCell('B3').alignment = { horizontal: 'center', vertical: 'center' };
              wsStmt.getCell('B3').border = thinBorder;
              if (filteredLedgerRows.length > 0) {
                wsStmt.getCell('B3').dataValidation = {
                  type: 'list',
                  allowBlank: true,
                  formulae: [`='Seller Summary'!$A$5:$A$${4 + filteredLedgerRows.length}`],
                };
              }

              const stmtFields = [
                { row: 5, label: 'Seller Type', colIdx: 2, isText: true, cached: defaultStmtRow ? (defaultStmtRow.seller.role.charAt(0).toUpperCase() + defaultStmtRow.seller.role.slice(1)) : '' },
                { row: 6, label: 'Mobile Number', colIdx: 3, isText: true, cached: defaultStmtRow?.seller?.mobile || '' },
                { row: 7, label: 'Bank A/C (Last 5) / UPI ID', colIdx: 4, isText: true, cached: defaultStmtRow?.bankOrUpiMasked || '' },
                { row: 8, label: 'Orders Delivered', colIdx: 5, numFmt: '0', cached: defaultStmtRow?.orderCount ?? '' },
                { row: 9, label: 'Total Sales', colIdx: 6, numFmt: rupeeFmt, cached: defaultStmtRow?.grossSales ?? '' },
                { row: 10, label: 'Less: Refunds', colIdx: 7, numFmt: rupeeFmt, cached: defaultStmtRow?.refundDeducted ?? '' },
                { row: 11, label: 'Less: Commission', colIdx: 8, numFmt: rupeeFmt, cached: defaultStmtRow?.commissionDeducted ?? '' },
                { row: 12, label: 'Already Paid', colIdx: 9, numFmt: rupeeFmt, cached: defaultStmtRow?.alreadyPaid ?? '' },
                { row: 13, label: 'Balance To Pay', colIdx: 10, numFmt: rupeeFmt, cached: defaultStmtRow?.netPayable ?? '' },
                { row: 14, label: 'Payment Status', colIdx: 11, isText: true, cached: defaultStmtRow ? (defaultStmtRow.netPayable > 0 ? 'Pending' : 'Fully Paid') : '' },
              ];

              stmtFields.forEach((sf) => {
                const cA = wsStmt.getCell(`A${sf.row}`);
                cA.value = sf.label;
                cA.font = { name: 'Cambria', size: 11, bold: true };
                cA.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE8F5E9' } };
                cA.alignment = { horizontal: 'center', vertical: 'center' };
                cA.border = thinBorder;

                const cB = wsStmt.getCell(`B${sf.row}`);
                const formulaStr = sf.isText
                  ? `IFERROR(INDEX('Seller Summary'!$A$5:$K$204,MATCH($B$3,'Seller Summary'!$A$5:$A$204,0),${sf.colIdx})&"","")`
                  : `IFERROR(INDEX('Seller Summary'!$A$5:$K$204,MATCH($B$3,'Seller Summary'!$A$5:$A$204,0),${sf.colIdx}),"")`;
                cB.value = { formula: formulaStr, result: sf.cached };
                cB.font = { name: 'Cambria', size: 11 };
                cB.alignment = { horizontal: 'center', vertical: 'center' };
                cB.border = thinBorder;
                if (sf.numFmt) cB.numFmt = sf.numFmt;
              });

              wsStmt.getCell('A17').value = 'Authorised Signature: ____________';
              wsStmt.getCell('B17').value = 'Seller Signature: ____________';

              const buffer = await wb.xlsx.writeBuffer();
              const blob = new Blob([buffer], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
              });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              const fileSlug =
                selectedPayoutSellerId === 'ALL'
                  ? 'All_Sellers'
                  : (filteredLedgerRows[0]?.seller?.name || 'Seller').replace(/[^a-zA-Z0-9]/g, '_');
              a.href = url;
              a.download = `Rythu_Basket_Seller_Payout_${fileSlug}_${new Date().toISOString().slice(0, 10)}.xlsx`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
              notify('Downloaded styled .xlsx Excel workbook (Seller Summary, Payments, Statement)!');
            };

            // Platform Weekly & Overall Profit & Loss Calculation
            const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
            const weeklyDelivered = deliveredOrdersAll.filter(
              (o) => Number(o.deliveredAt || o.createdAt || 0) >= sevenDaysAgo
            );

            const calcPlatformProfitMetrics = (ordList) => {
              let grossProductSales = 0;
              let sellerCommissionEarned = 0;
              let deliveryFeeCollected = 0;
              let handlingFeeCollected = 0;
              let riderPayoutCost = 0;

              ordList.forEach((ord) => {
                const stops = ord.pickupStops || [];
                if (stops.length > 0) {
                  stops.forEach((st) => {
                    const sub = Number(st.stopSubtotal || 0);
                    const rate = getSellerCommissionRateByRole(st.sellerRole, commPct);
                    grossProductSales += sub;
                    sellerCommissionEarned += Math.round((sub * rate) / 100);
                  });
                } else {
                  const sub = Number(ord.total || 0);
                  grossProductSales += sub;
                  sellerCommissionEarned += Math.round((sub * 4) / 100);
                }
                deliveryFeeCollected += Number(ord.deliveryFee || 0);
                handlingFeeCollected += Number(ord.handlingFee || (ord.buyerRole === 'customer' ? 5 : 0));
                riderPayoutCost += Number(ord.totalRiderPayout || calculateRiderDistanceFee(ord.distanceKm || 2.4));
              });

              const ordIds = new Set(ordList.map((o) => o.id));
              const refundsApproved = orderConcerns
                .filter((c) => c.status === 'Refunded' && ordIds.has(c.orderId))
                .reduce((s, c) => s + Number(c.refundedAmount || c.itemPrice || 0), 0);

              const totalPlatformRevenue = sellerCommissionEarned + deliveryFeeCollected + handlingFeeCollected;
              const netPlatformProfit = totalPlatformRevenue - riderPayoutCost;
              return {
                count: ordList.length,
                grossProductSales,
                sellerCommissionEarned,
                deliveryFeeCollected,
                handlingFeeCollected,
                totalPlatformRevenue,
                riderPayoutCost,
                refundsApproved,
                netPlatformProfit,
              };
            };

            const weeklyProfit = calcPlatformProfitMetrics(weeklyDelivered);
            const overallProfit = calcPlatformProfitMetrics(deliveredOrdersAll);

            // Delivery Partner Payout Rows (with COD Cash in Hand Deduction)
            const allRiders = users.filter((u) => u.role === 'delivery');
            const riderLedgerRows = allRiders.map((rider) => {
              const riderDelivered = deliveredOrdersAll.filter((o) => o.driverMobile === rider.mobile);
              const grossRiderEarned = riderDelivered.reduce(
                (s, o) => s + Number(o.totalRiderPayout || calculateRiderDistanceFee(o.distanceKm || 2.4)),
                0
              );
              const riderPayoutRecs = payoutRecords.filter(
                (pr) => pr.sellerId === rider.id || pr.sellerMobile === rider.mobile
              );
              const riderAlreadyPaid = riderPayoutRecs.reduce(
                (s, pr) => s + Number(pr.netPaidAmount || 0),
                0
              );
              const grossCodCash = riderDelivered
                .filter((o) => {
                  const pm = (o.paymentMethod || o.payMode || '').toString().toLowerCase();
                  return (pm === 'cod' || pm.includes('cash')) && o.collectionMethod !== 'qr';
                })
                .reduce((s, o) => s + Number(o.total || 0), 0);
              const alreadyDeductedCod = riderPayoutRecs.reduce(
                (s, pr) => s + Number(pr.codCashDeducted || 0),
                0
              );
              const codCashInHand = Math.max(0, grossCodCash - alreadyDeductedCod);
              const rawBalance = grossRiderEarned - riderAlreadyPaid - codCashInHand;
              const riderNetPayable = Math.max(0, rawBalance);
              const riderOwesAdmin = rawBalance < 0 ? Math.abs(rawBalance) : 0;
              return {
                rider,
                deliveriesCount: riderDelivered.length,
                grossRiderEarned,
                riderAlreadyPaid,
                codCashInHand,
                riderNetPayable,
                riderOwesAdmin,
                bankOrUpiMasked: maskBankOrUpi(rider),
              };
            });

            const handleRecordRiderPayout = async (rRow) => {
              if (rRow.riderNetPayable <= 0 && rRow.codCashInHand <= 0) {
                notify(`No pending payout or COD cash to settle for ${rRow.rider.name}.`);
                return;
              }
              const payoutId = 'RPAY-' + Date.now();
              const paidDateStr = new Date().toLocaleString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });
              const entry = {
                id: payoutId,
                sellerId: rRow.rider.id,
                sellerName: rRow.rider.name,
                sellerRole: 'DELIVERY',
                sellerMobile: rRow.rider.mobile || '',
                bankOrUpiMasked: rRow.bankOrUpiMasked,
                grossSales: rRow.grossRiderEarned,
                refundDeducted: 0,
                commissionPct: 0,
                commissionDeducted: 0,
                codCashDeducted: rRow.codCashInHand,
                netPaidAmount: rRow.riderNetPayable,
                paidByAdmin: currentUser.name,
                paidAt: Date.now(),
                paidDateStr,
              };
              setPayoutRecords((prev) => [entry, ...prev]);
              await setDoc(doc(db, 'sellerPayouts', payoutId), entry).catch(() => {});

              const totalSettledFromWallet = rRow.riderNetPayable + rRow.codCashInHand;
              const nextWallet = Math.max(0, Number(rRow.rider.wallet || 0) - totalSettledFromWallet);
              setUsers((prev) =>
                prev.map((u) => (u.id === rRow.rider.id ? { ...u, wallet: nextWallet } : u))
              );
              await updateDoc(doc(db, 'users', rRow.rider.id), { wallet: nextWallet }).catch(() => {});
              notify(
                rRow.riderNetPayable > 0
                  ? `Settled ₹${rRow.riderNetPayable} to ${rRow.rider.name} (after deducting ₹${rRow.codCashInHand} COD cash in hand)!`
                  : `Settled ₹${rRow.codCashInHand} COD Cash Handover from ${rRow.rider.name}!`
              );
            };

            return (
              <div className="space-y-3.5">
                {/* PLATFORM PROFIT & LOSS SUMMARY (WEEKLY & OVERALL) */}
                <div className="bg-slate-900 text-white rounded-3xl p-4 shadow-md space-y-3 border border-emerald-500/30">
                  <div className="flex items-center justify-between border-b border-white/15 pb-2">
                    <div>
                      <span className="bg-[#FDE047] text-slate-900 text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase">
                        Platform P&L Ledger
                      </span>
                      <h3 className="text-sm font-extrabold mt-1">Rythu Basket Profit & Loss</h3>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-emerald-200 block">7-Day Net Profit</span>
                      <span className={`text-base font-extrabold ${weeklyProfit.netPlatformProfit >= 0 ? 'text-[#4ADE80]' : 'text-rose-400'}`}>
                        {weeklyProfit.netPlatformProfit >= 0 ? `+₹${weeklyProfit.netPlatformProfit}` : `-₹${Math.abs(weeklyProfit.netPlatformProfit)}`}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <div className="bg-white/10 rounded-2xl p-2.5 space-y-1">
                      <p className="font-extrabold text-[#FDE047]">Last 7 Days ({weeklyProfit.count} Orders)</p>
                      <p className="flex justify-between"><span>Seller Comm (3/4/5%):</span><strong>+₹{weeklyProfit.sellerCommissionEarned}</strong></p>
                      <p className="flex justify-between"><span>Delivery + Handling:</span><strong>+₹{weeklyProfit.deliveryFeeCollected + weeklyProfit.handlingFeeCollected}</strong></p>
                      <p className="flex justify-between text-rose-200"><span>(-) Rider Payouts:</span><strong>-₹{weeklyProfit.riderPayoutCost}</strong></p>
                      <p className="flex justify-between border-t border-white/15 pt-1 font-extrabold text-emerald-300">
                        <span>Weekly Net:</span><span>₹{weeklyProfit.netPlatformProfit}</span>
                      </p>
                    </div>

                    <div className="bg-white/10 rounded-2xl p-2.5 space-y-1">
                      <p className="font-extrabold text-[#FDE047]">Overall Total ({overallProfit.count} Orders)</p>
                      <p className="flex justify-between"><span>Seller Comm (3/4/5%):</span><strong>+₹{overallProfit.sellerCommissionEarned}</strong></p>
                      <p className="flex justify-between"><span>Delivery + Handling:</span><strong>+₹{overallProfit.deliveryFeeCollected + overallProfit.handlingFeeCollected}</strong></p>
                      <p className="flex justify-between text-rose-200"><span>(-) Rider Payouts:</span><strong>-₹{overallProfit.riderPayoutCost}</strong></p>
                      <p className="flex justify-between border-t border-white/15 pt-1 font-extrabold text-emerald-300">
                        <span>Total Net:</span><span>₹{overallProfit.netPlatformProfit}</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* DELIVERY PARTNER PAYOUT SETTLEMENT (WITH COD CASH IN HAND DEDUCTION) */}
                <div className="bg-white rounded-3xl p-4 shadow-sm border border-purple-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">🛵 Delivery Partner Payouts ({riderLedgerRows.length})</h3>
                      <p className="text-[10px] font-bold text-slate-500">≤3 km: ₹25 • &gt;3 km: ₹5/km • COD Cash in Hand auto-deducted</p>
                    </div>
                  </div>
                  {riderLedgerRows.length === 0 ? (
                    <p className="text-[11px] font-bold text-slate-400">No registered delivery partners yet.</p>
                  ) : (
                    riderLedgerRows.map((rr) => (
                      <div key={rr.rider.id} className="bg-purple-50/50 border border-purple-100 rounded-2xl p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-extrabold text-slate-900 text-xs">{rr.rider.name}</h4>
                            <p className="text-[10px] font-bold text-slate-500">
                              {rr.deliveriesCount} Deliveries • {rr.bankOrUpiMasked}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="text-[9px] font-bold text-slate-400 block">
                              {rr.riderOwesAdmin > 0 ? 'Rider Owes Admin' : 'Net Payable'}
                            </span>
                            <span className={`text-sm font-extrabold ${rr.riderOwesAdmin > 0 ? 'text-rose-600' : 'text-[#15803D]'}`}>
                              ₹{rr.riderOwesAdmin > 0 ? rr.riderOwesAdmin : rr.riderNetPayable}
                            </span>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5 bg-white p-2 rounded-xl border border-purple-100 text-[10px] text-center">
                          <div>
                            <span className="text-slate-400 block text-[9px]">Gross Earned</span>
                            <strong className="text-slate-900">₹{rr.grossRiderEarned}</strong>
                          </div>
                          <div className="bg-amber-50 rounded-lg py-0.5">
                            <span className="text-amber-800 block text-[9px]">COD Cash in Hand</span>
                            <strong className="text-amber-900">- ₹{rr.codCashInHand}</strong>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[9px]">Already Paid</span>
                            <strong className="text-[#15803D]">₹{rr.riderAlreadyPaid}</strong>
                          </div>
                        </div>
                        {(rr.riderNetPayable > 0 || rr.codCashInHand > 0) && (
                          <button
                            type="button"
                            onClick={() => handleRecordRiderPayout(rr)}
                            className="w-full bg-purple-700 hover:bg-purple-800 text-white font-extrabold py-2.5 rounded-xl text-[11px]"
                          >
                            {rr.riderNetPayable > 0
                              ? `✓ Pay Remaining ₹${rr.riderNetPayable} (After ₹${rr.codCashInHand} COD Cash Deduction)`
                              : `✓ Settle ₹${rr.codCashInHand} COD Cash Handover`}
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>

                <div className="bg-white rounded-3xl p-4 shadow-sm border border-emerald-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-extrabold text-slate-900">Seller Payout & Ledger</h2>
                      <p className="text-[10px] font-bold text-slate-500">
                        Select a seller or All Sellers to view deductions & net payable
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleDownloadSellerPayoutExcel}
                      className="bg-[#15803D] hover:bg-[#0F5132] text-white font-extrabold px-3 py-2 rounded-xl shadow text-[11px] flex items-center space-x-1"
                    >
                      <span>⬇ Excel Sheet</span>
                    </button>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-[#15803D] uppercase">
                      Select Registered Seller ({allSellers.length} Registered)
                    </label>
                    <select
                      value={selectedPayoutSellerId}
                      onChange={(e) => setSelectedPayoutSellerId(e.target.value)}
                      className="w-full bg-emerald-50/70 border-2 border-[#15803D]/40 rounded-2xl px-3.5 py-2.5 font-extrabold text-slate-900 text-xs"
                    >
                      <option value="ALL">All Sellers ({allSellers.length} Sellers Combined)</option>
                      {allSellers.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.role.toUpperCase()}) • +91 {s.mobile}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl px-3 py-2.5 flex items-center justify-between text-[10px]">
                    <span className="font-extrabold text-slate-700">Role Commission Rates:</span>
                    <div className="flex items-center space-x-1.5 font-extrabold">
                      <span className="bg-white text-[#15803D] border border-emerald-200 px-2 py-0.5 rounded-lg">Farmer 3%</span>
                      <span className="bg-white text-[#15803D] border border-emerald-200 px-2 py-0.5 rounded-lg">Retail 4%</span>
                      <span className="bg-white text-[#15803D] border border-emerald-200 px-2 py-0.5 rounded-lg">Wholesale 5%</span>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-[#0F5132] to-[#15803D] text-white rounded-3xl p-4 shadow-md space-y-2">
                    <div className="flex justify-between items-center border-b border-white/15 pb-2">
                      <span className="text-[11px] font-bold text-emerald-100">
                        {selectedPayoutSellerId === 'ALL'
                          ? `All Sellers Summary (${summaryTotals.orders} Orders)`
                          : `${filteredLedgerRows[0]?.seller?.name} (${summaryTotals.orders} Orders)`}
                      </span>
                      {selectedPayoutSellerId !== 'ALL' && filteredLedgerRows[0] && (
                        <span className="bg-white/15 text-[#FDE047] text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                          {filteredLedgerRows[0].bankOrUpiMasked}
                        </span>
                      )}
                    </div>

                    <div className="space-y-1 text-[11px]">
                      <div className="flex justify-between">
                        <span className="text-emerald-100">Total Delivered Sales</span>
                        <span className="font-extrabold">₹{summaryTotals.gross}</span>
                      </div>
                      <div className="flex justify-between text-rose-200">
                        <span>(-) Customer Refunds Deducted</span>
                        <span className="font-extrabold">- ₹{summaryTotals.refunds}</span>
                      </div>
                      <div className="flex justify-between text-amber-200">
                        <span>(-) Platform Commission ({selectedPayoutSellerId === 'ALL' ? '3% / 4% / 5%' : `${filteredLedgerRows[0]?.roleCommPct ?? commPct}%`})</span>
                        <span className="font-extrabold">- ₹{summaryTotals.commission}</span>
                      </div>
                      <div className="flex justify-between text-emerald-200">
                        <span>(-) Already Paid to Seller</span>
                        <span className="font-extrabold">- ₹{summaryTotals.alreadyPaid}</span>
                      </div>
                    </div>

                    <div className="border-t border-white/25 pt-2 flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase tracking-wide">Remaining Net Payable</span>
                      <span className="text-xl font-extrabold text-[#FDE047]">₹{summaryTotals.netPayable}</span>
                    </div>

                    {selectedPayoutSellerId === 'ALL' ? (
                      <button
                        type="button"
                        onClick={handlePayAllFilteredSellers}
                        className="w-full mt-1 bg-[#FDE047] hover:bg-yellow-300 text-slate-900 font-extrabold py-3 rounded-2xl shadow text-xs"
                      >
                        ✓ Mark All Sellers Paid (₹{summaryTotals.netPayable})
                      </button>
                    ) : (
                      filteredLedgerRows[0] && (
                        <button
                          type="button"
                          onClick={() => handleRecordSellerPayout(filteredLedgerRows[0])}
                          className="w-full mt-1 bg-[#FDE047] hover:bg-yellow-300 text-slate-900 font-extrabold py-3 rounded-2xl shadow text-xs"
                        >
                          ✓ Record Payout ₹{filteredLedgerRows[0].netPayable} to {filteredLedgerRows[0].seller.name}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="font-extrabold text-slate-900">
                    Seller-Wise Breakdown ({filteredLedgerRows.length})
                  </h3>
                  {filteredLedgerRows.length === 0 ? (
                    <div className="bg-white rounded-2xl p-6 text-center text-slate-400 font-bold">
                      No registered sellers found.
                    </div>
                  ) : (
                    filteredLedgerRows.map((row) => (
                      <div
                        key={row.seller.id}
                        className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 space-y-2"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="bg-emerald-50 text-[#15803D] text-[9px] font-extrabold px-2 py-0.5 rounded uppercase">
                              {row.seller.role}
                            </span>
                            <h4 className="font-extrabold text-slate-900 text-xs mt-0.5">{row.seller.name}</h4>
                            <p className="text-[10px] font-bold text-slate-500">
                              {row.bankOrUpiMasked} • +91 {row.seller.mobile}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] font-bold text-slate-400 block">Payable</span>
                            <span className="text-sm font-extrabold text-[#15803D]">₹{row.netPayable}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-4 gap-1 bg-slate-50 p-2 rounded-xl text-[10px] text-center">
                          <div>
                            <span className="text-slate-400 block">Sales</span>
                            <strong className="text-slate-800">₹{row.grossSales}</strong>
                          </div>
                          <div>
                            <span className="text-slate-400 block">Refunds</span>
                            <strong className="text-rose-600">-₹{row.refundDeducted}</strong>
                          </div>
                          <div>
                            <span className="text-slate-400 block">Comm ({row.roleCommPct}%)</span>
                            <strong className="text-amber-700">-₹{row.commissionDeducted}</strong>
                          </div>
                          <div>
                            <span className="text-slate-400 block">Paid</span>
                            <strong className="text-[#15803D]">₹{row.alreadyPaid}</strong>
                          </div>
                        </div>

                        {row.netPayable > 0 && (
                          <button
                            type="button"
                            onClick={() => handleRecordSellerPayout(row)}
                            className="w-full bg-[#15803D] text-white font-extrabold py-2 rounded-xl text-[11px]"
                          >
                            Pay ₹{row.netPayable} ({row.bankOrUpiMasked})
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-extrabold text-slate-900">
                      Paid Payout Ledger ({payoutRecords.length})
                    </h3>
                    <button
                      type="button"
                      onClick={handleDownloadSellerPayoutExcel}
                      className="text-[#15803D] font-extrabold underline text-[11px]"
                    >
                      Download Excel Sheet
                    </button>
                  </div>

                  {payoutRecords.length === 0 ? (
                    <div className="bg-white rounded-2xl p-5 text-center text-slate-400 font-bold">
                      No payouts recorded yet. Click "Record Payout" above to log a settlement.
                    </div>
                  ) : (
                    payoutRecords
                      .filter((pr) => selectedPayoutSellerId === 'ALL' || pr.sellerId === selectedPayoutSellerId)
                      .map((pr) => (
                        <div
                          key={pr.id}
                          className="bg-white rounded-2xl p-3.5 shadow-sm border border-emerald-100 space-y-1"
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-extrabold text-slate-900">
                              {pr.sellerName} ({pr.sellerRole})
                            </span>
                            <span className="font-extrabold text-[#15803D]">Paid ₹{pr.netPaidAmount}</span>
                          </div>
                          <p className="text-[10px] font-bold text-slate-600">
                            To: <strong>{pr.bankOrUpiMasked}</strong> • {pr.paidDateStr}
                          </p>
                          <p className="text-[10px] text-slate-500">
                            Sales: ₹{pr.grossSales} | Refunds Deducted: -₹{pr.refundDeducted} | Commission ({pr.commissionPct}%): -₹{pr.commissionDeducted}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              const matchedUser = users.find((u) => u.id === pr.sellerId) || {};
                              const allSellerPayouts = payoutRecords.filter((x) => x.sellerId === pr.sellerId);
                              const totalAlreadyPaidForSeller = allSellerPayouts.reduce(
                                (s, x) => s + Number(x.netPaidAmount || 0),
                                0
                              );
                              const balAfter = Math.max(
                                0,
                                Number(pr.grossSales || 0) -
                                  Number(pr.refundDeducted || 0) -
                                  Number(pr.commissionDeducted || 0) -
                                  totalAlreadyPaidForSeller
                              );
                              setSharedSellerStatementData({
                                payoutId: pr.id,
                                paidDateStr: pr.paidDateStr,
                                sellerName: pr.sellerName,
                                sellerType: pr.sellerRole || 'Seller',
                                mobile: pr.sellerMobile || matchedUser.mobile || '',
                                bankOrUpi: pr.bankOrUpiMasked || 'Not Provided',
                                ordersDelivered: orders.filter((o) => {
                                if (o.status !== 'Delivered') return false;
                                const stops = o.pickupStops || [];
                                return (
                                  o.sellerId === pr.sellerId ||
                                  stops.some((st) => st.acceptedByUserId === pr.sellerId || st.sellerId === pr.sellerId)
                                );
                              }).length,
                                totalSales: pr.grossSales || 0,
                                refunds: pr.refundDeducted || 0,
                                commissionPct: pr.commissionPct ?? commPct,
                                commission: pr.commissionDeducted || 0,
                                amountPaidNow: pr.netPaidAmount || 0,
                                alreadyPaid: totalAlreadyPaidForSeller,
                                balanceToPay: balAfter,
                                paymentStatus: balAfter > 0 ? 'Pending' : 'Fully Paid',
                              });
                            }}
                            className="w-full mt-1 bg-[#0F5132] text-[#FDE047] font-extrabold py-1.5 rounded-xl text-[10px]"
                          >
                            📄 Download / Print Statement PDF
                          </button>
                        </div>
                      ))
                  )}
                </div>
              </div>
            );
          })()}

    </div>
  );
  if (currentUser.role === 'admin') {
    const approvalEligibleRoles = ['farmer', 'wholesale', 'retail', 'restaurant', 'delivery'];
    const pendingApprovalsCount = users.filter(
      (u) => approvalEligibleRoles.includes(u.role) && !u.approved
    ).length;
    const pendingConcernsCount = orderConcerns.filter((c) => c.status !== 'Refunded' && c.status !== 'Rejected').length;
    const openOfferAlertsCount = broadcastOffers.filter((bo) => !bo.targetUserId && bo.category !== 'order_status' && bo.category !== 'wallet_credit' && !(bo.tag || '').toUpperCase().startsWith('ORDER ') && (bo.tag || '').toUpperCase() !== 'OUT FOR DELIVERY' && (bo.tag || '').toUpperCase() !== 'REFUND PROCESSED').length;

    const openAdminSection = (tabKey) => {
      setAdminTab(tabKey);
      setShowAdminSubView(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const adminSectionButtons = [
      { key: 'catalogue', label: `Manage Catalogue (${masterCatalog.length})`, idleCls: 'bg-emerald-50/70 text-[#0F5132] border-emerald-200' },
      { key: 'categories', label: `Manage Categories (${categoriesList.length})`, idleCls: 'bg-emerald-50/70 text-[#0F5132] border-emerald-200' },
      { key: 'coupons', label: `Manage Coupons (${couponsList.length})`, idleCls: 'bg-amber-50/80 text-amber-950 border-amber-200' },
      { key: 'approvals', label: `Approvals & Shops (${users.filter((u) => ['farmer', 'wholesale', 'retail', 'restaurant', 'delivery'].includes(u.role)).length})`, badge: pendingApprovalsCount > 0 ? `Pending: ${pendingApprovalsCount}` : null, idleCls: 'bg-sky-50/80 text-sky-950 border-sky-200' },
      { key: 'broadcast', label: `Send Offer Alerts (${openOfferAlertsCount})`, idleCls: 'bg-orange-50/80 text-orange-950 border-orange-200' },
      { key: 'walletCredit', label: 'Credit Customer Wallet', idleCls: 'bg-teal-50/80 text-teal-950 border-teal-200' },
      { key: 'concernsRefunds', label: `Concerns & Refunds (${orderConcerns.length})`, badge: pendingConcernsCount > 0 ? `Pending: ${pendingConcernsCount}` : null, idleCls: 'bg-rose-50/80 text-rose-950 border-rose-200' },
      { key: 'reports', label: 'Delivery & Refund Reports', idleCls: 'bg-indigo-50/80 text-indigo-950 border-indigo-200' },
    ];

    return (
      <div style={fontStyle} className="min-h-screen bg-[#F5F7F5] max-w-md mx-auto relative pb-24 text-slate-800 shadow-2xl text-xs">
        <WelcomeSmileModal />

        <header className="bg-gradient-to-r from-[#0F5132] to-[#15803D] text-white px-4 py-4 rounded-b-[28px] flex items-center justify-between shadow-md sticky top-0 z-30">
          <div className="min-w-0">
            <span className="text-[10px] bg-white/15 px-2 py-0.5 rounded font-extrabold uppercase">
              {isCurrentUserMasterAdmin ? 'Master Admin HQ' : 'Sub-Admin HQ'}
            </span>
            <h1 className="text-base font-extrabold mt-0.5 truncate">Rythu Basket Control</h1>
          </div>
          <span className="bg-[#EAB308] text-slate-900 text-xs font-extrabold px-3 py-1 rounded-full flex-shrink-0">
            {isCurrentUserMasterAdmin ? 'Master Admin' : 'Sub-Admin'}
          </span>
        </header>

        {activeTab === 'profile' ? (
          renderSharedProfileTab()
        ) : showAdminSubView ? (
          <main className="p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowAdminSubView(false)}
                className="bg-white border border-slate-200 text-slate-800 font-extrabold px-3.5 py-2 rounded-xl shadow-sm inline-flex items-center space-x-1.5"
              >
                <ArrowLeft className="h-4 w-4 text-[#15803D]" />
                <span>Back to Admin Home</span>
              </button>
              <span className="text-[10px] font-extrabold text-[#15803D] bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full uppercase">
                {adminTab}
              </span>
            </div>
            {renderAdminPanelBody()}
          </main>
        ) : (
          <main className="p-4 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {adminSectionButtons.map((btn) => (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => openAdminSection(btn.key)}
                  className={`py-3 px-2.5 rounded-2xl font-extrabold border text-center shadow-sm transition ${btn.idleCls}`}
                >
                  <span className="block leading-snug">{btn.label}</span>
                  {btn.badge && (
                    <span className="block text-[9px] font-extrabold mt-1 text-amber-300 bg-slate-900/90 px-2 py-0.5 rounded-full w-fit mx-auto">
                      {btn.badge}
                    </span>
                  )}
                </button>
              ))}
              <button
                type="button"
                onClick={() => openAdminSection('payouts')}
                className="col-span-2 py-3 px-3 rounded-2xl font-extrabold border bg-emerald-50/90 text-[#0F5132] border-emerald-300 shadow-sm text-center"
              >
                💰 Seller Payout & Excel Ledger ({users.filter((u) => ['farmer', 'wholesale', 'retail'].includes(u.role)).length} Sellers)
              </button>
              <button
                type="button"
                onClick={() => openAdminSection('gifBanners')}
                className="col-span-2 py-3 px-3 rounded-2xl font-extrabold border bg-purple-50/90 text-purple-950 border-purple-200 shadow-sm text-center"
              >
                🎬 Role-Specific GIF Banners ({heroGifBanners.length})
              </button>
            </div>

            {isCurrentUserMasterAdmin && (
              <button
                type="button"
                onClick={() => openAdminSection('subadmins')}
                className="w-full py-3 px-3 rounded-2xl font-extrabold border bg-amber-50/90 text-amber-950 border-amber-300 shadow-sm flex items-center justify-center space-x-1.5"
              >
                <UserPlus className="h-4 w-4" />
                <span>Grant / Manage Sub-Admin Access ({subAdmins.length})</span>
              </button>
            )}
          </main>
        )}

        {renderSellerAiAssistantWidget()}

        <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur border-t border-emerald-100 px-10 py-2.5 flex justify-around items-center z-40 shadow-[0_-4px_16px_rgba(15,81,50,0.08)]">
          <button
            type="button"
            onClick={() => { setShowAdminSubView(false); setActiveTab('home'); }}
            className={`rb-pill-tab ${activeTab === 'home' ? 'rb-pill-active' : ''}`}
          >
            <Home className="h-5 w-5 flex-shrink-0" />
            <span className="rb-pill-label">Home</span>
          </button>
          <button
            type="button"
            onClick={() => { setShowAdminSubView(false); setActiveTab('profile'); }}
            className={`rb-pill-tab ${activeTab === 'profile' ? 'rb-pill-active' : ''}`}
          >
            <User className="h-5 w-5 flex-shrink-0" />
            <span className="rb-pill-label">Profile</span>
          </button>
        </nav>
      </div>
    );
  }
  return renderSharedProfileTab();

}


function Share2Icon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </svg>
  );
}
