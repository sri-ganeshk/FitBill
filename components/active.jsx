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
  activeBadge: "#66BB6A",
  activeBadgeDark: "#4CAF50",
  expiringBadge: "#EF5350",
};

export default function ActiveMembers() {
  const user = useAuthStore((state) => state.user);
  const { getActiveMembers, isLoading, refreshMembers } = useMembersStore();
  
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [sortType, setSortType] = useState("expiringSoon");

  // Handle pull-to-refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await refreshMembers(user.token);
    setRefreshing(false);
  };

  // Get active members
  const activeMembers = getActiveMembers();

  const sortOptions = [
    { label: "Expiring Soon", value: "expiringSoon" },
    { label: "Most Time Left", value: "mostTimeLeft" },
    { label: "Name (A-Z)", value: "nameAZ" },
    { label: "Name (Z-A)", value: "nameZA" },
  ];

  // Filter members based on search
  const filteredMembers = activeMembers.filter(member => 
    member.name.toLowerCase().includes(search.toLowerCase()) || 
    member.gym_id.toString().includes(search)
  );

  // Sort members based on current sortType
  const sortedMembers = [...filteredMembers].sort((a, b) => {
    switch(sortType) {
      case "expiringSoon":
        return a.daysLeft - b.daysLeft;
      case "mostTimeLeft":
        return b.daysLeft - a.daysLeft;
      case "nameAZ":
        return a.name.localeCompare(b.name);
      case "nameZA":
        return b.name.localeCompare(a.name);
      default:
        return a.daysLeft - b.daysLeft;
    }
  });

  return (
    <View style={styles.container}>
      <SearchBar 
        value={search}
        onChangeText={setSearch}
        accentColor={COLORS.activeBadge}
      />
      
      <SortOptions
        options={sortOptions}
        sortType={sortType}
        onSortChange={setSortType}
        accentColor={COLORS.activeBadge}
      />
      
      {isLoading && !refreshing ? (
        <LoadingIndicator 
          color={COLORS.activeBadge} 
          message="Loading active members..."
        />
      ) : sortedMembers.length > 0 ? (
        <FlatList
          data={sortedMembers}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <MemberCard
              member={item}
              cardBorderColor={item.daysLeft <= 7 ? COLORS.expiringBadge : COLORS.activeBadge}
              statusText={`${item.daysLeft}d left`}
              statusColor={item.daysLeft <= 7 ? COLORS.expiringBadge : COLORS.activeBadge}
              enableRenewButton={item.daysLeft <= 7}
              buttonColor={COLORS.expiringBadge}
              buttonBorderColor={COLORS.expiringBadge}
            />
          )}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh}
              colors={[COLORS.activeBadge]}
              tintColor={COLORS.activeBadge}
              progressBackgroundColor="#1E1E1E"
            />
          }
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <EmptyState 
          icon="fitness"
          message="No active members found" 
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