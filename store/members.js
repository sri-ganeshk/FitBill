import { create } from 'zustand';
import axios from 'axios';

export const useMembersStore = create((set, get) => ({
  allMembers: [],
  isLoading: false,
  error: null,
  lastFetched: null, // Track when data was last fetched
  initialized: false, // Track if the store has been initialized
  
  // Initialize the store - call this when app starts or user logs in
  initialize: async (token) => {
    const { initialized, isLoading } = get();
    
    // If already initializing or initialized recently, don't duplicate
    if (isLoading) return;
    
    const now = new Date('2025-04-05 07:45:41'); // Using current time
    const lastFetch = get().lastFetched;
    const cacheExpired = !lastFetch || 
                       ((now - new Date(lastFetch)) > 60000); // 1 minute cache
    
    // Skip if already initialized and cache not expired
    if (initialized && !cacheExpired && get().allMembers.length > 0) {
      console.log("Members data already initialized and fresh");
      return;
    }
    
    console.log("Initializing members data store...");
    await get().fetchMembers(token);
    set({ initialized: true });
  },
  
  // Fetch all members in one call
  fetchMembers: async (token, forceRefresh = false) => {
    const { lastFetched, isLoading } = get();
    const now = new Date('2025-04-05 07:45:41'); // Using current time
    
    // If already loading, don't start another request
    if (isLoading) return;
    
    // Skip fetching if data was loaded in the last 60 seconds (unless force refresh)
    const cacheExpired = !lastFetched || 
                         ((now - new Date(lastFetched)) > 60000);
    if (!forceRefresh && !cacheExpired && get().allMembers.length > 0) {
      return;
    }
    
    const apiUrl = process.env.EXPO_PUBLIC_API_URL;
    set({ isLoading: true });
    
    try {
      console.log(`[${now.toISOString()}] Fetching members data from API...`);
      const res = await axios.get(`${apiUrl}/view_all`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      
      // Calculate days left/expired for each member
      const today = new Date('2025-04-05 07:45:41'); // Using current time
      const membersWithExpiryInfo = res.data.map(member => {
        const endDate = new Date(member.end_date);
        const diffTime = Math.abs(endDate - today);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        // If end date is in the future, it's active with days left
        // If end date is in the past, it's inactive with days since expiry
        const isActive = endDate >= today;
        
        return {
          ...member,
          isActive,
          daysLeft: isActive ? diffDays : null,
          daysSinceExpiry: !isActive ? diffDays : null
        };
      });
      
      set({ 
        allMembers: membersWithExpiryInfo,
        isLoading: false,
        error: null,
        lastFetched: now.toISOString()
      });
      
      console.log(`[${now.toISOString()}] Data fetched successfully: ${membersWithExpiryInfo.length} members`);
    } catch (error) {
      console.log(`[${now.toISOString()}] API Error:`, error);
      set({ isLoading: false, error: error.message });
    }
  },
  
  // Get active members (end date in future)
  getActiveMembers: () => {
    const { allMembers } = get();
    return allMembers.filter(member => member.isActive);
  },
  
  // Get inactive members (end date in past)
  getInactiveMembers: () => {
    const { allMembers } = get();
    return allMembers.filter(member => !member.isActive);
  },
  
  // Helper to refresh data (force refresh)
  refreshMembers: async (token) => {
    console.log(`[${new Date('2025-04-05 07:45:41').toISOString()}] Refreshing members data`);
    await get().fetchMembers(token, true);
    return true;
  },
  
  // Reset store (e.g., on logout)
  reset: () => {
    set({
      allMembers: [],
      isLoading: false,
      error: null,
      lastFetched: null,
      initialized: false
    });
  }
}));