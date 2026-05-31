import React, { useState, useEffect, useRef } from 'react';
import { 
  collection, 
  doc, 
  onSnapshot, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs,
  getDoc,
  query,
  where,
  limit,
  writeBatch
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { useStore } from '../context/StoreContext';
import { 
  Sparkles, 
  Gift, 
  Ticket, 
  Coins, 
  QrCode, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Search, 
  Filter, 
  Plus, 
  Sliders, 
  User, 
  Phone, 
  Image as ImageIcon, 
  Trash2, 
  RefreshCw,
  Trophy,
  ExternalLink,
  ChevronDown,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Structures for types
interface LuckyDrawEntry {
  id: string;
  campaignId?: string; // Links entry to specific campaign edition
  fullName: string;
  email: string;
  whatsappNumber: string;
  paymentMethod: 'Easypaisa' | 'JazzCash';
  screenshot: string; // Base64 compressed image
  ticketId: string;
  paymentStatus: 'Pending' | 'Approved' | 'Rejected';
  drawStatus: 'Joined' | 'Winner' | 'Non-Winner';
  createdAt: string;
}

interface LuckyDrawConfig {
  id: string;
  prizeTitle: string;
  prizeDescription: string;
  prizeImage: string;
  prizeValuePkr: number;
  drawDate: string;
  isActive: boolean;
  winnerTicketId?: string;
  winnerName?: string;
  winnerEmail?: string;
  winnerWhatsapp?: string;
  drawCompleted: boolean;
  drawCompletedAt?: string;
}

// Utility to mask participant names for public storefront privacy
const maskName = (name: string): string => {
  if (!name) return '';
  return name.trim().split(/\s+/).map(part => {
    if (part.length <= 1) return part;
    if (part.length === 2) return part[0] + '*';
    if (part.length === 3) return part[0] + '*' + part[2];
    return part[0] + '*'.repeat(part.length - 2) + part[part.length - 1];
  }).join(' ');
};

// Helper to safely get locally submitted ticket IDs from browser session
const getLocalTicketIds = (): string[] => {
  try {
    const raw = localStorage.getItem('dh_local_ticket_ids');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

interface LuckyDrawViewProps {
  isSystemAdminTab?: boolean;
}

export const LuckyDrawView: React.FC<LuckyDrawViewProps> = ({ isSystemAdminTab = false }) => {
  const { loggedInCustomer } = useStore();
  const isAdmin = isSystemAdminTab && (auth.currentUser?.uid === 'LmrFWVXtFpOOEvNDOIsfpOq6DMF3' || localStorage.getItem('dh_admin_logged_in') === 'true');

  // State Management
  const [entries, setEntries] = useState<LuckyDrawEntry[]>([]);
  const [campaigns, setCampaigns] = useState<LuckyDrawConfig[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>('');
  const [config, setConfig] = useState<LuckyDrawConfig | null>(null);
  const [displayCampaignId, setDisplayCampaignId] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // User input states
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Easypaisa' | 'JazzCash'>('Easypaisa');
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [joiningError, setJoiningError] = useState('');
  const [joiningSuccess, setJoiningSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generatedTicketId, setGeneratedTicketId] = useState('');

  // Search & Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Approved' | 'Rejected'>('All');
  const [drawFilter, setDrawFilter] = useState<'All' | 'Joined' | 'Winner' | 'Non-Winner'>('All');

  // Admin Configurations Editor
  const [prizeTitle, setPrizeTitle] = useState('');
  const [prizeDescription, setPrizeDescription] = useState('');
  const [prizeValuePkr, setPrizeValuePkr] = useState(75000);
  const [prizeImage, setPrizeImage] = useState('');
  const [drawDate, setDrawDate] = useState('');
  const [isSavingConfig, setIsSavingConfig] = useState(false);

  // Selector Animation States
  const [spinning, setSpinning] = useState(false);
  const [spinningName, setSpinningName] = useState('');
  const [spinningTicket, setSpinningTicket] = useState('');
  const [winnerCelebration, setWinnerCelebration] = useState(false);

  // UI Utilities
  const [selectedScreenshotPreview, setSelectedScreenshotPreview] = useState<string | null>(null);
  const [activeAdminTab, setActiveAdminTab] = useState<'entries' | 'prize'>('entries');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Guest Ticket Tracker States
  const [trackerQuery, setTrackerQuery] = useState('');
  const [trackedEntries, setTrackedEntries] = useState<LuckyDrawEntry[]>([]);
  const [trackerError, setTrackerError] = useState('');
  const [trackerLoading, setTrackerLoading] = useState(false);
  const [searchedTrack, setSearchedTrack] = useState(false);

  // Customer view settings and public transparent entry ledger states
  const [activeCustomerTab, setActiveCustomerTab] = useState<'my-tickets' | 'public-ledger'>('my-tickets');
  const [approvedEntries, setApprovedEntries] = useState<LuckyDrawEntry[]>([]);
  const [publicSearchTerm, setPublicSearchTerm] = useState('');

  // Form states for creating a new Campaign
  const [newPrizeTitle, setNewPrizeTitle] = useState('');
  const [newPrizeDescription, setNewPrizeDescription] = useState('');
  const [newPrizeValuePkr, setNewPrizeValuePkr] = useState(75000);
  const [newPrizeImage, setNewPrizeImage] = useState('');
  const [newDrawDate, setNewDrawDate] = useState('');
  const [isCreatingNewCamp, setIsCreatingNewCamp] = useState(false);
  const [showAddCampaignForm, setShowAddCampaignForm] = useState(false);

  // Local helper state to trigger re-syncing of localStorage tickets
  const [localTicketsVer, setLocalTicketsVer] = useState(0);

  // Load Saved credentials presence on registration/login sync
  useEffect(() => {
    if (loggedInCustomer) {
      setFullName(loggedInCustomer.fullName || '');
      setEmail(loggedInCustomer.email || '');
      setWhatsappNumber(loggedInCustomer.whatsappNumber || '');
    }
  }, [loggedInCustomer]);

  // Firestore Snapshot subscriptions
  useEffect(() => {
    setLoading(true);

    let unsubscribeEntries = () => {};
    let unsubscribeApproved = () => {};

    // Subscribe to all APPROVED entries publicly for transparent ledger list
    const qApproved = query(
      collection(db, 'luckyDrawEntries'),
      where('paymentStatus', '==', 'Approved')
    );
    unsubscribeApproved = onSnapshot(qApproved, (snapshot) => {
      const list: LuckyDrawEntry[] = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as LuckyDrawEntry);
      });
      list.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setApprovedEntries(list);
    }, (error) => {
      console.warn("Public approved query issue:", error);
    });

    if (isAdmin) {
      // 1. ADMIN: Subscribe to ALL Lucky Draw Entries
      const entriesCol = collection(db, 'luckyDrawEntries');
      unsubscribeEntries = onSnapshot(entriesCol, (snapshot) => {
        const list: LuckyDrawEntry[] = [];
        snapshot.forEach((doc) => {
          list.push({ id: doc.id, ...doc.data() } as LuckyDrawEntry);
        });
        // Sort entries by timestamp descending
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setEntries(list);
        setLoading(false);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, 'luckyDrawEntries');
      });
    } else {
      // 2. CUSTOMER: Subscribe to entries matching logged-in email OR present in localStorage
      const userEmail = auth.currentUser?.email || loggedInCustomer?.email;
      const localIds = getLocalTicketIds();

      if (userEmail || localIds.length > 0) {
        let unsubEmail = () => {};
        let unsubLocal = () => {};
        let emailList: LuckyDrawEntry[] = [];
        let localList: LuckyDrawEntry[] = [];

        const updateCombinedAndSorted = () => {
          const combined = [...emailList];
          localList.forEach((item) => {
            if (!combined.some((e) => e.id === item.id)) {
              combined.push(item);
            }
          });
          combined.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          setEntries(combined);
          setLoading(false);
        };

        if (userEmail) {
          const qEmail = query(
            collection(db, 'luckyDrawEntries'),
            where('email', '==', userEmail.trim().toLowerCase())
          );
          unsubEmail = onSnapshot(qEmail, (snap) => {
            const list: LuckyDrawEntry[] = [];
            snap.forEach((doc) => {
              list.push({ id: doc.id, ...doc.data() } as LuckyDrawEntry);
            });
            emailList = list;
            updateCombinedAndSorted();
          }, (err) => {
            console.warn("Email query sync restricted or offline:", err);
            setLoading(false);
          });
        }

        if (localIds.length > 0) {
          // Query by document/ticket ID in the batch
          const idsToQuery = localIds.slice(0, 30);
          const qLocal = query(
            collection(db, 'luckyDrawEntries'),
            where('ticketId', 'in', idsToQuery)
          );
          unsubLocal = onSnapshot(qLocal, (snap) => {
            const list: LuckyDrawEntry[] = [];
            snap.forEach((doc) => {
              list.push({ id: doc.id, ...doc.data() } as LuckyDrawEntry);
            });
            localList = list;
            updateCombinedAndSorted();
          }, (err) => {
            console.warn("Local storage tickets query Issue:", err);
            setLoading(false);
          });
        }

        unsubscribeEntries = () => {
          unsubEmail();
          unsubLocal();
        };
      } else {
        setEntries([]);
        setLoading(false);
      }
    }

    // Subscribe to ALL Lucky Draw Campaigns updates
    const configCol = collection(db, 'luckyDrawConfig');
    const unsubscribeConfig = onSnapshot(configCol, (snapshot) => {
      const list: LuckyDrawConfig[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as LuckyDrawConfig);
      });
      
      if (list.length > 0) {
        setCampaigns(list);
        
        // Find standard display campaign (isActive: true) or fallback
        const activeCamp = list.find(c => c.isActive) || list.find(c => c.id === 'active') || list[0];
        if (activeCamp) {
          setConfig(activeCamp);
          setSelectedCampaignId(prev => prev || activeCamp.id);
          setDisplayCampaignId(prev => prev || activeCamp.id);
        }
      } else {
        // Automatically bootstrap/seed a premium lucky draw config if missing
        const initialConfig: LuckyDrawConfig = {
          id: 'active',
          prizeTitle: '👑 Traditional Mughal Royal Sherwani Suite',
          prizeDescription: 'Exquisite custom tailored sherwani handcrafted with traditional gold tilla thread work and fine jamawar fabrics.',
          prizeImage: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=1200',
          prizeValuePkr: 85000,
          drawDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 15 days out
          isActive: true,
          drawCompleted: false
        };
        setDoc(doc(db, 'luckyDrawConfig', 'active'), initialConfig).catch(err => {
          console.error("Initialization error:", err);
        });
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'luckyDrawConfig');
    });

    return () => {
      unsubscribeEntries();
      unsubscribeConfig();
      unsubscribeApproved();
    };
  }, [isAdmin, loggedInCustomer?.email, localTicketsVer]);

  // Sync selected campaign config details to Admin edit forms
  useEffect(() => {
    const selectedCamp = campaigns.find(c => c.id === selectedCampaignId);
    if (selectedCamp) {
      setPrizeTitle(selectedCamp.prizeTitle || '');
      setPrizeDescription(selectedCamp.prizeDescription || '');
      setPrizeValuePkr(selectedCamp.prizeValuePkr || 75000);
      setPrizeImage(selectedCamp.prizeImage || '');
      setDrawDate(selectedCamp.drawDate || '');
    }
  }, [selectedCampaignId, campaigns]);

  // Compression helper to bypass Firestore document boundaries
  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 420;
          let width = img.width;
          let height = img.height;

          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);

          // Render tightly as safe compressed baseline jpeg
          const dataUrl = canvas.toDataURL('image/jpeg', 0.55);
          resolve(dataUrl);
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  // Drag and drop events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        try {
          const base64 = await compressImage(file);
          setScreenshot(base64);
          setJoiningError('');
        } catch (err) {
          setJoiningError('Failed to parse and compress screenshot. Try another!');
        }
      } else {
        setJoiningError('Please upload an image/screenshot proof only!');
      }
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      try {
        const base64 = await compressImage(file);
        setScreenshot(base64);
        setJoiningError('');
      } catch (err) {
        setJoiningError('Failed to parse and compress screenshot. Try another!');
      }
    }
  };

  // User joins Lucky Draw
  const handleJoinDraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoiningError('');
    setJoiningSuccess('');
    setGeneratedTicketId('');

    if (!fullName.trim() || !email.trim() || !whatsappNumber.trim()) {
      setJoiningError('All participant details are required!');
      return;
    }

    if (!screenshot) {
      setJoiningError('Please upload your JazzCash/Easypaisa payment screenshot as proof of Rs. 100 transfer.');
      return;
    }

    // Anti-duplicate entry check (scoped to current campaign)
    const currentCampaignId = config?.id || 'active';
    setIsSubmitting(true);

    try {
      // Direct remote query check since local entries array is only populated for matching user when non-admin
      const duplicateQuery = query(
        collection(db, 'luckyDrawEntries'),
        where('campaignId', '==', currentCampaignId),
        where('email', '==', email.trim().toLowerCase())
      );
      const dupSnap = await getDocs(duplicateQuery);
      
      // Filter out completed/winner entries (they may join multiple campaigns, but not active ones)
      const hasActiveDuplicate = dupSnap.docs.some(d => {
        const item = d.data();
        return item.drawStatus !== 'Winner' && item.paymentStatus !== 'Rejected';
      });

      if (hasActiveDuplicate) {
        setJoiningError('An active ticket is already registered under this email for this draw.');
        setIsSubmitting(false);
        return;
      }

      // Auto-generate ticket ID / shortcode
      const shortCode = 'DH-' + Math.random().toString(36).substring(2, 8).toUpperCase() + '-' + Math.floor(100 + Math.random() * 900);
      const newId = shortCode; // Use the ticketId as the document ID for single-get query security!

      const payload: LuckyDrawEntry = {
        id: newId,
        campaignId: currentCampaignId,
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        whatsappNumber: whatsappNumber.trim(),
        paymentMethod,
        screenshot,
        ticketId: shortCode,
        paymentStatus: 'Pending',
        drawStatus: 'Joined',
        createdAt: new Date().toISOString()
      };

      await setDoc(doc(db, 'luckyDrawEntries', newId), payload);

      // Save ticket ID in local storage for customer's dashboard
      try {
        const existingIdsRaw = localStorage.getItem('dh_local_ticket_ids');
        const existingIds = existingIdsRaw ? JSON.parse(existingIdsRaw) : [];
        if (!existingIds.includes(newId)) {
          existingIds.push(newId);
          localStorage.setItem('dh_local_ticket_ids', JSON.stringify(existingIds));
          // Increment version helper to trigger real-time Firestore query listener sub re-sync
          setLocalTicketsVer(v => v + 1);
        }
      } catch (err) {
        console.warn("Could not save ticket ID to browser session storage:", err);
      }

      setGeneratedTicketId(shortCode);
      setJoiningSuccess(`✨ Mubarak! Your ticket ${shortCode} has been generated successfully!`);
      // Reset screenshot input
      setScreenshot(null);
      if (fileInputRef.current) fileInputRef.current.value = '';

      // Trigger the royal celebratory sound anthem widget
      window.dispatchEvent(new CustomEvent('dh-trigger-welcome-celebration'));
    } catch (err: any) {
      console.error(err);
      setJoiningError('Failed to register entry. Connection issue.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Customer tracks status of their ticket (by Ticket ID or Email)
  const handleTrackTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackerError('');
    setTrackedEntries([]);
    setSearchedTrack(true);
    const queryStr = trackerQuery.trim();

    if (!queryStr) {
      setTrackerError('Please enter a Ticket ID or Email Address!');
      return;
    }

    setTrackerLoading(true);
    try {
      if (queryStr.toUpperCase().startsWith('DH-')) {
        // Direct document getDoc (secure, allowed by firestore allow get: if true)
        const docRef = doc(db, 'luckyDrawEntries', queryStr.toUpperCase());
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setTrackedEntries([docSnap.data() as LuckyDrawEntry]);
        } else {
          // If not matching doc ID, try searching ticketId field just in case
          const q = query(
            collection(db, 'luckyDrawEntries'), 
            where('ticketId', '==', queryStr.toUpperCase()),
            limit(1)
          );
          const qSnap = await getDocs(q);
          if (!qSnap.empty) {
            setTrackedEntries([qSnap.docs[0].data() as LuckyDrawEntry]);
          } else {
            setTrackerError('No ticket found with this ID. Ensure it matches DH-XXXXXX-XXX.');
          }
        }
      } else if (queryStr.includes('@')) {
        // Search by email, limit top 10
        const q = query(
          collection(db, 'luckyDrawEntries'), 
          where('email', '==', queryStr.toLowerCase()),
          limit(10)
        );
        const qSnap = await getDocs(q);
        if (!qSnap.empty) {
          const list: LuckyDrawEntry[] = [];
          qSnap.forEach(d => list.push(d.data() as LuckyDrawEntry));
          // Sort descending
          list.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          setTrackedEntries(list);
        } else {
          setTrackerError('No registered tickets found under this email in active Draws.');
        }
      } else {
        setTrackerError('Please enter a valid Ticket ID (e.g. DH-ABCDEF-123) or registered Email.');
      }
    } catch (err) {
      console.error("Tracking lookup error:", err);
      setTrackerError('Private ticket database error or lookup limit reached.');
    } finally {
      setTrackerLoading(false);
    }
  };

  // ADMIN Action: Approve / Reject Payment Screenshots
  const handleUpdatePaymentStatus = async (entryId: string, status: 'Approved' | 'Rejected') => {
    try {
      await updateDoc(doc(db, 'luckyDrawEntries', entryId), {
        paymentStatus: status
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `luckyDrawEntries/${entryId}`);
    }
  };

  // ADMIN Action: Delete entry trace
  const handleDeleteEntry = async (entryId: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this participant entry?')) return;
    try {
      await deleteDoc(doc(db, 'luckyDrawEntries', entryId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `luckyDrawEntries/${entryId}`);
    }
  };

  // ADMIN Action: Update campaign settings
  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampaignId) return;
    setIsSavingConfig(true);
    try {
      await updateDoc(doc(db, 'luckyDrawConfig', selectedCampaignId), {
        prizeTitle,
        prizeDescription,
        prizeValuePkr: Number(prizeValuePkr),
        prizeImage,
        drawDate
      });
      alert('Campaign configurations updated successfully!');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `luckyDrawConfig/${selectedCampaignId}`);
    } finally {
      setIsSavingConfig(false);
    }
  };

  // ADMIN Action: Reset draw configurations for selected campaign
  const handleResetDraw = async () => {
    if (!selectedCampaignId) return;
    if (!window.confirm('CRITICAL ACTION: This will delete ALL entries for the selected campaign and clear its winner. Proceed?')) return;
    
    setLoading(true);
    try {
      // 1. Clear winner details of the selected campaign
      await updateDoc(doc(db, 'luckyDrawConfig', selectedCampaignId), {
        winnerTicketId: '',
        winnerName: '',
        winnerEmail: '',
        winnerWhatsapp: '',
        drawCompleted: false,
        drawCompletedAt: '',
        isActive: true
      });

      // 2. Fetch and delete entries for this campaign
      const campaignEntriesToDelete = entries.filter(e => (e.campaignId || 'active') === selectedCampaignId);
      const batch = writeBatch(db);
      campaignEntriesToDelete.forEach((ent) => {
        batch.delete(doc(db, 'luckyDrawEntries', ent.id));
      });
      await batch.commit();

      alert('Cleanly reset selected campaign edition!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'luckyDrawEntries/batch_delete');
    } finally {
      setLoading(false);
    }
  };

  // ADMIN Action: Create and activate brand new campaign
  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPrizeTitle.trim()) {
      alert('Campaign Title is required!');
      return;
    }
    setIsCreatingNewCamp(true);
    try {
      const newCampId = 'camp_' + Date.now();
      
      const newCampaign: LuckyDrawConfig = {
        id: newCampId,
        prizeTitle: newPrizeTitle.trim(),
        prizeDescription: newPrizeDescription.trim() || 'A beautiful brand new custom campaign.',
        prizeValuePkr: Number(newPrizeValuePkr),
        prizeImage: newPrizeImage.trim() || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=1200',
        drawDate: newDrawDate || new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        isActive: true, // Make immediately active
        drawCompleted: false
      };

      const batch = writeBatch(db);
      // Deactivate all existing campaigns
      campaigns.forEach((camp) => {
        batch.update(doc(db, 'luckyDrawConfig', camp.id), { isActive: false });
      });
      // Set the new campaign
      batch.set(doc(db, 'luckyDrawConfig', newCampId), newCampaign);
      await batch.commit();

      // Reset states
      setNewPrizeTitle('');
      setNewPrizeDescription('');
      setNewPrizeValuePkr(75000);
      setNewPrizeImage('');
      setNewDrawDate('');
      setShowAddCampaignForm(false);
      
      setSelectedCampaignId(newCampId);
      setDisplayCampaignId(newCampId);
      
      alert('✨ Brand New Campaign successfully created and activated as the live draw!');
    } catch (err: any) {
      alert('Failed to launch new campaign: ' + err.message);
    } finally {
      setIsCreatingNewCamp(false);
    }
  };

  // ADMIN Action: Activate an existing campaign
  const handleActivateCampaign = async (campId: string) => {
    if (!campId) return;
    setLoading(true);
    try {
      const batch = writeBatch(db);
      campaigns.forEach((camp) => {
        batch.update(doc(db, 'luckyDrawConfig', camp.id), { isActive: camp.id === campId });
      });
      await batch.commit();
      
      setDisplayCampaignId(campId);
      setSelectedCampaignId(campId);
      alert('Selected campaign is now live on the storefront!');
    } catch (err: any) {
      alert('Failed to activate campaign: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // ADMIN Action: Delete a campaign
  const handleDeleteCampaign = async (campId: string) => {
    if (!campId) return;
    const campToDelete = campaigns.find(c => c.id === campId);
    if (!campToDelete) return;
    
    if (campToDelete.isActive) {
      alert("⚠️ Cannot delete the currently live/active storefront campaign! Please activate another campaign first.");
      return;
    }

    if (!window.confirm(`⚠️ CRITICAL ACTION:\nAre you sure you want to permanently delete the campaign "${campToDelete.prizeTitle}" and ALL of its associated participants and ticket entry logs?`)) {
      return;
    }

    setLoading(true);
    try {
      const batch = writeBatch(db);
      
      // 1. Delete the campaign config document
      batch.delete(doc(db, 'luckyDrawConfig', campId));

      // 2. Query and delete all entries belonging to this campaign
      const campaignEntriesToDelete = entries.filter(e => (e.campaignId || 'active') === campId);
      campaignEntriesToDelete.forEach((ent) => {
        batch.delete(doc(db, 'luckyDrawEntries', ent.id));
      });

      await batch.commit();

      // Adjust selected/display campaign state if they were set to the deleted campaign
      const remainingPrev = campaigns.filter(c => c.id !== campId);
      const remainingNew = remainingPrev.length > 0 ? remainingPrev : [];
      const fallback = remainingNew.find(c => c.isActive) || remainingNew[0];
      
      if (selectedCampaignId === campId) {
        setSelectedCampaignId(fallback ? fallback.id : '');
      }
      if (displayCampaignId === campId) {
        setDisplayCampaignId(fallback ? fallback.id : '');
      }

      alert('Successfully deleted the campaign and its associated tickets!');
    } catch (err: any) {
      alert('Failed to delete campaign: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // ADMIN Action: Trigger random slot shuffling draw winner selector algorithm
  const handleRunLuckyDraw = () => {
    if (!selectedCampaignId) return;
    
    // Collect approved candidates only for the selected campaign
    const approvedEntries = entries.filter(
      e => (e.campaignId || 'active') === selectedCampaignId && e.paymentStatus === 'Approved'
    );

    if (approvedEntries.length === 0) {
      alert('Error: There are no APPROVED participants to select from inside the selected campaign. Verify & approve payments first!');
      return;
    }

    if (!window.confirm(`Initiate lottery engine for ${approvedEntries.length} qualified participants?`)) return;

    // Start UI Slot Shuffle animation
    setSpinning(true);
    setWinnerCelebration(false);

    let counter = 0;
    const maxShuffles = 28;
    const interval = setInterval(() => {
      const tempWinner = approvedEntries[Math.floor(Math.random() * approvedEntries.length)];
      setSpinningName(tempWinner.fullName);
      setSpinningTicket(tempWinner.ticketId);
      counter++;

      if (counter >= maxShuffles) {
        clearInterval(interval);
        
        // Pick absolute final random winner from approved candidates
        const finalWinner = approvedEntries[Math.floor(Math.random() * approvedEntries.length)];
        
        // Execute victory save sequence
        executeWinnerSequence(finalWinner);
      }
    }, 115);
  };

  const executeWinnerSequence = async (winner: LuckyDrawEntry) => {
    if (!selectedCampaignId) return;
    try {
      // 1. Update config document in Firestore
      await updateDoc(doc(db, 'luckyDrawConfig', selectedCampaignId), {
        winnerTicketId: winner.ticketId,
        winnerName: winner.fullName,
        winnerEmail: winner.email,
        winnerWhatsapp: winner.whatsappNumber,
        drawCompleted: true,
        drawCompletedAt: new Date().toISOString(),
        isActive: false
      });

      // 2. Update participant list winner status for entries in this campaign
      const batch = writeBatch(db);
      entries.forEach((ent) => {
        if ((ent.campaignId || 'active') === selectedCampaignId) {
          const entRef = doc(db, 'luckyDrawEntries', ent.id);
          if (ent.id === winner.id) {
            batch.update(entRef, { drawStatus: 'Winner' });
          } else {
            batch.update(entRef, { drawStatus: 'Non-Winner' });
          }
        }
      });
      await batch.commit();

      setSpinning(false);
      setWinnerCelebration(true);

      // Trigger royal traditional welcome splash anthem to blow celebrations
      window.dispatchEvent(new CustomEvent('dh-trigger-welcome-celebration'));
    } catch (err) {
      alert('Error saving winner outcome: ' + (err instanceof Error ? err.message : String(err)));
      setSpinning(false);
    }
  };

  // Search and filtered computations
  const filteredEntries = entries.filter((entry) => {
    const matchesCampaign = (entry.campaignId || 'active') === displayCampaignId;

    const matchesSearch = 
      entry.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.ticketId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.whatsappNumber.includes(searchTerm);

    const matchesStatus = statusFilter === 'All' || entry.paymentStatus === statusFilter;
    const matchesDraw = drawFilter === 'All' || entry.drawStatus === drawFilter;

    return matchesCampaign && matchesSearch && matchesStatus && matchesDraw;
  });

  return (
    <div className="bg-neutral-50 min-h-screen py-10 px-4 sm:px-6 lg:px-8 font-sans" id="dh-luckydraw-stage">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Banner Section with high-contrast Mughal luxury aura */}
        <div className="relative overflow-hidden bg-neutral-900 border border-[#C5A059]/40 rounded p-6 md:p-12 shadow-xl flex flex-col md:flex-row gap-8 items-center">
          <div className="absolute top-0 right-0 p-3 opacity-20 pointer-events-none">
            <Gift size={220} className="text-[#C5A059]" />
          </div>

          {/* Left Block: Active Prize showcase */}
          <div className="w-full md:w-2/5 shrink-0 relative">
            <div className="aspect-[4/3] rounded overflow-hidden border-2 border-[#C5A059]/40 shadow-inner bg-neutral-950">
              <img 
                src={config?.prizeImage || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=1200'} 
                alt="Sherwani Lucky Draw Prize" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute bottom-2 left-2 right-2 bg-neutral-900/90 text-[10px] text-center text-[#E5C07B] font-mono tracking-widest border border-[#C5A059]/30 py-1 uppercase rounded">
              💎 Estimated value Rs. {(config?.prizeValuePkr || 85000).toLocaleString()}
            </div>
          </div>

          {/* Right Block: Draw info & instructions */}
          <div className="flex-grow space-y-4 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#C5A059]/25 border border-[#C5A059]/40 text-[#E5C07B] text-[10px] font-mono tracking-widest uppercase">
              <Sparkles size={11} className="animate-pulse" />
              Mughal Boutique Campaign
            </div>

            <h1 className="font-serif text-3xl md:text-5xl font-extrabold text-white uppercase tracking-wider">
              {config?.prizeTitle || 'Rs. 100 Royal Sherwani Draw'}
            </h1>

            <p className="text-neutral-300 text-xs md:text-sm font-serif leading-relaxed max-w-2xl">
              {config?.prizeDescription || 'Join our legendary lucky draw. Cooperate in groom wear fashion heritage. Put down Rs.100 to acquire fine, custom stitched imperial attire for your perfect royal silhouette.'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mt-2 text-left">
              <div className="bg-neutral-950 border border-[#C5A059]/20 p-3 rounded-lg flex items-center gap-3">
                <div className="p-2 bg-[#C5A059]/10 text-[#C5A059] rounded">
                  <Coins size={18} />
                </div>
                <div>
                  <span className="text-[9px] font-mono tracking-wider text-[#C5A059] uppercase block">Investment</span>
                  <p className="text-sm font-bold text-white font-mono">Rs. 100 Only</p>
                </div>
              </div>

              <div className="bg-neutral-950 border border-[#C5A059]/20 p-3 rounded-lg flex items-center gap-3">
                <div className="p-2 bg-[#C5A059]/10 text-[#C5A059] rounded">
                  <Clock size={18} />
                </div>
                <div>
                  <span className="text-[9px] font-mono tracking-wider text-[#C5A059] uppercase block">Target Draw Date</span>
                  <p className="text-xs font-bold text-white font-mono">{config?.drawDate || 'Check with Dawood'}</p>
                </div>
              </div>
            </div>

            {config?.drawCompleted && (
              <div className="mt-4 bg-amber-500/10 border border-amber-500/30 p-4 rounded text-left">
                <div className="flex items-center gap-2 text-amber-400 font-bold text-sm uppercase tracking-wide">
                  <Trophy size={16} />
                  Official Winner Selected!
                </div>
                <p className="text-[#E5C07B] text-xl font-bold font-mono mt-1">
                  Ticket: {config.winnerTicketId} ({config.winnerName})
                </p>
                <span className="text-[9px] text-neutral-400 block font-mono mt-0.5">
                  Draw date finalized as of {new Date(config.drawCompletedAt || '').toLocaleDateString()}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Global Winner Live Celebration Alert Banner */}
        {winnerCelebration && config?.drawCompleted && (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-neutral-900 border-2 border-[#C5A059] p-8 rounded text-center shadow-2xl relative overflow-hidden"
          >
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#C5A059] text-neutral-950 text-[9px] font-mono uppercase tracking-[0.25em] py-0.5 px-4 font-bold rounded">
              ANNOUNCEMENT
            </div>

            <h3 className="font-serif text-3xl font-bold text-[#E5C07B] uppercase tracking-widest mt-1">
              ♛ We Have a Winner! ♛
            </h3>

            <p className="text-xs text-neutral-300 font-serif max-w-md mx-auto mt-2">
              With full transparency verified on Firestore ledger, we proudly present the selected premium recipient.
            </p>

            <div className="my-6 max-w-md mx-auto bg-neutral-950 border border-[#C5A059]/30 p-5 rounded">
              <div className="text-4xl font-extrabold text-white tracking-widest font-mono select-all">
                {config.winnerTicketId}
              </div>
              <div className="text-base font-bold text-[#C5A059] font-serif uppercase tracking-widest mt-2">
                {config.winnerName}
              </div>
              <p className="text-[10px] text-neutral-400 font-mono mt-1">
                WhatsApp: {config.winnerWhatsapp} | {config.winnerEmail}
              </p>
            </div>

            <p className="text-xs text-neutral-400 font-sans">
              All non-winners have been updated. Reset option is configured on the bottom.
            </p>
          </motion.div>
        )}

        {/* Live Slot Shuffler Lottery Animation block */}
        <AnimatePresence>
          {spinning && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-[#0f0f0f] border-2 border-amber-500 rounded p-8 text-center space-y-4 shadow-xl text-white"
            >
              <div className="animate-spin inline-block w-8 h-8 border-4 border-amber-400 border-t-transparent rounded-full" />
              <h3 className="font-serif text-xl tracking-widest uppercase text-amber-400 font-extrabold animate-pulse">
                🎰 Slot Engine Compiling Candidates 🎰
              </h3>
              <p className="text-xs text-neutral-400">
                Evaluating randomized SHA-256 indexes among payment-verified candidates...
              </p>
              <div className="py-6 max-w-md mx-auto bg-black rounded-lg border border-[#C5A059]/40 shadow-inner">
                <div className="text-2xl font-bold text-amber-300 tracking-widest font-mono">
                  {spinningTicket || 'COMPUTING...'}
                </div>
                <div className="text-xs text-neutral-300 uppercase tracking-widest font-serif mt-1">
                  {spinningName || 'Please wait...'}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ADMIN CONTROL PANEL toggles / blocks */}
        {isAdmin && (
          <div className="bg-neutral-900 border border-neutral-800 text-white p-6 rounded" id="admin-lucky-draw-controls">
            <div className="flex border-b border-neutral-800 pb-3 justify-between items-center flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <Sliders className="text-[#C5A059]" size={20} />
                <h3 className="font-serif text-lg font-bold tracking-wider uppercase text-[#E5C07B]">
                  ♛ Lucky Draw Admin Dashboard ♛
                </h3>
              </div>
              <div className="flex bg-neutral-950 p-1 rounded border border-neutral-800">
                <button 
                  onClick={() => setActiveAdminTab('entries')}
                  className={`px-4 py-1.5 rounded text-[10px] font-mono uppercase tracking-widest cursor-pointer transition-all ${
                    activeAdminTab === 'entries' ? 'bg-[#C5A059] text-neutral-900 font-bold' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Manage Entries ({entries.filter(e => (e.campaignId || 'active') === selectedCampaignId).length})
                </button>
                <button 
                  onClick={() => setActiveAdminTab('prize')}
                  className={`px-4 py-1.5 rounded text-[10px] font-mono uppercase tracking-widest cursor-pointer transition-all ${
                    activeAdminTab === 'prize' ? 'bg-[#C5A059] text-neutral-900 font-bold' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Manage Campaigns ({campaigns.length})
                </button>
              </div>
            </div>

            {activeAdminTab === 'prize' ? (
              <div className="mt-5 space-y-6">
                {/* Campaign Selector & Toolbar */}
                <div className="bg-neutral-950 p-4 border border-neutral-800 rounded flex flex-wrap gap-4 items-center justify-between text-xs">
                  <div className="space-y-1">
                    <span className="text-[#E5C07B] font-mono font-bold block uppercase tracking-wider text-[10px]">Select Campaign to Edit or Run:</span>
                    <select
                      value={selectedCampaignId}
                      onChange={(e) => setSelectedCampaignId(e.target.value)}
                      className="bg-neutral-900 border border-neutral-700 text-white rounded p-2 focus:outline-none text-xs w-64 max-w-full font-sans cursor-pointer focus:ring-1 focus:ring-[#C5A059]"
                    >
                      {campaigns.map((camp) => (
                        <option key={camp.id} value={camp.id}>
                          {camp.prizeTitle} {camp.isActive ? '🔥 (Storefront Live)' : camp.drawCompleted ? '👑 (Completed)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleActivateCampaign(selectedCampaignId)}
                      disabled={loading || campaigns.find(c => c.id === selectedCampaignId)?.isActive}
                      className="bg-[#C5A059] hover:bg-[#AA8039] disabled:bg-neutral-800 disabled:text-neutral-500 text-neutral-950 font-mono font-bold uppercase tracking-wider text-[10px] py-2 px-3.5 rounded cursor-pointer transition-all"
                    >
                      ⭐ Make Active/Live on Storefront
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddCampaignForm(!showAddCampaignForm)}
                      className="bg-neutral-800 border border-neutral-700 hover:bg-neutral-700 text-white font-mono font-bold uppercase tracking-wider text-[10px] py-2 px-3.5 rounded cursor-pointer transition-all flex items-center gap-1.5"
                    >
                      <Plus size={12} /> Launch New Campaign
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCampaign(selectedCampaignId)}
                      disabled={loading || campaigns.find(c => c.id === selectedCampaignId)?.isActive || campaigns.length <= 1}
                      className="bg-red-950 hover:bg-red-900 border border-[#b91c1c]/40 disabled:bg-neutral-800 disabled:border-transparent disabled:text-neutral-500 text-red-200 font-mono font-bold uppercase tracking-wider text-[10px] py-2 px-3.5 rounded cursor-pointer transition-all flex items-center gap-1.5"
                      title={campaigns.length <= 1 ? "Cannot delete the only campaign available" : "Permanently delete campaign and associated entries"}
                    >
                      <Trash2 size={12} /> Delete Campaign
                    </button>
                  </div>
                </div>

                {/* Add New Campaign Form Drawer */}
                {showAddCampaignForm && (
                  <form onSubmit={handleCreateCampaign} className="bg-neutral-950 p-5 rounded border border-[#C5A059]/40 space-y-4 text-neutral-200">
                    <div className="border-b border-neutral-800 pb-2 flex justify-between items-center">
                      <span className="font-serif text-sm font-bold text-[#E5C07B] flex items-center gap-1.5 uppercase tracking-wide">
                        <Plus size={14} className="text-[#C5A059]" /> Create and Setup New Campaign Draw
                      </span>
                      <button 
                        type="button" 
                        onClick={() => setShowAddCampaignForm(false)} 
                        className="text-neutral-400 hover:text-white font-bold text-xs"
                      >
                        ✕ Cancel
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-mono uppercase tracking-widest text-[#E5C07B] block mb-1">Campaign Prize Title</label>
                        <input
                          type="text"
                          required
                          value={newPrizeTitle}
                          onChange={(e) => setNewPrizeTitle(e.target.value)}
                          placeholder="e.g. Traditional Mughal Royal Sherwani Edition"
                          className="w-full bg-neutral-900 border border-neutral-700 text-white p-2.5 text-xs rounded focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono uppercase tracking-widest text-[#E5C07B] block mb-1">Estimated Prize Value (Rs.)</label>
                        <input
                          type="number"
                          required
                          value={newPrizeValuePkr}
                          onChange={(e) => setNewPrizeValuePkr(Number(e.target.value))}
                          className="w-full bg-neutral-900 border border-neutral-700 text-white p-2.5 text-xs rounded focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-mono uppercase tracking-widest text-[#E5C07B] block mb-1">Target End Date (Draw Date)</label>
                        <input
                          type="date"
                          required
                          value={newDrawDate}
                          onChange={(e) => setNewDrawDate(e.target.value)}
                          className="w-full bg-neutral-900 border border-neutral-700 text-white p-2.5 text-xs rounded focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono uppercase tracking-widest text-[#E5C07B] block mb-1">Prize Image URL</label>
                        <input
                          type="text"
                          value={newPrizeImage}
                          onChange={(e) => setNewPrizeImage(e.target.value)}
                          placeholder="https://images.unsplash.com/..."
                          className="w-full bg-neutral-900 border border-neutral-700 text-white p-2.5 text-xs rounded focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-mono uppercase tracking-widest text-[#E5C07B] block mb-1">Target Campaign Description & Rules</label>
                      <textarea
                        required
                        value={newPrizeDescription}
                        onChange={(e) => setNewPrizeDescription(e.target.value)}
                        placeholder="Detail materials, embroidery, guidelines, and target timelines..."
                        rows={2}
                        className="w-full bg-neutral-900 border border-neutral-700 text-white p-2.5 text-xs rounded focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
                      />
                    </div>

                    <div className="pt-1 flex gap-2 justify-end">
                      <button 
                        type="submit" 
                        disabled={isCreatingNewCamp} 
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-mono font-bold uppercase tracking-widest text-[10px] py-2 px-4 rounded cursor-pointer transition-all"
                      >
                        {isCreatingNewCamp ? 'Deploying...' : '🚀 Create & Activate This Campaign'}
                      </button>
                    </div>
                  </form>
                )}

                {/* Edit Form for Currently Selected Campaign Config */}
                <form onSubmit={handleSaveConfig} className="grid grid-cols-1 md:grid-cols-2 gap-5 text-neutral-800 bg-neutral-950 p-5 rounded border border-neutral-800">
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-mono uppercase tracking-widest text-[#E5C07B] font-bold block mb-1">
                        Prize Title
                      </label>
                      <input 
                        type="text" 
                        value={prizeTitle}
                        onChange={(e) => setPrizeTitle(e.target.value)}
                        placeholder="e.g. Royal Gold Tilla Jamawar Sherwani"
                        className="w-full bg-white border border-neutral-300 p-2.5 rounded text-xs select-text focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
                        required
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-mono uppercase tracking-widest text-[#E5C07B] font-bold block mb-1">
                        Estimated Prize Value (Rs)
                      </label>
                      <input 
                        type="number" 
                        value={prizeValuePkr}
                        onChange={(e) => setPrizeValuePkr(Number(e.target.value))}
                        className="w-full bg-white border border-neutral-300 p-2.5 rounded text-xs select-text focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
                        required
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-mono uppercase tracking-widest text-[#E5C07B] font-bold block mb-1">
                        Target Draw Date/Time
                      </label>
                      <input 
                        type="date" 
                        value={drawDate}
                        onChange={(e) => setDrawDate(e.target.value)}
                        className="w-full bg-white border border-neutral-300 p-2.5 rounded text-xs select-text focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-mono uppercase tracking-widest text-[#E5C07B] font-bold block mb-1">
                        Prize Image URL (Unsplash or Cloudinary)
                      </label>
                      <input 
                        type="text" 
                        value={prizeImage}
                        onChange={(e) => setPrizeImage(e.target.value)}
                        placeholder="https://..."
                        className="w-full bg-white border border-neutral-300 p-2.5 rounded text-xs select-text focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
                        required
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-mono uppercase tracking-widest text-[#E5C07B] font-bold block mb-1">
                        Prize Details/Description
                      </label>
                      <textarea 
                        value={prizeDescription}
                        onChange={(e) => setPrizeDescription(e.target.value)}
                        placeholder="Enter fabric details, stitch type, embellishment details..."
                        rows={3}
                        className="w-full bg-white border border-neutral-300 p-2.5 rounded text-xs select-text focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
                        required
                      />
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                        type="submit"
                        disabled={isSavingConfig}
                        className="flex-grow bg-[#C5A059] hover:bg-[#AA8039] text-neutral-900 font-mono font-bold uppercase tracking-widest text-[10px] py-3 px-4 rounded cursor-pointer transition-all"
                      >
                        {isSavingConfig ? 'Saving...' : '💾 Update Configurations'}
                      </button>
                      <button
                        type="button"
                        onClick={handleResetDraw}
                        disabled={loading}
                        className="bg-red-950 text-red-100 hover:bg-red-900 border border-red-800 font-mono text-[9px] uppercase tracking-wider px-3 rounded cursor-pointer transition-all"
                      >
                        🔄 Reset Campaign
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="flex bg-neutral-950 p-3.5 border border-neutral-800 rounded items-center gap-2 mb-3 select-none text-xs">
                  <span className="text-neutral-400 block font-mono uppercase tracking-wider">Managing Campaign:</span>
                  <strong className="text-white font-serif">{campaigns.find(c => c.id === selectedCampaignId)?.prizeTitle || 'Active Draw'}</strong>
                </div>

                <div className="flex justify-between items-center flex-wrap gap-3 bg-neutral-950 p-4 border border-neutral-800 rounded">
                  <div className="text-xs">
                    <span className="text-neutral-400 block font-mono">Lottery Pool Size:</span>
                    <strong className="text-[#E5C07B] text-base font-mono">
                      {entries.filter(e => (e.campaignId || 'active') === selectedCampaignId && e.paymentStatus === 'Approved').length} Approved Tickets
                    </strong>
                    <span className="text-neutral-500 block text-[10px] mt-0.5">
                      (Total {entries.filter(e => (e.campaignId || 'active') === selectedCampaignId).length} registrations in selected campaign)
                    </span>
                  </div>

                  <div className="flex gap-2.5">
                    <button
                      onClick={handleRunLuckyDraw}
                      className="bg-amber-500 hover:bg-amber-600 text-neutral-900 font-mono font-bold uppercase tracking-widest text-[10px] py-3 px-5 rounded cursor-pointer transition-all flex items-center gap-1.5"
                    >
                      🎰 RUN LUCKY DRAW LOTTERY NOW
                    </button>
                  </div>
                </div>

                <div className="text-[10px] font-mono text-neutral-400">
                  Tip: Filter entries in the main participants grid below to inspect payment screenshots, then click <strong className="text-emerald-400">Approve</strong> to add them to the selection engine pool!
                </div>
              </div>
            )}
          </div>
        )}

        {/* Content Bento Grid: Left Form, Right Dynamic Instructions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Form Side - Bento Col 5 */}
          {!isAdmin && (
            <div className="lg:col-span-5 bg-white border border-neutral-200 rounded p-5 shadow-sm space-y-6">
            <div className="border-b border-neutral-100 pb-3">
              <h2 className="font-serif text-lg font-extrabold text-neutral-800 uppercase tracking-wider flex items-center gap-2">
                <Ticket className="text-[#C5A059]" size={18} />
                Acquire Lucky Ticket
              </h2>
              <p className="text-[11px] text-neutral-500 font-serif">
                Fill details, transmit Rs.100 and secure ticket in Lahore registry
              </p>
            </div>

            {/* Traditional instructions block */}
            <div className="bg-[#fdfbf7] border border-[#C5A059]/20 p-4 rounded space-y-3.5">
              <span className="text-[9px] font-mono uppercase tracking-widest text-[#C5A059] font-bold block flex items-center gap-1.5">
                <QrCode size={12} />
                Standard Pakistan Payment Details
              </span>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-white p-2.5 rounded border border-neutral-150">
                  <span className="font-bold text-neutral-800 text-[10px] block">🟢 EASYPEAISA</span>
                  <p className="font-mono mt-0.5 select-all font-semibold break-all text-[11px]">0343-4447403</p>
                  <span className="text-[9px] text-neutral-400 block break-all">Dulha House</span>
                </div>
                <div className="bg-white p-2.5 rounded border border-neutral-150">
                  <span className="font-bold text-neutral-800 text-[10px] block">🔴 JAZZCASH</span>
                  <p className="font-mono mt-0.5 select-all font-semibold break-all text-[11px]">0317-7500221</p>
                  <span className="text-[9px] text-neutral-400 block break-all">Dulha House</span>
                </div>
              </div>
              <div className="text-[9px] text-neutral-400 leading-relaxed font-mono">
                Kindly transfer exactly **Rs. 100** to either option listed, capture a screenshot of your transaction voucher, and upload below. Autogenerated ticket ID will instantly register.
              </div>
            </div>

            {/* Execution Form */}
            <form onSubmit={handleJoinDraw} className="space-y-4">
              
              {joiningError && (
                <div className="bg-red-50 text-red-700 text-xs p-3 rounded border border-red-200">
                  ⚠️ {joiningError}
                </div>
              )}

              {joiningSuccess && (
                <div className="bg-emerald-50 text-emerald-800 text-xs p-4 rounded border border-emerald-200 space-y-1">
                  <span className="font-bold block">{joiningSuccess}</span>
                  {generatedTicketId && (
                    <div className="pt-2">
                      <span className="text-[10px] text-neutral-500 uppercase font-mono block">YOUR EXCLUSIVE TICKET ID:</span>
                      <strong className="text-lg font-mono text-neutral-800 select-all block py-1 bg-white border border-neutral-200 text-center rounded mt-1">
                        {generatedTicketId}
                      </strong>
                    </div>
                  )}
                  <span className="text-[9px] text-neutral-500 block font-serif pt-1">
                    Wait for admin verification. Once verified, you will be part of the active selection pool!
                  </span>
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="text-[9px] font-mono uppercase tracking-widest text-neutral-500 font-bold block mb-1">
                    Your Full Name
                  </label>
                  <div className="relative">
                    <User size={13} className="absolute left-3 top-3 text-neutral-400" />
                    <input 
                      type="text" 
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Usman Malik"
                      className="w-full bg-white border border-neutral-300 pl-8 pr-3 py-2 rounded text-xs select-text focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[9px] font-mono uppercase tracking-widest text-neutral-500 font-bold block mb-1">
                    Email Address
                  </label>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. usman@gmail.com"
                    className="w-full bg-white border border-neutral-300 p-2 rounded text-xs select-text focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
                    required
                  />
                </div>

                <div>
                  <label className="text-[9px] font-mono uppercase tracking-widest text-neutral-500 font-bold block mb-1">
                    WhatsApp Number
                  </label>
                  <div className="relative">
                    <Phone size={13} className="absolute left-3 top-3 text-neutral-400" />
                    <input 
                      type="text" 
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="e.g. 03007654321"
                      className="w-full bg-white border border-neutral-300 pl-8 pr-3 py-2 rounded text-xs select-text focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[9px] font-mono uppercase tracking-widest text-neutral-500 font-bold block mb-1">
                    Paid Via Gateway
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className={`border rounded p-2.5 flex items-center justify-center gap-2 cursor-pointer transition-colors text-xs font-mono font-bold ${
                      paymentMethod === 'Easypaisa' 
                        ? 'border-emerald-500 bg-emerald-50/50 text-emerald-800' 
                        : 'border-neutral-200 hover:bg-neutral-50'
                    }`}>
                      <input 
                        type="radio" 
                        name="method" 
                        value="Easypaisa"
                        checked={paymentMethod === 'Easypaisa'}
                        onChange={() => setPaymentMethod('Easypaisa')}
                        className="sr-only"
                      />
                      🟢 Easypaisa
                    </label>

                    <label className={`border rounded p-2.5 flex items-center justify-center gap-2 cursor-pointer transition-colors text-xs font-mono font-bold ${
                      paymentMethod === 'JazzCash' 
                        ? 'border-amber-500 bg-amber-50/50 text-amber-800' 
                        : 'border-neutral-200 hover:bg-[#fcf7ee]'
                    }`}>
                      <input 
                        type="radio" 
                        name="method" 
                        value="JazzCash"
                        checked={paymentMethod === 'JazzCash'}
                        onChange={() => setPaymentMethod('JazzCash')}
                        className="sr-only"
                      />
                      🔴 JazzCash
                    </label>
                  </div>
                </div>

                <div>
                  <label className="text-[9px] font-mono uppercase tracking-widest text-neutral-500 font-bold block mb-1">
                    Screenshot Proof (Rs. 100 Receipt)
                  </label>
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-all ${
                      dragActive ? 'border-[#C5A059] bg-[#fdfbf7]' : 'border-neutral-300 hover:border-[#C5A059]'
                    }`}
                  >
                    <input 
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept="image/*"
                      className="hidden"
                    />
                    
                    {screenshot ? (
                      <div className="space-y-2">
                        <div className="w-16 h-16 mx-auto rounded overflow-hidden border border-neutral-200">
                          <img src={screenshot} alt="Payment proof preview" className="w-full h-full object-cover" />
                        </div>
                        <span className="text-[10px] text-emerald-600 block font-mono font-bold">✓ Screenshot Compressed Successfully</span>
                        <span className="text-[9px] text-neutral-400 block hover:underline">Click to swap screenshot</span>
                      </div>
                    ) : (
                      <div className="space-y-1.5 py-2">
                        <ImageIcon className="mx-auto text-neutral-400" size={24} />
                        <p className="text-[11px] text-neutral-700 font-serif">
                          Drag & drop voucher screenshot, or <span className="text-[#C5A059] font-bold">browse files</span>
                        </p>
                        <span className="text-[9px] text-neutral-400 block font-mono">JPG, PNG allowed (Tightly compressed)</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-neutral-900 hover:bg-neutral-950 text-[#C5A059] py-3.5 rounded font-mono font-bold uppercase tracking-widest text-xs cursor-pointer transition-all shadow border border-[#C5A059]/40 flex items-center justify-center gap-1.5"
              >
                {isSubmitting ? (
                  <span className="animate-spin inline-block w-3 h-3 border-2 border-[#C5A059] border-t-transparent rounded-full" />
                ) : (
                  <>🎯 Register For Lucky Draw Ticket</>
                )}
              </button>
            </form>
          </div>
          )}

          {/* Right Bento - dynamic public statistics / info card */}
          <div className={`${isAdmin ? 'lg:col-span-12' : 'lg:col-span-7'} bg-white border border-neutral-200 rounded p-5 shadow-sm space-y-6`}>
            {isAdmin ? (
              /* ========================================================== */
              /* ADMIN LEDGER VIEW                                          */
              /* ========================================================== */
              <>
                <div className="border-b border-neutral-100 pb-3 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                  <div>
                    <h2 className="font-serif text-lg font-extrabold text-neutral-800 uppercase tracking-wider">
                      Campaign Registry Ledger
                    </h2>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-neutral-500 font-mono uppercase">Campaign View:</span>
                      <select
                        value={displayCampaignId}
                        onChange={(e) => setDisplayCampaignId(e.target.value)}
                        className="bg-neutral-50 border border-neutral-300 rounded px-1.5 py-0.5 text-[11px] font-sans text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
                      >
                        {campaigns.map((camp) => (
                          <option key={camp.id} value={camp.id}>
                            {camp.prizeTitle} {camp.isActive ? '🔥' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="bg-neutral-900 border border-[#C5A059]/40 text-[#E5C07B] py-1 px-3 rounded font-mono text-[10px] uppercase font-bold tracking-widest self-start sm:self-center">
                    🏆 Pool: {entries.filter(e => (e.campaignId || 'active') === displayCampaignId).length} Joined
                  </div>
                </div>

                {/* Filter tools */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  <div className="sm:col-span-4 relative">
                    <Search size={14} className="absolute left-3 top-3 text-neutral-400" />
                    <input 
                      type="text"
                      placeholder="Search name/ticket..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full bg-neutral-50 text-xs border border-neutral-300 pl-8 pr-3 py-2 rounded focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
                    />
                  </div>

                  <div className="sm:col-span-4 flex items-center gap-2">
                    <Filter size={12} className="text-neutral-400 shrink-0" />
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as any)}
                      className="w-full bg-neutral-50 text-[11px] border border-neutral-300 p-2 rounded focus:outline-none"
                    >
                      <option value="All">All Gateway Status</option>
                      <option value="Pending">🕒 Pending Verification</option>
                      <option value="Approved">🟢 Approved/Verified</option>
                      <option value="Rejected">🔴 Rejected Receipts</option>
                    </select>
                  </div>

                  <div className="sm:col-span-4 select-all">
                    <select
                      value={drawFilter}
                      onChange={(e) => setDrawFilter(e.target.value as any)}
                      className="w-full bg-neutral-50 text-[11px] border border-neutral-300 p-2 rounded focus:outline-none"
                    >
                      <option value="All">All Lottery Status</option>
                      <option value="Joined">🎟️ Active Nominees</option>
                      <option value="Winner">👑 Selected Winners</option>
                      <option value="Non-Winner">🎭 Other Contenders</option>
                    </select>
                  </div>
                </div>

                {/* List entries (ADMIN gets full details) */}
                {loading ? (
                  <div className="py-20 text-center">
                    <div className="animate-spin inline-block w-8 h-8 border-4 border-[#C5A059] border-t-transparent rounded-full mb-3" />
                    <p className="text-xs text-neutral-400 font-mono">Syncing real-time Firestore database ledger...</p>
                  </div>
                ) : filteredEntries.length === 0 ? (
                  <div className="py-20 text-center border border-dashed border-neutral-200 rounded-lg">
                    <Ticket className="mx-auto text-neutral-300 mb-2" size={32} />
                    <p className="text-xs text-neutral-500 font-serif font-bold">No entries matched current parameters</p>
                    <span className="text-[10px] text-neutral-400 block mt-0.5">Change filters of current campaign registration.</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-1">
                    {filteredEntries.map((entry) => {
                      const entryDate = new Date(entry.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric'
                      });

                      return (
                        <div 
                          key={entry.id}
                          className={`border rounded p-3 text-left space-y-2.5 relative transition-all ${
                            entry.drawStatus === 'Winner' 
                              ? 'bg-amber-500/10 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.15)] ring-1 ring-amber-400' 
                              : entry.paymentStatus === 'Rejected'
                              ? 'bg-red-50/30 border-red-200'
                              : 'bg-white border-neutral-200 hover:border-neutral-300 hover:shadow-sm'
                          }`}
                        >
                          {/* Ticket top tag row */}
                          <div className="flex justify-between items-center bg-neutral-50 p-1.5 rounded border border-neutral-100">
                            <span className="text-[10px] font-mono tracking-wider font-bold text-neutral-800 uppercase">
                              🎟️ {entry.ticketId}
                            </span>
                            <span className="text-[9px] text-neutral-400 font-mono">
                              {entryDate}
                            </span>
                          </div>

                          {/* Info details */}
                          <div className="flex gap-2.5 items-start">
                            <div 
                              onClick={() => setSelectedScreenshotPreview(entry.screenshot)}
                              className="w-12 h-16 rounded overflow-hidden bg-neutral-50 border border-neutral-200 cursor-pointer shrink-0 relative group"
                              title="Click to view full screenshot proof"
                            >
                              <img src={entry.screenshot} alt="Trans" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="text-white text-[8px] font-mono">ZOOM</span>
                              </div>
                            </div>

                            <div className="space-y-0.5 min-w-0">
                              <h4 className="font-serif text-xs font-bold text-neutral-800 truncate">
                                {entry.fullName}
                              </h4>
                              <p className="text-[10px] text-neutral-500 font-mono truncate">{entry.email}</p>
                              <p className="text-[10px] text-neutral-500 font-mono select-all font-bold">WhatsApp: {entry.whatsappNumber}</p>
                              <span className="text-[9px] text-neutral-400 font-mono block">Paid: {entry.paymentMethod}</span>
                            </div>
                          </div>

                          {/* Badges system */}
                          <div className="flex gap-2 justify-between items-center pt-1 flex-wrap">
                            <div className="flex gap-1.5">
                              {entry.paymentStatus === 'Approved' ? (
                                <span className="text-[10px] font-mono font-bold uppercase text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-300/40">
                                  ✓ Verified
                                </span>
                              ) : entry.paymentStatus === 'Rejected' ? (
                                <span className="text-[10px] font-mono font-bold uppercase text-red-800 bg-red-50 px-1.5 py-0.5 rounded border border-red-300/40">
                                  Rejected
                                </span>
                              ) : (
                                <span className="text-[10px] font-mono uppercase text-amber-805 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-300/40">
                                  🕒 Pending
                                </span>
                              )}

                              {entry.drawStatus === 'Winner' && (
                                <span className="text-[10px] font-mono bg-amber-500 text-neutral-905 px-1.5 py-0.5 rounded font-extrabold uppercase border border-amber-400">
                                  👑 Winner
                                </span>
                              )}
                            </div>

                            <div className="flex gap-1">
                              {entry.paymentStatus !== 'Approved' && (
                                <button
                                  onClick={() => handleUpdatePaymentStatus(entry.id, 'Approved')}
                                  className="p-1 text-emerald-600 hover:bg-emerald-50 rounded transition-colors"
                                  title="Approve & Verify Receipt"
                                >
                                  <CheckCircle size={14} />
                                </button>
                              )}
                              {entry.paymentStatus !== 'Rejected' && (
                                <button
                                  onClick={() => handleUpdatePaymentStatus(entry.id, 'Rejected')}
                                  className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                                  title="Reject Receipt"
                                >
                                  <XCircle size={14} />
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteEntry(entry.id)}
                                className="p-1 text-neutral-400 hover:text-red-600 rounded transition-colors"
                                title="Delete entry trace"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              /* ========================================================== */
              /* CUSTOMER TICKETS DASHBOARD VIEW                            */
              /* ========================================================== */
              <div className="space-y-6">
                {/* Visual Tab system to toggle between own tickets and public transparent approved ledger */}
                <div className="flex border-b border-neutral-200 pb-0 gap-6">
                  <button
                    onClick={() => setActiveCustomerTab('my-tickets')}
                    className={`pb-3 text-xs font-mono uppercase tracking-wider font-bold border-b-2 cursor-pointer transition-all ${
                      activeCustomerTab === 'my-tickets'
                        ? 'border-[#C5A059] text-neutral-900'
                        : 'border-transparent text-neutral-400 hover:text-neutral-700'
                    }`}
                  >
                    🎟️ My Tracking Dashboard ({entries.length})
                  </button>
                  <button
                    onClick={() => setActiveCustomerTab('public-ledger')}
                    className={`pb-3 text-xs font-mono uppercase tracking-wider font-bold border-b-2 cursor-pointer transition-all ${
                      activeCustomerTab === 'public-ledger'
                        ? 'border-[#C5A059] text-neutral-900'
                        : 'border-transparent text-neutral-400 hover:text-neutral-700'
                    }`}
                  >
                    🌐 Public Approved Ledger ({approvedEntries.length})
                  </button>
                </div>

                {activeCustomerTab === 'my-tickets' ? (
                  <div className="space-y-6">
                    <div className="border-b border-neutral-100 pb-3">
                      <h2 className="font-serif text-lg font-extrabold text-[#C5A059] uppercase tracking-wider flex items-center gap-2">
                        <Clock className="text-[#C5A059]" size={18} />
                        Your Tickets Dashboard
                      </h2>
                      <p className="text-[11px] text-neutral-500 font-serif">
                        Live verification and victory status of your applied lucky draw entries.
                      </p>
                    </div>

                    {/* Dashboard Ledger List */}
                    {loading ? (
                      <div className="py-12 text-center bg-white border border-neutral-200 rounded p-6">
                        <div className="animate-spin inline-block w-6 h-6 border-2 border-[#C5A059] border-t-transparent rounded-full mb-3" />
                        <p className="text-[10px] text-neutral-400 font-mono">Syncing your personal ticket status ledger...</p>
                      </div>
                    ) : entries.length === 0 ? (
                      <div className="py-16 text-center border border-dashed border-neutral-200 rounded-lg bg-neutral-50 px-4 space-y-3">
                        <Ticket className="mx-auto text-neutral-300" size={36} />
                        <p className="text-xs font-serif font-bold text-neutral-700">No active tickets registered yet</p>
                        <p className="text-[10px] text-neutral-500 max-w-xs mx-auto leading-relaxed">
                          Transfer exactly **Rs. 100** to either option listed on the left, capture proof, and submit the entry form to see your ticket status live!
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex justify-between items-center bg-neutral-900 border border-[#C5A059]/30 text-[#E5C07B] py-2 px-3.5 rounded font-mono text-[10px] uppercase font-bold tracking-widest">
                          <span>🎟️ Registered Tickets ({entries.length})</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-1">
                          {entries.map((entry) => {
                            const entryDate = new Date(entry.createdAt).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric'
                            });

                            return (
                              <div 
                                key={entry.id}
                                className={`border rounded-lg p-3.5 text-left space-y-3 relative transition-all bg-white shadow-xs ${
                                  entry.drawStatus === 'Winner' 
                                    ? 'bg-amber-500/10 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.15)] ring-1 ring-amber-400' 
                                    : entry.paymentStatus === 'Rejected'
                                    ? 'bg-red-50/30 border-red-200'
                                    : 'bg-white border-neutral-200 hover:border-neutral-300 shadow-xs'
                                }`}
                              >
                                {/* Ticket header tag */}
                                <div className="flex justify-between items-center bg-neutral-900 text-[#C5A059] px-2.5 py-1.5 rounded text-xs select-all font-mono font-bold">
                                  <span>🎟️ {entry.ticketId}</span>
                                  <span className="text-[9px] opacity-85 font-normal">{entryDate}</span>
                                </div>

                                {/* Ticket details (Full Name, Contact, Gateway) */}
                                <div className="space-y-1 text-xs text-neutral-700">
                                  <p className="font-serif">
                                    <strong className="text-neutral-500 uppercase font-mono text-[9px] block">Participant</strong>
                                    <span className="text-neutral-900 font-bold font-serif">{entry.fullName}</span>
                                  </p>
                                  <p className="font-mono text-[10px] select-all text-neutral-500">Email: {entry.email}</p>
                                  <p className="font-mono text-[10px] select-all text-neutral-500">WhatsApp: {entry.whatsappNumber}</p>
                                  <p className="font-mono text-[10px]">Gateway: <strong className="text-neutral-800">{entry.paymentMethod}</strong></p>
                                </div>

                                {/* Screenshot Proof block */}
                                <div className="flex gap-2.5 items-center bg-neutral-50 p-2 rounded border border-neutral-200">
                                  <div 
                                    onClick={() => setSelectedScreenshotPreview(entry.screenshot)}
                                    className="w-10 h-10 rounded overflow-hidden border border-neutral-300 shrink-0 cursor-pointer relative group"
                                    title="Click to view full screenshot proof"
                                  >
                                    <img src={entry.screenshot} alt="Payment Proof" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                      <span className="text-white text-[8px] font-mono">ZOOM</span>
                                    </div>
                                  </div>
                                  <span className="text-[9px] text-neutral-550 font-mono leading-tight">
                                    Click thumbnail to view your uploaded Rs. 100 transfer receipt proof
                                  </span>
                                </div>

                                {/* Payment status, drawing/nominee status badges */}
                                <div className="flex gap-1.5 pt-2 border-t border-neutral-100 flex-wrap items-center">
                                  {entry.paymentStatus === 'Approved' ? (
                                    <span className="text-[9px] font-mono font-bold uppercase text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                                      ✓ Verified
                                    </span>
                                  ) : entry.paymentStatus === 'Rejected' ? (
                                    <span className="text-[9px] font-mono font-bold uppercase text-red-800 bg-red-50 px-1.5 py-0.5 rounded border border-red-200">
                                      Rejected Receipts
                                    </span>
                                  ) : (
                                    <span className="text-[9px] font-mono uppercase text-amber-801 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                                      🕒 Pending
                                    </span>
                                  )}

                                  {entry.drawStatus === 'Winner' ? (
                                    <span className="text-[9px] font-mono bg-amber-500 text-neutral-950 px-1.5 py-0.5 rounded font-extrabold uppercase border border-amber-400 shadow animate-pulse">
                                      👑 Selected Winner!
                                    </span>
                                  ) : (
                                    <span className="text-[9px] font-mono text-indigo-800 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200">
                                      🎟️ Active Nominee
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  /* ========================================================== */
                  /* PUBLIC TRANSPARENT APPROVED LEDGER REGISTRY                */
                  /* ========================================================== */
                  <div className="space-y-6 animate-fade-in">
                    <div className="border-b border-neutral-100 pb-3 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                      <div>
                        <h2 className="font-serif text-lg font-extrabold text-[#C5A059] uppercase tracking-wider flex items-center gap-2">
                          <CheckCircle className="text-[#C5A059]" size={18} />
                          Approved Participants Ledger
                        </h2>
                        <p className="text-[11px] text-neutral-500 font-serif">
                          Decentralized public record of audited and approved contestants.
                        </p>
                      </div>
                      <div className="bg-neutral-900 border border-[#C5A059]/40 text-[#E5C07B] py-1 px-3 rounded font-mono text-[10px] uppercase font-bold tracking-widest shrink-0 self-start sm:self-auto">
                        Verified: {approvedEntries.length} Contenders
                      </div>
                    </div>

                    {/* Public search bar */}
                    <div className="relative">
                      <Search size={14} className="absolute left-3 top-3.5 text-neutral-450" />
                      <input 
                        type="text"
                        placeholder="Search approved participants by name or Screenshot ID (Ticket ID)..."
                        value={publicSearchTerm}
                        onChange={(e) => setPublicSearchTerm(e.target.value)}
                        className="w-full bg-[#fbfaf8] text-xs border border-neutral-300 rounded-lg pl-9 pr-4 py-3 focus:outline-none focus:ring-1 focus:ring-[#C5A059] focus:border-[#C5A059] text-neutral-808 font-sans"
                      />
                    </div>

                    {/* Filter and Display Approved entries */}
                    {approvedEntries.length === 0 ? (
                      <div className="py-16 text-center border border-dashed border-neutral-200 rounded-lg bg-neutral-50 px-4">
                        <Ticket className="mx-auto text-neutral-300 mb-2" size={32} />
                        <p className="text-xs font-serif font-bold text-neutral-500">No approved participants are currently on record.</p>
                        <span className="text-[10px] text-neutral-450 block mt-0.5">Please check back soon while the admin verifies incoming screenshot receipts!</span>
                      </div>
                    ) : (
                      (() => {
                        const filtered = approvedEntries.filter((entry) => {
                          const queryLower = publicSearchTerm.toLowerCase();
                          return (
                            entry.fullName.toLowerCase().includes(queryLower) ||
                            entry.ticketId.toLowerCase().includes(queryLower) ||
                            (entry.email && entry.email.toLowerCase().includes(queryLower))
                          );
                        });

                        if (filtered.length === 0) {
                          return (
                            <div className="py-12 text-center text-neutral-500 font-serif italic text-xs">
                              No approved entries matched "{publicSearchTerm}". Try searching a different ticket ID or name.
                            </div>
                          );
                        }

                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-1">
                            {filtered.map((entry) => {
                              const approvedDate = new Date(entry.createdAt).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric'
                              });

                              return (
                                <div 
                                  key={entry.id}
                                  className="border border-emerald-100 bg-emerald-50/10 rounded-lg p-3.5 text-left space-y-3 relative hover:border-emerald-250 hover:bg-emerald-50/20 transition-all shadow-xs"
                                >
                                  {/* Ticket ID is labeled clearly as Screenshot ID (Ticket ID) to avoid ambiguity */}
                                  <div className="flex justify-between items-center bg-emerald-50 border border-emerald-150 text-emerald-990 px-2.5 py-1.5 rounded text-xs select-all font-mono font-bold">
                                    <span className="truncate">🎟️ Screenshot ID: {entry.ticketId}</span>
                                    <span className="text-[9px] font-normal shrink-0">{approvedDate}</span>
                                  </div>

                                  {/* Content */}
                                  <div className="space-y-1 text-xs">
                                    <p className="font-serif">
                                      <strong className="text-neutral-500 uppercase font-mono text-[9px] block">Contestant Name</strong>
                                      <span className="text-neutral-950 font-bold font-serif">{entry.fullName}</span>
                                    </p>
                                    
                                    <div className="flex justify-between items-center pt-1.5 border-t border-dashed border-emerald-100/60 mt-2">
                                      <span className="text-[9px] font-mono text-neutral-500 uppercase">Verification Status</span>
                                      <span className="text-[10px] font-mono font-extrabold uppercase text-emerald-800 bg-emerald-100/70 border border-emerald-300 py-0.5 px-2 rounded-full inline-flex items-center gap-1">
                                        ● Approved
                                      </span>
                                    </div>
                                  </div>

                                  {/* Verification Screenshot thumbnail */}
                                  <div className="flex gap-2 items-center bg-white p-1.5 rounded border border-emerald-100/50">
                                    <div 
                                      onClick={() => setSelectedScreenshotPreview(entry.screenshot)}
                                      className="w-8 h-10 rounded overflow-hidden border border-neutral-250 shrink-0 cursor-pointer relative group"
                                      title="Click to view payment screenshot proof"
                                    >
                                      <img src={entry.screenshot} alt="Voucher proof" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <span className="text-white text-[7px] font-mono font-bold">ZOOM</span>
                                      </div>
                                    </div>
                                    <span className="text-[9px] text-neutral-500 font-serif leading-tight">
                                      Vouched on {entry.paymentMethod} transfer
                                    </span>
                                  </div>

                                </div>
                              );
                            })}
                          </div>
                        );
                      })()
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Informative footer explaining transparency */}
        <div className="bg-[#fcfaf5] border border-neutral-200 rounded p-4 flex gap-3.5 items-start text-left max-w-4xl mx-auto">
          <Info className="text-[#C5A059] shrink-0 mt-0.5" size={16} />
          <div className="space-y-1">
            <h4 className="text-xs font-serif font-bold text-neutral-800 uppercase tracking-wider">
              Secure Auditable Blockchain-Like Verifiability
            </h4>
            <p className="text-[10px] text-neutral-500 font-serif leading-relaxed">
              Every lucky ticket generated on Dulha House web application is recorded live in a secure, decentralized cloud database powered by Firestore Enterprise. Registered entries can be scrutinized by all guests on this page to uphold pristine transparency levels behind Pakistan's premier fashion lottery.
            </p>
          </div>
        </div>
      </div>

      {/* Proof Zoom Overlay view modal */}
      <AnimatePresence>
        {selectedScreenshotPreview && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 cursor-pointer"
            onClick={() => setSelectedScreenshotPreview(null)}
          >
            <motion.div 
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="max-w-md w-full bg-neutral-900 border-2 border-[#C5A059] rounded p-2"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative">
                <img 
                  src={selectedScreenshotPreview} 
                  alt="Full verification screenshot" 
                  className="w-full h-auto max-h-[80vh] object-contain rounded"
                />
                <button 
                  onClick={() => setSelectedScreenshotPreview(null)}
                  className="absolute -top-3 -right-3 bg-[#C5A059] text-neutral-950 font-bold w-6 h-6 rounded-full flex items-center justify-center cursor-pointer hover:bg-[#AA8039]"
                >
                  ✕
                </button>
              </div>
              <div className="p-3 text-center text-[10px] text-neutral-300 font-mono tracking-wider">
                Verifying Receipt Authenticism proof
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
