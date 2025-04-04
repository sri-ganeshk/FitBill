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
        <View style={styles.container}>
            <Animated.View entering={FadeInDown.duration(500)} style={styles.searchContainer}>
                <View style={styles.dayInputWrapper}>
                    <Ionicons name="calendar" size={20} color="#FF9800" style={styles.inputIcon} />
                    <TextInput
                        style={styles.dayInput}
                        placeholder="Enter days"
                        placeholderTextColor="#888"
                        keyboardType="numeric"
                        value={day}
                        onChangeText={setDay}
                    />
                </View>
                <TouchableOpacity style={styles.searchButton} onPress={() => getExpiringMembers()}>
                    <Ionicons name="search" size={22} color="#fff" />
                </TouchableOpacity>
            </Animated.View>

            <Animated.View entering={FadeInDown.duration(600)} style={styles.dayOptionsContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {dayOptions.map((option) => (
                        <TouchableOpacity
                            key={option}
                            style={[styles.dayOption, day === option && styles.activeDayOption]}
                            onPress={() => handleDayOptionPress(option)}
                        >
                            <Text style={[styles.dayOptionText, day === option && styles.activeDayOptionText]}>
                                {option} days
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </Animated.View>

            {hasSearched && filteredMembers.length > 0 && (
                <Animated.View entering={FadeInDown.duration(700)}>
                    <View style={styles.resultsContainer}>
                        <View style={styles.searchWrapper}>
                            <Ionicons name="search" size={20} color="#FF9800" style={styles.inputIcon} />
                            <TextInput
                                style={styles.searchInput}
                                placeholder="Search results by name or gym ID"
                                placeholderTextColor="#888"
                                value={search}
                                onChangeText={setSearch}
                            />
                        </View>
                        
                        <View style={styles.sortContainer}>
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
                        </View>
                    </View>
                </Animated.View>
            )}

            {isLoading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#FF9800" />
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
                                            <Ionicons name="call" size={16} color="#fff" />
                                            <Text style={styles.phoneButtonText}>{item.phone_number}</Text>
                                        </TouchableOpacity>
                                        
                                        <View style={styles.expiryContainer}>
                                            <Text style={styles.expiryDate}>
                                                <Ionicons name="calendar" size={14} color="#555" /> {" "}
                                                {formatDate(item.end_date)}
                                            </Text>
                                            <Text style={[
                                                styles.daysUntilExpiry,
                                                item.daysUntilExpiry <= 3 && styles.urgentText
                                            ]}>
                                                {item.daysUntilExpiry} days left
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                                
                                <TouchableOpacity 
                                    style={styles.renewButton}
                                    onPress={() => router.push(`/add-membership`)}
                                >
                                    <Ionicons name="refresh-circle" size={18} color="#fff" />
                                    <Text style={styles.renewButtonText}>Renew Now</Text>
                                </TouchableOpacity>
                            </Animated.View>
                        </TouchableOpacity>
                    )}
                    showsVerticalScrollIndicator={false}
                />
            ) : hasSearched ? (
                <View style={styles.noDataContainer}>
                    <Ionicons name="calendar-outline" size={50} color="#ccc" />
                    <Text style={styles.noDataText}>No memberships expiring within {day} days</Text>
                </View>
            ) : (
                <View style={styles.instructionContainer}>
                    <Ionicons name="information-circle-outline" size={50} color="#FF9800" />
                    <Text style={styles.instructionText}>
                        Enter the number of days to find memberships expiring within that timeframe
                    </Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f8f9fa",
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
        backgroundColor: "#fff",
        borderRadius: 10,
        marginRight: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    inputIcon: {
        paddingLeft: 12,
    },
    dayInput: {
        flex: 1,
        padding: 12,
    },
    searchButton: {
        backgroundColor: "#FF9800",
        width: 45,
        height: 45,
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#FF9800",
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
        backgroundColor: "#f0f0f0",
        borderRadius: 20,
        marginRight: 8,
    },
    activeDayOption: {
        backgroundColor: "#FF9800",
    },
    dayOptionText: {
        fontSize: 13,
        color: "#555",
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
        backgroundColor: "#fff",
        borderRadius: 10,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    searchInput: {
        flex: 1,
        padding: 12,
    },
    sortContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    sortLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#555',
        marginRight: 10,
    },
    sortOptions: {
        flexDirection: 'row',
    },
    sortButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        backgroundColor: '#f0f0f0',
        marginRight: 8,
    },
    activeSortButton: {
        backgroundColor: '#FF9800',
    },
    sortButtonText: {
        fontSize: 12,
        color: '#555',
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
        color: "#555",
    },
    memberCard: {
        backgroundColor: "#fff",
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderLeftWidth: 4,
        borderLeftColor: "#FF9800",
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
        color: "#333",
        flex: 1,
    },
    gymIdContainer: {
        backgroundColor: "#FF9800",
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
        backgroundColor: "#eee",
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
        backgroundColor: "#FF9800",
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
        color: "#555",
    },
    daysUntilExpiry: {
        fontSize: 12,
        color: "#FF9800",
        fontWeight: "500",
        marginTop: 2,
    },
    urgentText: {
        color: "#FF3D00",
    },
    renewButton: {
        flexDirection: 'row',
        backgroundColor: '#FF9800',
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
        color: "#666",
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
        color: "#666",
        textAlign: "center",
    },
});