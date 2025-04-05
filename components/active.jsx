import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Linking, ScrollView, RefreshControl } from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

// Updated colors to match dashboard color scheme with improved contrast and lighter green tones
const COLORS = {
    background: "#121212",       // Primary Background
    cardBg: "#1E1E1E",           // Secondary Surface
    inputBg: "#2C2C2C",          // Input background
    border: "#333333",           // Dividers/Borders
    textPrimary: "#FFFFFF",      // Primary Text
    textSecondary: "#AAAAAA",    // Secondary Text
    dueBadge: "#FAC054",         // Yellow/Gold for due members
    expiringBadge: "#F67361",    // Red for expiring members
    activeBadge: "#A2E897",      // Lightened Green for active members (was #8BDB81)
    accent: "#A2E897",           // Lightened Green accent (was #8BDB81)
    buttonText: "#121212",       // Dark text for better contrast on bright backgrounds
    idBadgeBg: "#2C2C2C",        // New dark background for gym ID (replacing green)
    idBadgeText: "#FFFFFF",      // White text for gym ID
};

export default function ActiveMembers() {
    const user = useAuthStore((state) => state.user);
    const [members, setMembers] = useState([]);
    const [search, setSearch] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [sortType, setSortType] = useState("expiringSoon"); // Default sort: expiring soon
    const apiUrl = process.env.EXPO_PUBLIC_API_URL

    const calculateDaysLeft = (endDate) => {
        const today = new Date();
        const expiry = new Date(endDate);
        const diffTime = Math.abs(expiry - today);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    async function getActiveMembers() {
        setIsLoading(true);
        try {
            const res = await axios.get(`${apiUrl}/view_all`, {
                headers: {
                    'Authorization': `Bearer ${user.token}`,
                }
            });
            const activeMembers = res.data.filter(member => member.status);
            
            // Add days left property to each member
            const membersWithDaysLeft = activeMembers.map(member => ({
                ...member,
                daysLeft: calculateDaysLeft(member.end_date)
            }));
            
            setMembers(membersWithDaysLeft);
        } catch (e) {
            console.log(e);
        } finally {
            setIsLoading(false);
            setRefreshing(false); // End refreshing state
        }
    }

    // Handle pull-to-refresh
    const onRefresh = async () => {
        setRefreshing(true);
        await getActiveMembers();
    };

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return dateStr; // return original if invalid
        return date.toLocaleDateString("en-GB");
    };
    
    useEffect(() => {
        getActiveMembers();
    }, []);

    const filteredMembers = members.filter(member => 
        member.name.toLowerCase().includes(search.toLowerCase()) || 
        member.gym_id.toString().includes(search)
    );

    // Sort members based on current sortType
    const sortedMembers = [...filteredMembers].sort((a, b) => {
        switch(sortType) {
            case "expiringSoon":
                return a.daysLeft - b.daysLeft; // Ascending by days left
            case "mostTimeLeft":
                return b.daysLeft - a.daysLeft; // Descending by days left
            case "nameAZ":
                return a.name.localeCompare(b.name);
            case "nameZA":
                return b.name.localeCompare(a.name);
            default:
                return a.daysLeft - b.daysLeft;
        }
    });

    const handlePress = (gym_id) => {
        router.push(`/profile/${gym_id}`)
    }

    const handleSort = (type) => {
        setSortType(type);
    }

    return (
        <View style={styles.container}>
            <Animated.View entering={FadeInDown.duration(500)} style={styles.headerContainer}>
                <Text style={styles.sectionTitle}>Active Members</Text>
            </Animated.View>

            <Animated.View entering={FadeInDown.duration(500)} style={styles.searchContainer}>
                <View style={styles.searchWrapper}>
                    <Ionicons name="search" size={20} color={COLORS.accent} style={styles.searchIcon} />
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
                        style={[styles.sortButton, sortType === "expiringSoon" && styles.activeSortButton]} 
                        onPress={() => handleSort("expiringSoon")}
                    >
                        <Text style={[styles.sortButtonText, sortType === "expiringSoon" && styles.activeSortText]}>
                            Expiring Soon
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={[styles.sortButton, sortType === "mostTimeLeft" && styles.activeSortButton]} 
                        onPress={() => handleSort("mostTimeLeft")}
                    >
                        <Text style={[styles.sortButtonText, sortType === "mostTimeLeft" && styles.activeSortText]}>
                            Most Time Left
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
                <ActivityIndicator size="large" color={COLORS.accent} style={styles.loader} />
            ) : sortedMembers.length > 0 ? (
                <FlatList
                    data={sortedMembers}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <TouchableOpacity onPress={() => handlePress(item.gym_id)}>
                            <Animated.View 
                                style={[
                                    styles.memberCard,
                                    item.daysLeft < 30 && styles.expiringCard
                                ]} 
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
                                                <Ionicons name="calendar" size={14} color={COLORS.accent} /> {" "}
                                                {formatDate(item.end_date)}
                                            </Text>
                                            <Text style={[
                                                styles.daysLeft,
                                                item.daysLeft < 30 && styles.expiringText
                                            ]}>
                                                {item.daysLeft} days left
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                            </Animated.View>
                        </TouchableOpacity>
                    )}
                    refreshControl={
                        <RefreshControl 
                            refreshing={refreshing} 
                            onRefresh={onRefresh}
                            colors={[COLORS.activeBadge]}
                            tintColor={COLORS.activeBadge}
                            progressBackgroundColor={COLORS.cardBg}
                        />
                    }
                    showsVerticalScrollIndicator={false}
                />
            ) : (
                <View style={styles.noDataContainer}>
                    <Ionicons name="fitness" size={50} color={COLORS.textSecondary} />
                    <Text style={styles.noDataText}>No active members found</Text>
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
        marginBottom: 16,
    },
    searchWrapper: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.inputBg,
        borderRadius: 12,
        height: 48,
        paddingHorizontal: 6,
    },
    searchIcon: {
        paddingLeft: 16,
    },
    searchInput: {
        flex: 1,
        padding: 12,
        color: COLORS.textPrimary,
        fontSize: 15,
    },
    sortContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    sortLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.textSecondary,
        marginRight: 12,
    },
    sortOptions: {
        flexDirection: 'row',
    },
    sortButton: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 24,
        backgroundColor: COLORS.inputBg,
        marginRight: 10,
    },
    activeSortButton: {
        backgroundColor: COLORS.activeBadge,
    },
    sortButtonText: {
        fontSize: 13,
        color: COLORS.textSecondary,
        fontWeight: '500',
    },
    activeSortText: {
        color: COLORS.buttonText,
        fontWeight: '600',
    },
    loader: {
        marginTop: 30,
    },
    memberCard: {
        backgroundColor: COLORS.cardBg,
        padding: 18,
        borderRadius: 16,
        marginBottom: 14,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 8,
        borderLeftWidth: 4,
        borderLeftColor: COLORS.activeBadge,
    },
    expiringCard: {
        borderLeftColor: COLORS.expiringBadge,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    memberName: {
        fontSize: 18,
        fontWeight: "bold",
        color: COLORS.textPrimary,
        flex: 1,
    },
    gymIdContainer: {
        backgroundColor: COLORS.idBadgeBg, // Changed from activeBadge to idBadgeBg
        borderRadius: 10,
        padding: 10,
        alignItems: 'center',
        minWidth: 70,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    gymIdLabel: {
        color: COLORS.textSecondary, // Changed from buttonText to textSecondary
        fontSize: 10,
        fontWeight: "bold",
        opacity: 0.9,
    },
    gymIdValue: {
        color: COLORS.idBadgeText, // Changed from buttonText to idBadgeText
        fontSize: 16,
        fontWeight: "bold",
    },
    cardDivider: {
        height: 1,
        backgroundColor: COLORS.border,
        marginVertical: 10,
    },
    memberDetails: {
        marginTop: 6,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    phoneButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.activeBadge,
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 24,
        shadowColor: COLORS.activeBadge,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
    },
    phoneButtonText: {
        color: COLORS.buttonText,
        fontWeight: "600",
        marginLeft: 8,
    },
    expiryContainer: {
        alignItems: 'flex-end',
    },
    expiryDate: {
        fontSize: 14,
        color: COLORS.textSecondary,
        fontWeight: "500",
    },
    daysLeft: {
        fontSize: 13,
        color: COLORS.activeBadge,
        fontWeight: "700",
        marginTop: 4,
    },
    expiringText: {
        color: COLORS.expiringBadge,
        fontWeight: "700",
    },
    noDataContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 50,
    },
    noDataText: {
        marginTop: 16,
        fontSize: 16,
        color: COLORS.textSecondary,
        fontWeight: '500',
    },
});