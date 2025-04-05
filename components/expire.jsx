import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import { 
    View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, 
    Linking, ScrollView, ActivityIndicator, Modal, TouchableWithoutFeedback,
    Keyboard, RefreshControl
} from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

// Updated colors with enhanced variations for better design and lighter gold tones
const COLORS = {
    background: "#121212",          // Primary Background
    cardBg: "#1E1E1E",              // Secondary Surface
    cardBgLight: "#252525",         // Lighter card for variation
    inputBg: "#2C2C2C",             // Input background
    inputBgFocused: "#333333",      // Input background when focused
    border: "#333333",              // Dividers/Borders
    borderLight: "#3F3F3F",         // Lighter border for hover/focus states
    textPrimary: "#FFFFFF",         // Primary Text
    textSecondary: "#AAAAAA",       // Secondary Text
    textTertiary: "#777777",        // Tertiary Text for less important items
    dueBadge: "#FCCE7F",            // Lightened Gold color (was #FAC054)
    dueBadgeDark: "#E9A43C",        // Darker gold for buttons/highlights
    dueBadgeLight: "rgba(252, 206, 127, 0.15)", // Very light gold for backgrounds (adjusted)
    expiringBadge: "#F67361",       // Red 
    activeBadge: "#8BDB81",         // Green 
    accent: "#FCCE7F",              // Lightened Gold as accent (was #FAC054)
    buttonText: "#121212",          // Dark text for buttons
    overlay: "rgba(0,0,0,0.7)",     // Modal overlay color
    idBadgeBg: "#2C2C2C",           // Dark background for gym ID (replacing gold)
    idBadgeText: "#FFFFFF",         // White text for gym ID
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
    const [sortType, setSortType] = useState("soonest"); // Default sort
    const [showCustomDayModal, setShowCustomDayModal] = useState(false);
    const apiUrl = process.env.EXPO_PUBLIC_API_URL

    // Helper function to format dates to dd/mm/yyyy
    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return dateStr; // return original if invalid
        return date.toLocaleDateString("en-GB");
    };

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
            
            // Add days until expiry to each member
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

    const filteredMembers = members.filter(member =>
        member.name.toLowerCase().includes(search.toLowerCase()) ||
        member.gym_id.toString().includes(search)
    );

    // Sort members based on current sortType
    const sortedMembers = [...filteredMembers].sort((a, b) => {
        switch(sortType) {
            case "soonest":
                return a.daysUntilExpiry - b.daysUntilExpiry; // Ascending by days until expiry
            case "latest":
                return b.daysUntilExpiry - a.daysUntilExpiry; // Descending by days until expiry
            case "nameAZ":
                return a.name.localeCompare(b.name);
            case "nameZA":
                return b.name.localeCompare(a.name);
            default:
                return a.daysUntilExpiry - b.daysUntilExpiry;
        }
    });

    const handleSort = (type) => {
        setSortType(type);
    }

    const handlePress = (gym_id) => {
        router.push(`/profile/${gym_id}`);
    };

    // Handle day option selection
    const handleDayOptionPress = (option) => {
        if (option === "Custom") {
            // Show custom day input modal
            setShowCustomDayModal(true);
            setCustomDayValue(day); // Initialize with current value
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

    // Predefined day options
    const dayOptions = ["7", "14", "30", "60", "90", "Custom"];

    return (
        <View style={styles.container}>
            {/* Header with Title */}
            <Animated.View entering={FadeInDown.duration(500)} style={styles.headerContainer}>
                <Text style={styles.sectionTitle}>Expiring Memberships</Text>
            </Animated.View>

            {/* Search Container */}
            <Animated.View entering={FadeInDown.duration(500)} style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    {/* Day option quick selector */}
                    <ScrollView 
                        horizontal 
                        showsHorizontalScrollIndicator={false} 
                        style={styles.dayOptionsScroll}
                        contentContainerStyle={styles.dayOptionsContainer}
                    >
                        {dayOptions.map((option) => (
                            <TouchableOpacity
                                key={option}
                                style={[
                                    styles.dayOption, 
                                    day === option && styles.activeDayOption,
                                    (option === "Custom" && parseInt(day) > 0 && !dayOptions.includes(day)) && styles.activeDayOption
                                ]}
                                onPress={() => handleDayOptionPress(option)}
                            >
                                <Text style={[
                                    styles.dayOptionText, 
                                    day === option && styles.activeDayOptionText,
                                    (option === "Custom" && parseInt(day) > 0 && !dayOptions.includes(day)) && styles.activeDayOptionText
                                ]}>
                                    {option === "Custom" ? "Custom" : `${option} days`}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                    
                    {/* Member search input */}
                    {hasSearched && members.length > 0 && (
                        <View style={styles.memberSearchContainer}>
                            <Ionicons name="search" size={20} color={COLORS.accent} style={styles.searchIcon} />
                            <TextInput
                                style={styles.memberSearchInput}
                                placeholder="Search by name or gym ID"
                                placeholderTextColor={COLORS.textTertiary}
                                value={search}
                                onChangeText={setSearch}
                            />
                        </View>
                    )}
                </View>
            </Animated.View>

            {/* Sort options - only show when we have results */}
            {hasSearched && members.length > 0 && (
                <Animated.View entering={FadeInDown.duration(700)} style={styles.sortContainer}>
                    <Text style={styles.sortLabel}>Sort by:</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sortOptions}>
                        <TouchableOpacity 
                            style={[styles.sortButton, sortType === "soonest" && styles.activeSortButton]} 
                            onPress={() => handleSort("soonest")}
                        >
                            <Text style={[styles.sortButtonText, sortType === "soonest" && styles.activeSortText]}>
                                Expiring Soonest
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            style={[styles.sortButton, sortType === "latest" && styles.activeSortButton]} 
                            onPress={() => handleSort("latest")}
                        >
                            <Text style={[styles.sortButtonText, sortType === "latest" && styles.activeSortText]}>
                                Expiring Latest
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
            )}

            {/* Results and loading states */}
            {isLoading && !refreshing ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.accent} />
                    <Text style={styles.loadingText}>Loading expiring members...</Text>
                </View>
            ) : hasSearched && sortedMembers.length > 0 ? (
                <FlatList
                    data={sortedMembers}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <TouchableOpacity onPress={() => handlePress(item.gym_id)}>
                            <Animated.View 
                                style={[
                                    styles.memberCard,
                                    item.daysUntilExpiry <= 3 && styles.urgentCard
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
                                                <Ionicons name="calendar" size={14} color={COLORS.textSecondary} /> {" "}
                                                Expires: {formatDate(item.end_date)}
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                                
                                <TouchableOpacity 
                                    style={styles.renewButton}
                                    onPress={() => router.push(`/add-membership`)}
                                >
                                    <Ionicons name="refresh-circle" size={18} color={COLORS.buttonText} />
                                    <Text style={styles.renewButtonText}>Renew Now</Text>
                                </TouchableOpacity>
                            </Animated.View>
                        </TouchableOpacity>
                    )}
                    refreshControl={
                        <RefreshControl 
                            refreshing={refreshing} 
                            onRefresh={onRefresh}
                            colors={[COLORS.accent]}
                            tintColor={COLORS.accent}
                            progressBackgroundColor={COLORS.cardBg}
                        />
                    }
                    showsVerticalScrollIndicator={false}
                />
            ) : hasSearched ? (
                <View style={styles.noDataContainer}>
                    <Ionicons name="calendar-outline" size={50} color={COLORS.textSecondary} />
                    <Text style={styles.noDataText}>No memberships expiring within {day} days</Text>
                </View>
            ) : (
                <View style={styles.instructionContainer}>
                    <Ionicons name="information-circle-outline" size={50} color={COLORS.accent} />
                    <Text style={styles.instructionText}>
                        Select the number of days to find expiring memberships
                    </Text>
                </View>
            )}

            {/* Custom Day Input Modal */}
            <Modal
                visible={showCustomDayModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowCustomDayModal(false)}
            >
                <TouchableWithoutFeedback onPress={() => {
                    Keyboard.dismiss();
                    setShowCustomDayModal(false);
                }}>
                    <View style={styles.modalOverlay}>
                        <TouchableWithoutFeedback onPress={() => {}}>
                            <View style={styles.modalContent}>
                                <Text style={styles.modalTitle}>Custom Day Range</Text>
                                <Text style={styles.modalSubtitle}>
                                    Enter the number of days to find expiring memberships
                                </Text>
                                
                                <TextInput
                                    style={styles.modalInput}
                                    keyboardType="numeric"
                                    placeholder="Enter number of days"
                                    placeholderTextColor={COLORS.textTertiary}
                                    value={customDayValue}
                                    onChangeText={setCustomDayValue}
                                    autoFocus={true}
                                />
                                
                                <View style={styles.modalButtonsContainer}>
                                    <TouchableOpacity 
                                        style={styles.modalCancelButton}
                                        onPress={() => setShowCustomDayModal(false)}
                                    >
                                        <Text style={styles.modalCancelButtonText}>Cancel</Text>
                                    </TouchableOpacity>
                                    
                                    <TouchableOpacity 
                                        style={styles.modalApplyButton}
                                        onPress={handleCustomDaySubmit}
                                    >
                                        <Text style={styles.modalApplyButtonText}>Apply</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        padding: 16,
    },
    // Header section
    headerContainer: {
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: COLORS.textPrimary,
    },
    // Search section
    searchContainer: {
        marginBottom: 16,
    },
    searchBar: {
        backgroundColor: COLORS.cardBg,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: COLORS.border,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 4,
    },
    dayOptionsScroll: {
        marginBottom: 16,
    },
    dayOptionsContainer: {
        paddingVertical: 4,
    },
    dayOption: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: COLORS.inputBg,
        borderRadius: 24,
        marginRight: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    activeDayOption: {
        backgroundColor: COLORS.dueBadge,
        borderColor: COLORS.dueBadgeDark,
    },
    dayOptionText: {
        fontSize: 13,
        color: COLORS.textSecondary,
        fontWeight: "500",
    },
    activeDayOptionText: {
        color: COLORS.buttonText,
        fontWeight: '600',
    },
    memberSearchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.inputBg,
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 2,
        borderWidth: 1,
        borderColor: COLORS.borderLight,
    },
    searchIcon: {
        marginRight: 8,
    },
    memberSearchInput: {
        flex: 1,
        paddingVertical: 10,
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
        backgroundColor: COLORS.dueBadge,
        borderColor: COLORS.dueBadgeDark,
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
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: COLORS.textSecondary,
    },
    memberCard: {
        backgroundColor: COLORS.cardBg,
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
        elevation: 3,
        borderLeftWidth: 4,
        borderLeftColor: COLORS.dueBadge,
    },
    urgentCard: {
        borderLeftColor: COLORS.expiringBadge,
        backgroundColor: COLORS.cardBgLight,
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
        backgroundColor: COLORS.idBadgeBg, // Changed from dueBadge to idBadgeBg
        borderRadius: 10,
        padding: 8,
        alignItems: 'center',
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
        backgroundColor: COLORS.dueBadge,
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 24,
        shadowColor: COLORS.dueBadgeDark,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
        elevation: 2,
    },
    phoneButtonText: {
        color: COLORS.buttonText,
        fontWeight: "600",
        marginLeft: 6,
    },
    expiryContainer: {
        alignItems: 'flex-end',
    },
    expiryDate: {
        fontSize: 14,
        color: COLORS.textSecondary,
        fontWeight: "500",
    },
    renewButton: {
        flexDirection: 'row',
        backgroundColor: COLORS.dueBadgeDark,
        padding: 12,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: COLORS.dueBadgeDark,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 3,
    },
    renewButtonText: {
        color: COLORS.buttonText,
        fontWeight: 'bold',
        marginLeft: 6,
        fontSize: 15,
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
        textAlign: "center",
    },
    instructionContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 50,
    },
    instructionText: {
        marginTop: 10,
        fontSize: 16,
        color: COLORS.textSecondary,
        textAlign: "center",
        paddingHorizontal: 20,
    },
    
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: COLORS.overlay,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: COLORS.cardBg,
        borderRadius: 16,
        padding: 24,
        width: '90%',
        maxWidth: 340,
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 10,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.textPrimary,
        marginBottom: 8,
    },
    modalSubtitle: {
        fontSize: 14,
        color: COLORS.textSecondary,
        textAlign: 'center',
        marginBottom: 20,
    },
    modalInput: {
        backgroundColor: COLORS.inputBg,
        width: '100%',
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 16,
        color: COLORS.textPrimary,
        fontSize: 16,
        borderWidth: 1,
        borderColor: COLORS.borderLight,
        marginBottom: 20,
    },
    modalButtonsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
    },
    modalCancelButton: {
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 10,
        backgroundColor: COLORS.inputBg,
        flex: 1,
        marginRight: 10,
        alignItems: 'center',
    },
    modalCancelButtonText: {
        color: COLORS.textPrimary,
        fontWeight: '600',
    },
    modalApplyButton: {
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 10,
        backgroundColor: COLORS.dueBadge,
        flex: 1,
        marginLeft: 10,
        alignItems: 'center',
        shadowColor: COLORS.dueBadgeDark,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
        elevation: 2,
    },
    modalApplyButtonText: {
        color: COLORS.buttonText,
        fontWeight: '600',
    },
});