import { useState } from "react";
import { View, StyleSheet, FlatList, RefreshControl } from "react-native";
import { useAuthStore } from "@/store/auth";
import { useMembersStore } from "@/store/members";

// Components
import SearchBar from "@/components/SearchBar";
import SortOptions from "@/components/SortOptions";
import MemberCard from "@/components/MemberCard";
import EmptyState from "@/components/EmptyState";
import LoadingIndicator from "@/components/LoadingIndicator";

// Colors
const COLORS = {
  background: "#121212",
  expiringBadge: "#EF5350",
  expiringBadgeDark: "#D84A47",
};

export default function InactiveMembers() {
  const user = useAuthStore((state) => state.user);
  const { getInactiveMembers, isLoading, refreshMembers } = useMembersStore();
  
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [sortType, setSortType] = useState("recentlyExpired");

  const sortOptions = [
    { label: "Recently Expired", value: "recentlyExpired" },
    { label: "Longest Expired", value: "longExpired" },
    { label: "Name (A-Z)", value: "nameAZ" },
    { label: "Name (Z-A)", value: "nameZA" },
  ];

  // Handle pull-to-refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await refreshMembers(user.token);
    setRefreshing(false);
  };

  // Get inactive members
  const inactiveMembers = getInactiveMembers();

  // Filter members based on search
  const filteredMembers = inactiveMembers.filter(member => 
    member.name.toLowerCase().includes(search.toLowerCase()) || 
    member.gym_id.toString().includes(search)
  );

  // Sort members based on current sortType
  const sortedMembers = [...filteredMembers].sort((a, b) => {
    switch(sortType) {
      case "recentlyExpired":
        return a.daysSinceExpiry - b.daysSinceExpiry;
      case "longExpired":
        return b.daysSinceExpiry - a.daysSinceExpiry;
      case "nameAZ":
        return a.name.localeCompare(b.name);
      case "nameZA":
        return b.name.localeCompare(a.name);
      default:
        return a.daysSinceExpiry - b.daysSinceExpiry;
    }
  });

  return (
    <View style={styles.container}>
      <SearchBar 
        value={search}
        onChangeText={setSearch}
        accentColor={COLORS.expiringBadge}
      />
      
      <SortOptions
        options={sortOptions}
        sortType={sortType}
        onSortChange={setSortType}
        accentColor={COLORS.expiringBadge}
      />
      
      {isLoading && !refreshing ? (
        <LoadingIndicator 
          color={COLORS.expiringBadge} 
          message="Loading inactive members..."
        />
      ) : sortedMembers.length > 0 ? (
        <FlatList
          data={sortedMembers}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <MemberCard
              member={item}
              cardBorderColor={COLORS.expiringBadge}
              statusText={`${item.daysSinceExpiry}d ago`}
              statusColor={COLORS.expiringBadge}
              enableRenewButton={true}
              buttonColor={COLORS.expiringBadgeDark}
              buttonBorderColor={COLORS.expiringBadge}
            />
          )}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh}
              colors={[COLORS.expiringBadge]}
              tintColor={COLORS.expiringBadge}
              progressBackgroundColor="#1E1E1E"
            />
          }
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <EmptyState 
          icon="fitness"
          message="No inactive members found" 
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
    padding: 16,
  }
});