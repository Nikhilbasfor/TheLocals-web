import { doc, getDoc, setDoc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from './firebase';

// Comprehensive list of all world countries
export const ALL_WORLD_COUNTRIES = [
  'India', 'Nepal', 'Bhutan', 'Sri Lanka', 'Thailand', 'Indonesia', 'Vietnam', 'Japan', 
  'Maldives', 'Malaysia', 'Singapore', 'Philippines', 'United Arab Emirates', 'Oman', 'Turkey', 
  'Georgia', 'Armenia', 'Kyrgyzstan', 'Kazakhstan', 'Uzbekistan', 'Switzerland', 'Austria', 
  'France', 'Italy', 'Spain', 'Portugal', 'Germany', 'United Kingdom', 'Ireland', 'Norway', 
  'Sweden', 'Finland', 'Iceland', 'Greece', 'Croatia', 'Netherlands', 'Belgium', 'Denmark', 
  'Czech Republic', 'Poland', 'Hungary', 'Romania', 'Bulgaria', 'United States', 'Canada', 
  'Mexico', 'Costa Rica', 'Panama', 'Colombia', 'Peru', 'Chile', 'Argentina', 'Brazil', 
  'Ecuador', 'Bolivia', 'South Africa', 'Kenya', 'Tanzania', 'Egypt', 'Morocco', 'Namibia', 
  'Mauritius', 'Seychelles', 'Australia', 'New Zealand', 'Fiji',
  // Remaining world countries alphabetically
  'Afghanistan', 'Albania', 'Algeria', 'Andorra', 'Angola', 'Antigua and Barbuda', 'Azerbaijan', 
  'Bahamas', 'Bahrain', 'Bangladesh', 'Barbados', 'Belarus', 'Belize', 'Benin', 'Bosnia and Herzegovina', 
  'Botswana', 'Brunei', 'Burkina Faso', 'Burundi', 'Cabo Verde', 'Cambodia', 'Cameroon', 
  'Central African Republic', 'Chad', 'Comoros', 'Congo', 'Cote d\'Ivoire', 'Cuba', 'Cyprus', 
  'Djibouti', 'Dominica', 'Dominican Republic', 'East Timor', 'El Salvador', 'Equatorial Guinea', 
  'Eritrea', 'Estonia', 'Eswatini', 'Ethiopia', 'Gabon', 'Gambia', 'Ghana', 'Grenada', 
  'Guatemala', 'Guinea', 'Guinea-Bissau', 'Guyana', 'Haiti', 'Honduras', 'Iran', 'Iraq', 
  'Israel', 'Jamaica', 'Jordan', 'Kiribati', 'Kuwait', 'Laos', 'Latvia', 'Lebanon', 'Lesotho', 
  'Liberia', 'Libya', 'Liechtenstein', 'Lithuania', 'Luxembourg', 'Madagascar', 'Malawi', 
  'Mali', 'Malta', 'Marshall Islands', 'Mauritania', 'Micronesia', 'Moldova', 'Monaco', 
  'Mongolia', 'Montenegro', 'Mozambique', 'Myanmar', 'Nauru', 'Nicaragua', 'Niger', 'Nigeria', 
  'North Korea', 'North Macedonia', 'Pakistan', 'Palau', 'Palestine', 'Papua New Guinea', 
  'Paraguay', 'Qatar', 'Rwanda', 'Saint Kitts and Nevis', 'Saint Lucia', 'Saint Vincent', 
  'Samoa', 'San Marino', 'Sao Tome and Principe', 'Saudi Arabia', 'Senegal', 'Serbia', 
  'Sierra Leone', 'Slovakia', 'Slovenia', 'Solomon Islands', 'Somalia', 'South Korea', 
  'South Sudan', 'Sudan', 'Suriname', 'Syria', 'Taiwan', 'Tajikistan', 'Togo', 'Tonga', 
  'Trinidad and Tobago', 'Tunisia', 'Turkmenistan', 'Tuvalu', 'Uganda', 'Ukraine', 
  'Uruguay', 'Vanuatu', 'Vatican City', 'Venezuela', 'Yemen', 'Zambia', 'Zimbabwe'
];

export const DEFAULT_STATES_BY_COUNTRY = {
  'India': [
    'Uttarakhand', 'Himachal Pradesh', 'Ladakh', 'Jammu & Kashmir', 'Sikkim', 
    'Arunachal Pradesh', 'Meghalaya', 'Assam', 'Nagaland', 'Manipur', 'Mizoram', 'Tripura', 
    'Kerala', 'Goa', 'Rajasthan', 'Maharashtra', 'Karnataka', 'Tamil Nadu', 'West Bengal', 
    'Andhra Pradesh', 'Telangana', 'Madhya Pradesh', 'Gujarat', 'Punjab', 'Haryana', 
    'Bihar', 'Jharkhand', 'Chhattisgarh', 'Odisha', 'Uttar Pradesh', 'Delhi (NCT)', 
    'Andaman & Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli', 'Lakshadweep', 'Puducherry'
  ],
  'Nepal': [
    'Everest Region (Solukhumbu)', 'Annapurna Region (Kaski)', 'Langtang Region', 
    'Mustang', 'Manaslu', 'Bagmati (Kathmandu Valley)', 'Gandaki (Pokhara)', 
    'Karnali', 'Koshi', 'Lumbini', 'Madhesh', 'Sudurpashchim'
  ],
  'Bhutan': [
    'Paro Valley', 'Thimphu', 'Punakha', 'Bumthang', 'Haa Valley', 'Wangdue Phodrang', 'Phobjikha Valley'
  ],
  'Sri Lanka': [
    'Central Highlands (Ella / Kandy)', 'Southern Coast (Galle / Mirissa)', 'Cultural Triangle (Sigiriya)', 
    'Knuckles Mountain Range', 'Yala & Ruhuna', 'Jaffna Peninsula'
  ],
  'Indonesia': [
    'Bali (Ubud / Canggu)', 'Lombok & Rinjani', 'Komodo & Flores', 'East Java (Bromo / Ijen)', 'Sumatra'
  ],
  'Thailand': [
    'Chiang Mai & Northern Highlands', 'Krabi & Andaman Coast', 'Phuket', 'Mae Hong Son', 'Bangkok'
  ],
  'Vietnam': [
    'Ha Giang Loop', 'Sapa Highlands', 'Ninh Binh', 'Da Nang & Hoi An', 'Phong Nha Caves'
  ],
  'Japan': [
    'Hokkaido (Niseko / Daisetsuzan)', 'Nagano Japanese Alps', 'Mount Fuji / Yamanashi', 'Kyoto Cultural Region', 'Okinawa'
  ],
  'Switzerland': [
    'Bernese Oberland (Interlaken / Grindelwald)', 'Valais (Zermatt / Matterhorn)', 'Lucerne & Central', 'Graubünden (St. Moritz)'
  ]
};

export const DEFAULT_CATEGORIES = [
  'Trek',
  'Cultural',
  'Offbeat',
  'Heritage',
  'Camping',
  'Adventure',
  'Wildlife & Nature',
  'Culinary',
  'Wellness',
  'Spiritual',
  'Photography',
  'Cycling & Biking',
  'River Rafting',
  'Snow & Winter'
];

const STORAGE_KEY_COUNTRIES = 'thelocals_custom_countries';
const STORAGE_KEY_STATES = 'thelocals_custom_states';
const STORAGE_KEY_CATEGORIES = 'thelocals_custom_categories';

export const locationCategoryService = {
  // 1. Get all countries (Default world countries + any user added)
  getCountries: () => {
    try {
      const custom = JSON.parse(localStorage.getItem(STORAGE_KEY_COUNTRIES) || '[]');
      const combined = Array.from(new Set([...custom, ...ALL_WORLD_COUNTRIES]));
      return combined;
    } catch {
      return ALL_WORLD_COUNTRIES;
    }
  },

  // Save a custom country for future reference
  saveCountry: async (newCountry) => {
    if (!newCountry || typeof newCountry !== 'string') return;
    const trimmed = newCountry.trim();
    if (!trimmed) return;

    try {
      const custom = JSON.parse(localStorage.getItem(STORAGE_KEY_COUNTRIES) || '[]');
      if (!custom.some(c => c.toLowerCase() === trimmed.toLowerCase())) {
        custom.unshift(trimmed);
        localStorage.setItem(STORAGE_KEY_COUNTRIES, JSON.stringify(custom));
      }
    } catch (e) {
      console.warn("Error saving custom country to local storage:", e);
    }

    // Also persist to Firestore metadata collection so it's shared across devices
    try {
      const metaRef = doc(db, 'metadata', 'custom_filters');
      await setDoc(metaRef, {
        countries: arrayUnion(trimmed),
        updatedAt: Date.now()
      }, { merge: true });
    } catch (e) {
      console.warn("Firestore custom country sync note:", e);
    }
  },

  // 2. Get states for a country (Defaults + user added)
  getStatesForCountry: (country) => {
    if (!country || country === 'All') {
      // Default to Indian states if none selected
      return DEFAULT_STATES_BY_COUNTRY['India'] || [];
    }

    const defaultList = DEFAULT_STATES_BY_COUNTRY[country] || [];
    try {
      const customMap = JSON.parse(localStorage.getItem(STORAGE_KEY_STATES) || '{}');
      const customForCountry = customMap[country] || [];
      return Array.from(new Set([...customForCountry, ...defaultList]));
    } catch {
      return defaultList;
    }
  },

  // Save a custom state for a country
  saveStateForCountry: async (country, newState) => {
    if (!country || !newState) return;
    const trimmed = newState.trim();
    if (!trimmed) return;

    try {
      const customMap = JSON.parse(localStorage.getItem(STORAGE_KEY_STATES) || '{}');
      const list = customMap[country] || [];
      if (!list.some(s => s.toLowerCase() === trimmed.toLowerCase())) {
        list.unshift(trimmed);
        customMap[country] = list;
        localStorage.setItem(STORAGE_KEY_STATES, JSON.stringify(customMap));
      }
    } catch (e) {
      console.warn("Error saving custom state to local storage:", e);
    }

    try {
      const metaRef = doc(db, 'metadata', 'custom_filters');
      await setDoc(metaRef, {
        [`states_${country}`]: arrayUnion(trimmed),
        updatedAt: Date.now()
      }, { merge: true });
    } catch (e) {
      console.warn("Firestore custom state sync note:", e);
    }
  },

  // 3. Get all categories (Defaults + user added)
  getCategories: () => {
    try {
      const custom = JSON.parse(localStorage.getItem(STORAGE_KEY_CATEGORIES) || '[]');
      return Array.from(new Set([...DEFAULT_CATEGORIES, ...custom]));
    } catch {
      return DEFAULT_CATEGORIES;
    }
  },

  // Save a custom category for future reference
  saveCategory: async (newCategory) => {
    if (!newCategory || typeof newCategory !== 'string') return;
    const trimmed = newCategory.trim();
    if (!trimmed) return;

    try {
      const custom = JSON.parse(localStorage.getItem(STORAGE_KEY_CATEGORIES) || '[]');
      if (!custom.some(c => c.toLowerCase() === trimmed.toLowerCase())) {
        custom.push(trimmed);
        localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(custom));
      }
    } catch (e) {
      console.warn("Error saving custom category to local storage:", e);
    }

    try {
      const metaRef = doc(db, 'metadata', 'custom_filters');
      await setDoc(metaRef, {
        categories: arrayUnion(trimmed),
        updatedAt: Date.now()
      }, { merge: true });
    } catch (e) {
      console.warn("Firestore custom category sync note:", e);
    }
  }
};
