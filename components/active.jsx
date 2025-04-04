import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Linking, ScrollView } from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function ActiveMembers() {
    const user = useAuthStore((state) => state.user);
    const [members, setMembers] = useState([]);
    const [search, setSearch] = useState("");
    const [isLoading, setIsLoading] = useState(true);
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
        }
    }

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
            <Animated.View entering={FadeInDown.duration(500)} style={styles.searchContainer}>
                <View style={styles.searchWrapper}>
                    <Ionicons name="search" size={20} color="#2A9D8F" style={styles.searchIcon} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search by name or gym ID"
                        value={search}
                        onChangeText={setSearch}
                        placeholderTextColor="#888"
                    />
                </View>
                <TouchableOpacity style={styles.refreshButton} onPress={getActiveMembers}>
                    <Ionicons name="refresh" size={22} color="#fff" />
                </TouchableOpacity>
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
            
            {isLoading ? (
                <ActivityIndicator size="large" color="#2A9D8F" style={styles.loader} />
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
                                            <Ionicons name="call" size={16} color="#fff" />
                                            <Text style={styles.phoneButtonText}>{item.phone_number}</Text>
                                        </TouchableOpacity>
                                        
                                        <View style={styles.expiryContainer}>
                                            <Text style={styles.expiryDate}>
                                                <Ionicons name="calendar" size={14} color="#555" /> {" "}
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
                    showsVerticalScrollIndicator={false}
                />
            ) : (
                <View style={styles.noDataContainer}>
                    <Ionicons name="fitness" size={50} color="#ccc" />
                    <Text style={styles.noDataText}>No active members found</Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#0E121A", // Changed from "#f8f9fa" to "#0E121A"
        padding: 16,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    searchWrapper: {
        color : '#fff',
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: "#0E121A",
        borderRadius: 10,
        marginRight: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    searchIcon: {
        paddingLeft: 12,
    },
    searchInput: {
        flex: 1,
        padding: 12,
    },
    refreshButton: {
        backgroundColor: "#2A9D8F",
        width: 45,
        height: 45,
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#2A9D8F",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 5,
    },
    sortContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    sortLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#fff', // Changed from '#555' to '#fff' for better contrast with dark background
        marginRight: 10,
    },
    sortOptions: {
        flexDirection: 'row',
    },
    sortButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        backgroundColor: '#1E2430', // Changed from '#f0f0f0' to '#1E2430' for better contrast
        marginRight: 8,
    },
    activeSortButton: {
        backgroundColor: '#2A9D8F',
    },
    sortButtonText: {
        fontSize: 12,
        color: '#aaa', // Changed from '#555' to '#aaa' for better contrast with dark background
        fontWeight: '500',
    },
    activeSortText: {
        color: '#fff',
    },
    loader: {
        marginTop: 20,
    },
    memberCard: {
        backgroundColor: "#1A1F2C", // Changed from "#fff" to "#1A1F2C" to match dark theme
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderLeftWidth: 4,
        borderLeftColor: "#2A9D8F",
    },
    expiringCard: {
        borderLeftColor: "#FF5722",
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
        color: "#fff", // Changed from "#333" to "#fff" for better contrast with dark background
        flex: 1,
    },
    gymIdContainer: {
        backgroundColor: "#2A9D8F",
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
        backgroundColor: "#2A303C", // Changed from "#eee" to "#2A303C" to match dark theme
        marginVertical: 8,
    },
    memberDetails: {
        marginTop: 4,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    phoneButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: "#2A9D8F",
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
        color: "#aaa", // Changed from "#555" to "#aaa" for better contrast with dark background
        fontWeight: "400",
    },
    daysLeft: {
        fontSize: 12,
        color: "#2A9D8F",
        fontWeight: "500",
        marginTop: 2,
    },
    expiringText: {
        color: "#FF5722",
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
        color: "#aaa", // Changed from "#666" to "#aaa" for better contrast with dark background
    },
});