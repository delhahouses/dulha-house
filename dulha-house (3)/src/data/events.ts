export interface PakistaniEvent {
  id: string;
  title: string;
  pakistaniDate: string;
  description: string;
  discountCode: string;
  discountPercentage: number;
  bannerImage: string;
  isActive: boolean;
  highlightColor: string;
}

export const PAKISTANI_EVENTS_DEFAULT: PakistaniEvent[] = [
  {
    id: 'eid-ul-fitr',
    title: 'Eid-ul-Fitr Royal Festive Offer',
    pakistaniDate: '1st Shawwal (Islamic Lunar)',
    description: 'Celebrate the joys of Eid-ul-Fitr with elite bespoke menswear. Featuring light-weight hand-embroidered raw silks, gold-border linen Kurtas, and premium waistcoats perfect for the festive mornings.',
    discountCode: 'EIDFITR15',
    discountPercentage: 15,
    bannerImage: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&q=80&w=1200',
    isActive: true, // Default active-featured event
    highlightColor: '#C5A059'
  },
  {
    id: 'eid-ul-adha',
    title: 'Eid-ul-Adha Grand Feast Couture',
    pakistaniDate: '10th Dhul Hijjah (Islamic Lunar)',
    description: 'Stately dark waistcoats and tailored micro-embellished Prince Coats for formal Eid-ul-Adha celebrations. Experience the absolute zenith of traditional groom luxury.',
    discountCode: 'EIDQRBAN12',
    discountPercentage: 12,
    bannerImage: 'https://images.unsplash.com/photo-1542856391-010fb87dcfed?auto=format&fit=crop&q=80&w=1200',
    isActive: false,
    highlightColor: '#1B4D3E'
  },
  {
    id: 'independence-day',
    title: '14 August Independence Day Jubilee',
    pakistaniDate: '14th August (National Day)',
    description: 'A stellar tributary collection of deep emerald green waistcoats, pure white linen sherwanis, and masterfully stitched metallic insignia to celebrate the independence and sovereignty of Pakistan.',
    discountCode: 'AZADI20',
    discountPercentage: 20,
    bannerImage: 'https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&q=80&w=1200',
    isActive: false,
    highlightColor: '#15803d'
  },
  {
    id: 'rabi-ul-awwal',
    title: '12 Rabi-ul-Awwal Sacred Milad Event',
    pakistaniDate: '12th Rabi-ul-Awwal (Islamic Lunar)',
    description: 'Exquisite ivory, chalk white, and pure cotton-silk ensembles detailed with premium self-textured embroidery in celebration of the Prophet’s (PBUH) blessed birthday.',
    discountCode: 'MILAD10',
    discountPercentage: 10,
    bannerImage: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1200',
    isActive: false,
    highlightColor: '#C5A059'
  },
  {
    id: 'founder-day',
    title: 'Quaid-e-Azam Day (25 December)',
    pakistaniDate: '25th December (Founder\'s Birthday)',
    description: 'Honoring Quaid-e-Azam Muhammad Ali Jinnah. Designed with traditional Karakuli caps, premium warm sherwanis, and heavy winter-grade velvet prince coats to keep you majestic in the winter wedding season.',
    discountCode: 'DEC25',
    discountPercentage: 15,
    bannerImage: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=1200',
    isActive: false,
    highlightColor: '#172554'
  },
  {
    id: 'iqbal-day',
    title: 'Allama Iqbal Day Celebration',
    pakistaniDate: '9th November (Poet’s Day)',
    description: 'A tribute to the visionary thinker Allama Iqbal. Experience customized handcraft waistcoats featuring deep, meaningful color tones and timeless heritage fitting layouts.',
    discountCode: 'IQBAL9',
    discountPercentage: 10,
    bannerImage: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&q=80&w=1200',
    isActive: false,
    highlightColor: '#6b21a8'
  },
  {
    id: 'labor-day',
    title: 'Pakistan Labor Day Solidarity',
    pakistaniDate: '1st May (Workers\' Day)',
    description: 'Supporting and celebrating our master craftsmen, embroiderers (Karigars), and tailors in Naqi Arcade Lahore. A portion of sales from this event supports artisan welfare schemes.',
    discountCode: 'LABOR10',
    discountPercentage: 10,
    bannerImage: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&q=80&w=1200',
    isActive: false,
    highlightColor: '#f97316'
  },
  {
    id: 'pakistan-day',
    title: 'Pakistan Day (23 March Resolution)',
    pakistaniDate: '23rd March (Pakistan Day)',
    description: 'In honor of the Pakistan Resolution. Designed to give groom ensembles a classic national silhouette, customized completely inside Naqi Arcade.',
    discountCode: 'PAK23M',
    discountPercentage: 15,
    bannerImage: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=1200',
    isActive: false,
    highlightColor: '#111827'
  }
];
