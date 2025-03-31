import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import { View, Text, FlatList, TextInput, StyleSheet } from "react-native";

export default function Member() {
    const user = useAuthStore((state) => state.user);
    const [members, setMembers] = useState([]);
    const [search, setSearch] = useState("");

    async function getMembers() {
        try {
            const res = await axios.get("https://qfjqngm7-3000.inc1.devtunnels.ms/view_all", {
                headers: {
                    'Authorization': `Bearer ${user.token}`,
                }
            });
            setMembers(res.data);
        } catch (e) {
            console.log(e);
        }
    }

    useEffect(() => {
        getMembers();
    }, []);

    return (
        <View style={styles.container}>
            <Text style={styles.heading}>Members</Text>
            <TextInput
                style={styles.searchInput}
                placeholder="Search by name..."
                value={search}
                onChangeText={setSearch}
            />
            <FlatList
                data={members.filter(member => 
                    member.name.toLowerCase().includes(search.toLowerCase())
                )}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <View style={styles.memberCard}>
                        <Text style={styles.memberName}>{item.name}</Text>
                        <Text style={styles.memberPhone}>{item.phone_number}</Text>
                        <Text style={styles.memberStatus}>
                            Status: {item.status ? "Active" : "Inactive"}
                        </Text>
                    </View>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: "#f8f9fa",
    },
    heading: {
        fontSize: 24,
        fontWeight: "bold",
        marginBottom: 10,
    },
    searchInput: {
        height: 40,
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 8,
        paddingHorizontal: 10,
        marginBottom: 10,
    },
    memberCard: {
        padding: 15,
        backgroundColor: "#fff",
        borderRadius: 10,
        marginBottom: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    memberName: {
        fontSize: 18,
        fontWeight: "bold",
    },
    memberPhone: {
        fontSize: 16,
        color: "#555",
    },
    memberStatus: {
        fontSize: 14,
        color: "#777",
        marginTop: 5,
    },
});
