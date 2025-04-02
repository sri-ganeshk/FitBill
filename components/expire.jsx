import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, Linking } from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { router } from "expo-router";

export default function ExpiringMembers() {
    const user = useAuthStore((state) => state.user);
    const [members, setMembers] = useState([]);
    const [search, setSearch] = useState("");
    const [day, setDay] = useState("7");
    const [isLoading, setIsLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const apiUrl = process.env.EXPO_PUBLIC_API_URL


    // Helper function to format dates to dd/mm/yyyy
    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return dateStr; // return original if invalid
        return date.toLocaleDateString("en-GB");
    };

    async function getExpiringMembers() {
        const parsedDay = parseInt(day, 10);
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
            setMembers(res.data.members);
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

    const handlePress = (gym_id) => {
        router.push(`/profile/${gym_id}`);
    };

    return (
        <View style={styles.container}>
            <Animated.View entering={FadeInDown.duration(500)} style={styles.inputRow}>
                <TextInput
                    style={styles.dayInput}
                    placeholder="Enter days"
                    placeholderTextColor="#888"
                    keyboardType="numeric"
                    value={day}
                    onChangeText={setDay}
                />
                <TouchableOpacity style={styles.searchButton} onPress={getExpiringMembers}>
                    <Text style={styles.buttonText}>Find</Text>
                </TouchableOpacity>
            </Animated.View>

            {hasSearched && (
                <Animated.View entering={FadeInDown.duration(500)}>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search results by name or gym ID"
                        placeholderTextColor="#888"
                        value={search}
                        onChangeText={setSearch}
                    />
                </Animated.View>
            )}

            {isLoading ? (
                <Text style={styles.loadingText}>Loading expiring members...</Text>
            ) : hasSearched && filteredMembers.length > 0 ? (
                <FlatList
                    data={filteredMembers}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <TouchableOpacity onPress={() => handlePress(item.gym_id)}>
                            <Animated.View style={styles.memberCard} entering={FadeInUp.duration(600)}>
                                <Text style={styles.memberName}>{item.name}</Text>
                                <View style={styles.memberDetails}>
                                    <TouchableOpacity onPress={() => Linking.openURL(`tel:${item.phone_number}`)}>
                                        <Text style={styles.memberPhone}>📞 {item.phone_number}</Text>
                                    </TouchableOpacity>
                                    <Text style={styles.memberDetail}>ID: {item.gym_id}</Text>
                                    <Text style={styles.memberDetail}>Expires: {formatDate(item.end_date)}</Text>
                                    <Text style={styles.expiryWarning}>Expiring soon!</Text>
                                </View>
                            </Animated.View>
                        </TouchableOpacity>
                    )}
                />
            ) : hasSearched ? (
                <Text style={styles.noDataText}>No expiring memberships found within {day} days</Text>
            ) : (
                <Text style={styles.instructionText}>Enter the number of days to find memberships expiring within that timeframe</Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f4f4f4",
        padding: 16,
    },
    inputRow: {
        flexDirection: "row",
        marginBottom: 10,
    },
    dayInput: {
        flex: 1,
        backgroundColor: "#fff",
        padding: 12,
        borderRadius: 10,
        marginRight: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3,
    },
    searchButton: {
        backgroundColor: "#007bff",
        padding: 12,
        borderRadius: 10,
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 5,
    },
    buttonText: {
        color: "#fff",
        fontWeight: "bold",
    },
    searchInput: {
        backgroundColor: "#fff",
        padding: 12,
        borderRadius: 10,
        marginBottom: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3,
    },
    memberCard: {
        backgroundColor: "#fff",
        padding: 16,
        borderRadius: 12,
        marginBottom: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 4,
    },
    memberName: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 6,
    },
    memberDetails: {
        marginTop: 4,
    },
    memberPhone: {
        fontSize: 14,
        color: "#555",
        marginBottom: 4,
    },
    memberDetail: {
        fontSize: 14,
        color: "#777",
    },
    expiryWarning: {
        fontSize: 14,
        color: "#d9534f",
        fontWeight: "bold",
        marginTop: 4,
    },
    loadingText: {
        textAlign: "center",
        fontSize: 16,
        marginTop: 20,
        color: "#333",
    },
    noDataText: {
        textAlign: "center",
        fontSize: 16,
        marginTop: 20,
        color: "#777",
    },
    instructionText: {
        textAlign: "center",
        fontSize: 16,
        marginTop: 20,
        color: "#777",
    },
});
