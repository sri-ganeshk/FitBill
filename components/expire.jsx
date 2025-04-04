import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, Linking, ScrollView, ActivityIndicator } from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function ExpiringMembers() {
    const user = useAuthStore((state) => state.user);
    const [members, setMembers] = useState([]);
    const [search, setSearch] = useState("");
    const [day, setDay] = useState("7");
    const [isLoading, setIsLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const [sortType, setSortType] = useState("soonest"); // Default sort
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
        }
    }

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
        setDay(option);
        getExpiringMembers(option); // Call API directly with the selected option
    };

    // Predefined day options
    const dayOptions = ["7", "14", "30", "60", "90"];

    return (
        <View style={tw.container}>
            <Animated.View entering={FadeInDown.duration(500)} style={tw.searchContainer}>
                <View style={tw.dayInputWrapper}>
                    <Ionicons name="calendar" size={20} color="#F4A261" style={tw.inputIcon} />
                    <TextInput
                        style={tw.dayInput}
                        placeholder="Enter days"
                        placeholderTextColor="#888"
                        keyboardType="numeric"
                        value={day}
                        onChangeText={setDay}
                    />
                </View>
                <TouchableOpacity style={tw.searchButton} onPress={() => getExpiringMembers()}>
                    <Ionicons name="search" size={22} color="#fff" />
                </TouchableOpacity>
            </Animated.View>

            <Animated.View entering={FadeInDown.duration(600)} style={tw.dayOptionsContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {dayOptions.map((option) => (
                        <TouchableOpacity
                            key={option}
                            style={[tw.dayOption, day === option && tw.activeDayOption]}
                            onPress={() => handleDayOptionPress(option)}
                        >
                            <Text style={[tw.dayOptionText, day === option && tw.activeDayOptionText]}>
                                {option} days
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </Animated.View>

            {hasSearched && filteredMembers.length > 0 && (
                <Animated.View entering={FadeInDown.duration(700)}>
                    <View style={tw.resultsContainer}>
                        <View style={tw.searchWrapper}>
                            <Ionicons name="search" size={20} color="#F4A261" style={tw.inputIcon} />
                            <TextInput
                                style={tw.searchInput}
                                placeholder="Search results by name or gym ID"
                                placeholderTextColor="#888"
                                value={search}
                                onChangeText={setSearch}
                            />
                        </View>
                        
                        <View style={tw.sortContainer}>
                            <Text style={tw.sortLabel}>Sort by:</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={tw.sortOptions}>
                                <TouchableOpacity 
                                    style={[tw.sortButton, sortType === "soonest" && tw.activeSortButton]} 
                                    onPress={() => handleSort("soonest")}
                                >
                                    <Text style={[tw.sortButtonText, sortType === "soonest" && tw.activeSortText]}>
                                        Expiring Soonest
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity 
                                    style={[tw.sortButton, sortType === "latest" && tw.activeSortButton]} 
                                    onPress={() => handleSort("latest")}
                                >
                                    <Text style={[tw.sortButtonText, sortType === "latest" && tw.activeSortText]}>
                                        Expiring Latest
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity 
                                    style={[tw.sortButton, sortType === "nameAZ" && tw.activeSortButton]} 
                                    onPress={() => handleSort("nameAZ")}
                                >
                                    <Text style={[tw.sortButtonText, sortType === "nameAZ" && tw.activeSortText]}>
                                        Name (A-Z)
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity 
                                    style={[tw.sortButton, sortType === "nameZA" && tw.activeSortButton]} 
                                    onPress={() => handleSort("nameZA")}
                                >
                                    <Text style={[tw.sortButtonText, sortType === "nameZA" && tw.activeSortText]}>
                                        Name (Z-A)
                                    </Text>
                                </TouchableOpacity>
                            </ScrollView>
                        </View>
                    </View>
                </Animated.View>
            )}

            {isLoading ? (
                <View style={tw.loadingContainer}>
                    <ActivityIndicator size="large" color="#F4A261" />
                    <Text style={tw.loadingText}>Loading expiring members...</Text>
                </View>
            ) : hasSearched && sortedMembers.length > 0 ? (
                <FlatList
                    data={sortedMembers}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <TouchableOpacity onPress={() => handlePress(item.gym_id)}>
                            <Animated.View 
                                style={[
                                    tw.memberCard,
                                    item.daysUntilExpiry <= 3 && tw.urgentCard
                                ]} 
                                entering={FadeInUp.duration(600)}
                            >
                                <View style={tw.cardHeader}>
                                    <Text style={tw.memberName}>{item.name}</Text>
                                    <View style={tw.gymIdContainer}>
                                        <Text style={tw.gymIdLabel}>GYM ID</Text>
                                        <Text style={tw.gymIdValue}>{item.gym_id}</Text>
                                    </View>
                                </View>
                                
                                <View style={tw.cardDivider} />
                                
                                <View style={tw.memberDetails}>
                                    <View style={tw.detailRow}>
                                        <TouchableOpacity 
                                            style={tw.phoneButton} 
                                            onPress={() => Linking.openURL(`tel:${item.phone_number}`)}
                                        >
                                            <Ionicons name="call" size={16} color="#fff" />
                                            <Text style={tw.phoneButtonText}>{item.phone_number}</Text>
                                        </TouchableOpacity>
                                        
                                        <View style={tw.expiryContainer}>
                                            <Text style={tw.expiryDate}>
                                                <Ionicons name="calendar" size={14} color="#888" /> {" "}
                                                {formatDate(item.end_date)}
                                            </Text>
                                            <Text style={[
                                                tw.daysUntilExpiry,
                                                item.daysUntilExpiry <= 3 && tw.urgentText
                                            ]}>
                                                {item.daysUntilExpiry} days left
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                                
                                <TouchableOpacity 
                                    style={tw.renewButton}
                                    onPress={() => router.push(`/add-membership`)}
                                >
                                    <Ionicons name="refresh-circle" size={18} color="#fff" />
                                    <Text style={tw.renewButtonText}>Renew Now</Text>
                                </TouchableOpacity>
                            </Animated.View>
                        </TouchableOpacity>
                    )}
                    showsVerticalScrollIndicator={false}
                />
            ) : hasSearched ? (
                <View style={tw.noDataContainer}>
                    <Ionicons name="calendar-outline" size={50} color="#4A5568" />
                    <Text style={tw.noDataText}>No memberships expiring within {day} days</Text>
                </View>
            ) : (
                <View style={tw.instructionContainer}>
                    <Ionicons name="information-circle-outline" size={50} color="#F4A261" />
                    <Text style={tw.instructionText}>
                        Enter the number of days to find memberships expiring within that timeframe
                    </Text>
                </View>
            )}
        </View>
    );
}

// Tailwind-inspired styles
const tw = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#0E121A", // Dark theme background
        padding: 16,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    dayInputWrapper: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: "#1E2430", // Darker input background
        borderRadius: 10,
        marginRight: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.3,
        shadowRadius: 2,
        elevation: 3,
    },
    inputIcon: {
        paddingLeft: 12,
    },
    dayInput: {
        flex: 1,
        padding: 12,
        color: "#FFFFFF", // White text for dark mode
    },
    searchButton: {
        backgroundColor: "#F4A261",
        width: 45,
        height: 45,
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#F4A261",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 5,
    },
    dayOptionsContainer: {
        marginBottom: 16,
    },
    dayOption: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: "#1E2430", // Darker background
        borderRadius: 20,
        marginRight: 8,
    },
    activeDayOption: {
        backgroundColor: "#F4A261",
    },
    dayOptionText: {
        fontSize: 13,
        color: "#A0AEC0", // Lighter gray for dark mode
        fontWeight: "500",
    },
    activeDayOptionText: {
        color: "#fff",
    },
    resultsContainer: {
        marginBottom: 16,
    },
    searchWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: "#1E2430", // Darker background
        borderRadius: 10,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.3,
        shadowRadius: 2,
        elevation: 3,
    },
    searchInput: {
        flex: 1,
        padding: 12,
        color: "#FFFFFF", // White text for dark mode
    },
    sortContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    sortLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#A0AEC0', // Lighter gray for dark mode
        marginRight: 10,
    },
    sortOptions: {
        flexDirection: 'row',
    },
    sortButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        backgroundColor: '#1E2430', // Darker background
        marginRight: 8,
    },
    activeSortButton: {
        backgroundColor: '#F4A261',
    },
    sortButtonText: {
        fontSize: 12,
        color: '#A0AEC0', // Lighter gray for dark mode
        fontWeight: '500',
    },
    activeSortText: {
        color: '#fff',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: "#A0AEC0", // Lighter gray for dark mode
    },
    memberCard: {
        backgroundColor: "#1E2430", // Darker card background
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 3,
        borderLeftWidth: 4,
        borderLeftColor: "#F4A261",
    },
    urgentCard: {
        borderLeftColor: "#FF3D00",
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
        color: "#FFFFFF", // White text for dark mode
        flex: 1,
    },
    gymIdContainer: {
        backgroundColor: "#F4A261",
        borderRadius: 8,
        padding: 8,
        alignItems: 'center',
    },
    gymIdLabel: {
        color: "#fff",
        fontSize: 10,
        fontWeight: "bold",
        opacity: 0.8,
    },
    gymIdValue: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "bold",
    },
    cardDivider: {
        height: 1,
        backgroundColor: "#2D3748", // Darker divider color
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
        backgroundColor: "#F4A261",
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 20,
    },
    phoneButtonText: {
        color: "#fff",
        fontWeight: "500",
        marginLeft: 6,
    },
    expiryContainer: {
        alignItems: 'flex-end',
    },
    expiryDate: {
        fontSize: 14,
        color: "#A0AEC0", // Lighter gray for dark mode
    },
    daysUntilExpiry: {
        fontSize: 12,
        color: "#F4A261",
        fontWeight: "500",
        marginTop: 2,
    },
    urgentText: {
        color: "#FF3D00",
    },
    renewButton: {
        flexDirection: 'row',
        backgroundColor: '#F4A261',
        padding: 10,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    renewButtonText: {
        color: '#fff',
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
        color: "#A0AEC0", // Lighter gray for dark mode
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
        color: "#A0AEC0", // Lighter gray for dark mode
        textAlign: "center",
    },
});