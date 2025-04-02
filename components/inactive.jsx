import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Linking } from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { router } from "expo-router";

export default function InactiveMembers() {
    const user = useAuthStore((state) => state.user);
    const [members, setMembers] = useState([]);
    const [search, setSearch] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const apiUrl = process.env.EXPO_PUBLIC_API_URL


    async function getInactiveMembers() {
        setIsLoading(true);
        try {
            const res = await axios.get(`${apiUrl}/view_all`, {
                headers: {
                    'Authorization': `Bearer ${user.token}`,
                }
            });
            const inactiveMembers = res.data.filter(member => !member.status);
            setMembers(inactiveMembers);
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

    const handlePress = (gym_id) => {
        router.push(`/profile/${gym_id}`);
    };

    return (
        <View style={styles.container}>
            <Animated.View entering={FadeInDown.duration(500)}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search by name or gym ID"
                    value={search}
                    onChangeText={setSearch}
                    placeholderTextColor="#888"
                />
                <TouchableOpacity style={styles.refreshButton} onPress={getInactiveMembers}>
                    <Text style={styles.buttonText}>Refresh</Text>
                </TouchableOpacity>
            </Animated.View>
            
            {isLoading ? (
                <ActivityIndicator size="large" color="#E53935" style={styles.loader} />
            ) : filteredMembers.length > 0 ? (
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
                                    <Text style={styles.memberDetail}>🏋️‍♂️ ID: {item.gym_id}</Text>
                                    <Text style={styles.memberDetail}>❌ Expired: {formatDate(item.end_date)}</Text>
                                </View>
                            </Animated.View>
                        </TouchableOpacity>
                    )}
                />
            ) : (
                <Text style={styles.noDataText}>No inactive members found</Text>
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
    refreshButton: {
        backgroundColor: "#E53935",
        padding: 12,
        borderRadius: 10,
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 5,
        marginBottom: 10,
    },
    buttonText: {
        color: "#fff",
        fontWeight: "bold",
    },
    loader: {
        marginTop: 20,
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
    noDataText: {
        textAlign: "center",
        marginTop: 20,
        fontSize: 16,
        color: "#666",
    },
});
