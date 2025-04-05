import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Linking, ScrollView, RefreshControl } from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

// Updated colors with enhanced variations
const COLORS = {
    background: "#121212",       // Primary Background
    cardBg: "#1E1E1E",           // Secondary Surface
    cardBgLight: "#252525",      // Lighter card for variation
    inputBg: "#2C2C2C",          // Input background
    border: "#333333",           // Dividers/Borders
    borderLight: "#3F3F3F",      // Lighter border for hover/focus states
    textPrimary: "#FFFFFF",      // Primary Text
    textSecondary: "#AAAAAA",    // Secondary Text
    textTertiary: "#777777",     // Tertiary text for less important items
    dueBadge: "#FAC054",         // Yellow/Gold (for expiring)
    expiringBadge: "#F67361",    // Red (for inactive)
    expiringBadgeDark: "#E55A48", // Darker red for buttons/highlights
    expiringBadgeLight: "rgba(246, 115, 97, 0.15)", // Very light red for backgrounds
    activeBadge: "#8BDB81",      // Green for active members
    accent: "#F67361",           // Using the red color as accent for this screen
    buttonText: "#121212",       // Dark text for better contrast on bright backgrounds
};

export default function InactiveMembers() {
    const user = useAuthStore((state) => state.user);
    const [members, setMembers] = useState([]);
    const [search, setSearch] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [sortType, setSortType] = useState("recentlyExpired"); // Default sort
    const apiUrl = process.env.EXPO_PUBLIC_API_URL

    const calculateDaysSinceExpiry = (endDate) => {
        const today = new Date();
        const expiry = new Date(endDate);
        const diffTime = Math.abs(today - expiry);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    async function getInactiveMembers() {
        setIsLoading(true);
        try {
            const res = await axios.get(`${apiUrl}/view_all`, {
                headers: {
                    'Authorization': `Bearer ${user.token}`,
                }
            });
            const inactiveMembers = res.data.filter(member => !member.status);
            
            // Add days since expiry property to each member
            const membersWithExpiry = inactiveMembers.map(member => ({
                ...member,
                daysSinceExpiry: calculateDaysSinceExpiry(member.end_date)
            }));
            
            setMembers(membersWithExpiry);
        } catch (e) {
            console.log(e);
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    }

    // Handle pull-to-refresh
    const onRefresh = async () => {
        setRefreshing(true);
        await getInactiveMembers();
    };

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return dateStr; // return original if invalid
        return date.toLocaleDateString("en-GB");
    };
    
    useEffect(() => {
        getInactiveMembers();
    }, []);

    const filteredMembers = members.filter(member => 
        member.name.toLowerCase().includes(search.toLowerCase()) || 
        member.gym_id.toString().includes(search)
    );

    // Sort members based on current sortType
    const sortedMembers = [...filteredMembers].sort((a, b) => {
        switch(sortType) {
            case "recentlyExpired":
                return a.daysSinceExpiry - b.daysSinceExpiry; // Ascending by days since expiry
            case "longExpired":
                return b.daysSinceExpiry - a.daysSinceExpiry; // Descending by days since expiry
            case "nameAZ":
                return a.name.localeCompare(b.name);
            case "nameZA":
                return b.name.localeCompare(a.name);
            default:
                return a.daysSinceExpiry - b.daysSinceExpiry;
        }
    });

    const handlePress = (gym_id) => {
        router.push(`/profile/${gym_id}`);
    };

    const handleSort = (type) => {
        setSortType(type);
    }

    return (
        <View style={styles.container}>
            <Animated.View entering={FadeInDown.duration(500)} style={styles.headerContainer}>
                <Text style={styles.sectionTitle}>Inactive Members</Text>
            </Animated.View>

            <Animated.View entering={FadeInDown.duration(500)} style={styles.searchContainer}>
                <View style={styles.searchWrapper}>
                    <Ionicons name="search" size={20} color={COLORS.expiringBadge} style={styles.searchIcon} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search by name or gym ID"
                        value={search}
                        onChangeText={setSearch}
                        placeholderTextColor={COLORS.textSecondary}
                    />
                </View>
            </Animated.View>
            
            {/* Sort options */}
            <Animated.View entering={FadeInDown.duration(600)} style={styles.sortContainer}>
                <Text style={styles.sortLabel}>Sort by:</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sortOptions}>
                    <TouchableOpacity 
                        style={[styles.sortButton, sortType === "recentlyExpired" && styles.activeSortButton]} 
                        onPress={() => handleSort("recentlyExpired")}
                    >
                        <Text style={[styles.sortButtonText, sortType === "recentlyExpired" && styles.activeSortText]}>
                            Recently Expired
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={[styles.sortButton, sortType === "longExpired" && styles.activeSortButton]} 
                        onPress={() => handleSort("longExpired")}
                    >
                        <Text style={[styles.sortButtonText, sortType === "longExpired" && styles.activeSortText]}>
                            Longest Expired
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={[styles.sortButton, sortType === "nameAZ" && styles.activeSortButton]} 
                        onPress={() => handleSort("nameAZ")}
                    >
                        <Text style={[styles.sortButtonText, sortType === "nameAZ" && styles.activeSortText]}>
                            Name (A-Z)
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={[styles.sortButton, sortType === "nameZA" && styles.activeSortButton]} 
                        onPress={() => handleSort("nameZA")}
                    >
                        <Text style={[styles.sortButtonText, sortType === "nameZA" && styles.activeSortText]}>
                            Name (Z-A)
                        </Text>
                    </TouchableOpacity>
                </ScrollView>
            </Animated.View>
            
            {isLoading && !refreshing ? (
                <ActivityIndicator size="large" color={COLORS.expiringBadge} style={styles.loader} />
            ) : sortedMembers.length > 0 ? (
                <FlatList
                    data={sortedMembers}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <TouchableOpacity onPress={() => handlePress(item.gym_id)}>
                            <Animated.View 
                                style={styles.memberCard} 
                                entering={FadeInUp.duration(600)}
                            >
                                <View style={styles.cardHeader}>
                                    <Text style={styles.memberName}>{item.name}</Text>
                                    <View style={styles.gymIdContainer}>
                                        <Text style={styles.gymIdLabel}>GYM ID</Text>
                                        <Text style={styles.gymIdValue}>{item.gym_id}</Text>
                                    </View>
                                </View>
                                
                                <View style={styles.cardDivider} />
                                
                                <View style={styles.memberDetails}>
                                    <View style={styles.detailRow}>
                                        <TouchableOpacity 
                                            style={styles.phoneButton} 
                                            onPress={() => Linking.openURL(`tel:${item.phone_number}`)}
                                        >
                                            <Ionicons name="call" size={16} color={COLORS.buttonText} />
                                            <Text style={styles.phoneButtonText}>{item.phone_number}</Text>
                                        </TouchableOpacity>
                                        
                                        <View style={styles.expiryContainer}>
                                            <Text style={styles.expiryDate}>
                                                <Ionicons name="calendar" size={14} color={COLORS.textSecondary} /> {" "}
                                                {formatDate(item.end_date)}
                                            </Text>
                                            <Text style={styles.inactiveStatus}>Membership Expired</Text>
                                        </View>
                                    </View>
                                </View>
                                
                                <TouchableOpacity 
                                    style={styles.renewButton}
                                    onPress={() => router.push(`/add-membership`)}
                                >
                                    <Ionicons name="refresh-circle" size={18} color={COLORS.buttonText} />
                                    <Text style={styles.renewButtonText}>Renew Membership</Text>
                                </TouchableOpacity>
                            </Animated.View>
                        </TouchableOpacity>
                    )}
                    refreshControl={
                        <RefreshControl 
                            refreshing={refreshing} 
                            onRefresh={onRefresh}
                            colors={[COLORS.expiringBadge]}
                            tintColor={COLORS.expiringBadge}
                            progressBackgroundColor={COLORS.cardBg}
                        />
                    }
                    showsVerticalScrollIndicator={false}
                />
            ) : (
                <View style={styles.noDataContainer}>
                    <Ionicons name="fitness" size={50} color={COLORS.textSecondary} />
                    <Text style={styles.noDataText}>No inactive members found</Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        padding: 16,
    },
    headerContainer: {
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: COLORS.textPrimary,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    searchWrapper: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.inputBg,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        height: 48,
        paddingHorizontal: 6,
    },
    searchIcon: {
        paddingLeft: 12,
        paddingRight: 8,
    },
    searchInput: {
        flex: 1,
        paddingVertical: 12,
        color: COLORS.textPrimary,
        fontSize: 15,
    },
    sortContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    sortLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: COLORS.textSecondary,
        marginRight: 10,
    },
    sortOptions: {
        flexDirection: 'row',
    },
    sortButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        backgroundColor: COLORS.inputBg,
        marginRight: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    activeSortButton: {
        backgroundColor: COLORS.expiringBadge,
        borderColor: COLORS.expiringBadge,
    },
    sortButtonText: {
        fontSize: 12,
        color: COLORS.textSecondary,
        fontWeight: '500',
    },
    activeSortText: {
        color: COLORS.buttonText,
        fontWeight: '600',
    },
    loader: {
        marginTop: 20,
    },
    memberCard: {
        backgroundColor: COLORS.cardBg,
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderLeftWidth: 4,
        borderLeftColor: COLORS.expiringBadge,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    memberName: {
        fontSize: 18,
        fontWeight: "bold",
        color: COLORS.textPrimary,
        flex: 1,
    },
    gymIdContainer: {
        backgroundColor: COLORS.expiringBadge,
        borderRadius: 8,
        padding: 8,
        alignItems: 'center',
        shadowColor: COLORS.expiringBadgeDark,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
        elevation: 2,
    },
    gymIdLabel: {
        color: COLORS.buttonText,
        fontSize: 10,
        fontWeight: "bold",
        opacity: 0.9,
    },
    gymIdValue: {
        color: COLORS.buttonText,
        fontSize: 16,
        fontWeight: "bold",
    },
    cardDivider: {
        height: 1,
        backgroundColor: COLORS.border,
        marginVertical: 8,
    },
    memberDetails: {
        marginTop: 4,
        marginBottom: 14,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    phoneButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.expiringBadge,
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 20,
        shadowColor: COLORS.expiringBadgeDark,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
        elevation: 2,
    },
    phoneButtonText: {
        color: COLORS.buttonText,
        fontWeight: "500",
        marginLeft: 6,
    },
    expiryContainer: {
        alignItems: 'flex-end',
    },
    expiryDate: {
        fontSize: 14,
        color: COLORS.textSecondary,
    },
    inactiveStatus: {
        fontSize: 12,
        color: COLORS.expiringBadge,
        fontWeight: "600",
        marginTop: 4,
    },
    renewButton: {
        flexDirection: 'row',
        backgroundColor: COLORS.expiringBadgeDark,
        padding: 10,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: COLORS.expiringBadgeDark,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 3,
    },
    renewButtonText: {
        color: COLORS.buttonText,
        fontWeight: 'bold',
        marginLeft: 6,
    },
    noDataContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 50,
    },
    noDataText: {
        marginTop: 10,
        fontSize: 16,
        color: COLORS.textSecondary,
    },
});