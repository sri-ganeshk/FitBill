import { useState, useEffect } from "react";
import { View, StyleSheet, FlatList, RefreshControl } from "react-native";
import { useAuthStore } from "@/store/auth";
import axios from "axios";

// Components
import SearchBar from "@/components/SearchBar";
import SortOptions from "@/components/SortOptions";
import MemberCard from "@/components/MemberCard";
import EmptyState from "@/components/EmptyState";
import LoadingIndicator from "@/components/LoadingIndicator";
import DayOptions from "@/components/DayOptions";
import CustomDayModal from "@/components/CustomDayModal";

// Colors
const COLORS = {
  background: "#121212",
  dueBadge: "#FBC02D", 
  dueBadgeDark: "#E9A43C",
};

export default function ExpiringMembers() {
  const user = useAuthStore((state) => state.user);
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [day, setDay] = useState("7");
  const [customDayValue, setCustomDayValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [sortType, setSortType] = useState("soonest");
  const [showCustomDayModal, setShowCustomDayModal] = useState(false);
  const apiUrl = process.env.EXPO_PUBLIC_API_URL;

  const dayOptions = ["7", "14", "30", "60", "90", "Custom"];
  
  const sortOptions = [
    { label: "Expiring Soonest", value: "soonest" },
    { label: "Expiring Latest", value: "latest" },
    { label: "Name (A-Z)", value: "nameAZ" },
    { label: "Name (Z-A)", value: "nameZA" },
  ];

  // Calculate days until expiry
  const calculateDaysUntilExpiry = (endDate) => {
    const today = new Date();
    const expiry = new Date(endDate);
    const diffTime = Math.abs(expiry - today);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  async function getExpiringMembers(daysValue = day) {
    const parsedDay = parseInt(daysValue, 10);
    if (isNaN(parsedDay)) {
      alert("Please enter a valid number of days");
      return;
    }
    
    setIsLoading(true);
    try {
      const res = await axios.get(`${apiUrl}/expiring_memberships/${parsedDay}`, {
        headers: {
          'Authorization': `Bearer ${user.token}`,
        },
      });
      
      const membersWithDaysLeft = res.data.members.map(member => ({
        ...member,
        daysUntilExpiry: calculateDaysUntilExpiry(member.end_date)
      }));
      
      setMembers(membersWithDaysLeft);
      setHasSearched(true);
    } catch (e) {
      console.log(e);
      alert("Error fetching expiring memberships");
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }
  
  // Handle pull-to-refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await getExpiringMembers();
  };

  useEffect(() => {
    getExpiringMembers();
  }, []);

  // Filter members based on search
  const filteredMembers = members.filter(member =>
    member.name.toLowerCase().includes(search.toLowerCase()) ||
    member.gym_id.toString().includes(search)
  );

  // Sort members based on current sortType
  const sortedMembers = [...filteredMembers].sort((a, b) => {
    switch(sortType) {
      case "soonest":
        return a.daysUntilExpiry - b.daysUntilExpiry;
      case "latest":
        return b.daysUntilExpiry - a.daysUntilExpiry;
      case "nameAZ":
        return a.name.localeCompare(b.name);
      case "nameZA":
        return b.name.localeCompare(a.name);
      default:
        return a.daysUntilExpiry - b.daysUntilExpiry;
    }
  });

  // Handle day option selection
  const handleDayOptionPress = (option) => {
    if (option === "Custom") {
      setShowCustomDayModal(true);
      setCustomDayValue(day);
    } else {
      setDay(option);
      getExpiringMembers(option);
    }
  };

  // Handle custom day submission
  const handleCustomDaySubmit = () => {
    if (customDayValue.trim() === "") {
      alert("Please enter a valid number of days");
      return;
    }
    
    const numValue = parseInt(customDayValue, 10);
    if (isNaN(numValue) || numValue <= 0) {
      alert("Please enter a valid positive number");
      return;
    }
    
    setDay(customDayValue);
    getExpiringMembers(customDayValue);
    setShowCustomDayModal(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <DayOptions
          options={dayOptions}
          day={day}
          onDaySelect={handleDayOptionPress}
          accentColor={COLORS.dueBadge}
        />
        
        {hasSearched && members.length > 0 && (
          <View style={styles.memberSearchContainer}>
            <SearchBar
              value={search}
              onChangeText={setSearch}
              accentColor={COLORS.dueBadge}
            />
          </View>
        )}
      </View>
      
      {hasSearched && members.length > 0 && (
        <SortOptions
          options={sortOptions}
          sortType={sortType}
          onSortChange={setSortType}
          accentColor={COLORS.dueBadge}
        />
      )}
      
      {isLoading && !refreshing ? (
        <LoadingIndicator 
          color={COLORS.dueBadge} 
          message="Loading expiring members..."
        />
      ) : hasSearched && sortedMembers.length > 0 ? (
        <FlatList
          data={sortedMembers}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <MemberCard
              member={item}
              cardBorderColor={COLORS.dueBadge}
              statusText={`${item.daysUntilExpiry}d left`}
              statusColor={COLORS.dueBadge}
              enableRenewButton={true}
              buttonColor={COLORS.dueBadgeDark}
              buttonBorderColor={COLORS.dueBadge}
            />
          )}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh}
              colors={[COLORS.dueBadge]}
              tintColor={COLORS.dueBadge}
              progressBackgroundColor="#1E1E1E"
            />
          }
          showsVerticalScrollIndicator={false}
        />
      ) : hasSearched ? (
        <EmptyState
          icon="calendar-outline"
          message={`No memberships expiring within ${day} days`}
        />
      ) : (
        <EmptyState
          icon="information-circle-outline"
          message="Select the number of days to find expiring memberships"
        />
      )}
      
      <CustomDayModal
        visible={showCustomDayModal}
        value={customDayValue}
        onChange={setCustomDayValue}
        onSubmit={handleCustomDaySubmit}
        onClose={() => setShowCustomDayModal(false)}
        accentColor={COLORS.dueBadge}
        accentDarkColor={COLORS.dueBadgeDark}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
    padding: 16,
  },
  searchBar: {
    backgroundColor: "#1E1E1E",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#333333",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 16,
  },
  memberSearchContainer: {
    marginTop: -12, // To compensate for the margin in SearchBar component
  }
});