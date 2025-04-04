import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Linking, ScrollView } from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function InactiveMembers() {
    const user = useAuthStore((state) => state.user);
    const [members, setMembers] = useState([]);
    const [search, setSearch] = useState("");
    const [isLoading, setIsLoading] = useState(true);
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
        }
    }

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
            <Animated.View entering={FadeInDown.duration(500)} style={styles.searchContainer}>
                <View style={styles.searchWrapper}>
                    <Ionicons name="search" size={20} color="#E76F51" style={styles.searchIcon} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search by name or gym ID"
                        value={search}
                        onChangeText={setSearch}
                        placeholderTextColor="#888"
                    />
                </View>
                <TouchableOpacity style={styles.refreshButton} onPress={getInactiveMembers}>
                    <Ionicons name="refresh" size={22} color="#fff" />
                </TouchableOpacity>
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
            
            {isLoading ? (
                <ActivityIndicator size="large" color="#E76F51" style={styles.loader} />
            ) : sortedMembers.length > 0 ? (
                <FlatList
                    data={sortedMembers}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <TouchableOpacity onPress={() => handlePress(item.gym_id)}>
                            <Animated.View 
                                style={[
                                    styles.memberCard,
                                    item.daysSinceExpiry < 30 && styles.recentlyExpiredCard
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
                                                styles.daysExpired,
                                                item.daysSinceExpiry < 30 && styles.recentlyExpiredText
                                            ]}>
                                                {item.daysSinceExpiry} days expired
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                                
                                <TouchableOpacity 
                                    style={styles.renewButton}
                                    onPress={() => router.push(`/add-membership`)}
                                >
                                    <Ionicons name="refresh-circle" size={18} color="#fff" />
                                    <Text style={styles.renewButtonText}>Renew Membership</Text>
                                </TouchableOpacity>
                            </Animated.View>
                        </TouchableOpacity>
                    )}
                    showsVerticalScrollIndicator={false}
                />
            ) : (
                <View style={styles.noDataContainer}>
                    <Ionicons name="fitness" size={50} color="#ccc" />
                    <Text style={styles.noDataText}>No inactive members found</Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#0E121A",
        padding: 16,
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
        color: "#E76F51"
    },
    searchInput: {
        flex: 1,
        padding: 12,
    },
    refreshButton: {
        backgroundColor: "#E76F51",
        width: 45,
        height: 45,
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#E76F51",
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
        color: '#fff',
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
        backgroundColor: '#E76F51',
    },
    sortButtonText: {
        fontSize: 12,
        color: '#555',
        fontWeight: '500',
    },
    activeSortText: {
        color: '#0E121A',
    },
    loader: {
        marginTop: 20,
    },
    memberCard: {
        backgroundColor: "#0E121A",
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderLeftWidth: 4,
        borderLeftColor: "#E76F51",
    },
    recentlyExpiredCard: {
        borderLeftColor: "#FF9800",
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
        backgroundColor: "#E76F51",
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
        backgroundColor: "#E76F51",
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
    daysExpired: {
        fontSize: 12,
        color: "#E76F51",
        fontWeight: "500",
        marginTop: 2,
    },
    recentlyExpiredText: {
        color: "#FF9800",
    },
    renewButton: {
        flexDirection: 'row',
        backgroundColor: '#E76F51',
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
    },
});