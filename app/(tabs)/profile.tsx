import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    Switch,
    ScrollView,
    TextInput
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useTheme } from "../../context/ThemeContext";

export default function Profile() {
    const router = useRouter();
    const { theme, toggleTheme, colors } = useTheme();

    const [user, setUser] = useState(null);
    const [editing, setEditing] = useState(false);
    const [rating, setRating] = useState(0);
    const [image, setImage] = useState(null);

    useEffect(() => {
        load();
    }, []);

    const load = async () => {
        const u = await AsyncStorage.getItem("user");
        if (u) setUser(JSON.parse(u));
    };

    // ===== IMAGE PICK =====
    const pickImage = async () => {
        const res = await ImagePicker.launchImageLibraryAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1
        });

        if (!res.canceled) {
            setImage(res.assets[0].uri);
        }
    };

    if (!user) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.background }}>
                <Text style={{ color: colors.text }}>Loading...</Text>
            </View>
        );
    }

    return (
        <ScrollView style={{ backgroundColor: colors.background }}>

            {/* PROFILE TOP */}
            <View style={styles.profileTop}>

                <TouchableOpacity onPress={pickImage}>
                    <Image
                        source={{
                            uri: image || "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
                        }}
                        style={styles.avatar}
                    />
                </TouchableOpacity>

                {/* NAME */}
                {editing ? (
                    <TextInput
                        value={user.name}
                        onChangeText={(t) => setUser({ ...user, name: t })}
                        placeholderTextColor={colors.mutedText}
                        style={[styles.inputBig, { backgroundColor: colors.input, borderColor: colors.border, color: colors.text }]}
                    />
                ) : (
                    <Text style={[styles.name, { color: colors.text }]}>
                        {user.name}
                    </Text>
                )}

                {/* EMAIL */}
                {editing ? (
                    <TextInput
                        value={user.email}
                        onChangeText={(t) => setUser({ ...user, email: t })}
                        placeholderTextColor={colors.mutedText}
                        style={[styles.inputSmall, { backgroundColor: colors.input, borderColor: colors.border, color: colors.text }]}
                    />
                ) : (
                    <Text style={{ color: colors.mutedText }}>{user.email}</Text>
                )}

                <TouchableOpacity onPress={() => setEditing(!editing)}>
                    <Text style={styles.editBtn}>
                        {editing ? "Save ✔" : "Edit Profile ✏️"}
                    </Text>
                </TouchableOpacity>

            </View>

            {/* PERSONAL INFO */}
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.title, { color: colors.text }]}>Personal Info</Text>

                {renderField("Phone", "phone")}
                {renderField("DOB", "dob")}
            </View>

            {/* ACADEMIC INFO */}
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.title, { color: colors.text }]}>Academic Info</Text>

                {renderField("College", "college")}
                {renderField("Roll No", "rollNo")}
                {renderField("Branch", "branch")}
                {renderField("Semester", "semester")}
            </View>

            {/* SETTINGS */}
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.title, { color: colors.text }]}>Settings</Text>

                <View style={styles.row}>
                    <Text style={{ color: colors.text }}>Dark Mode</Text>
                    <Switch
                        value={theme === "dark"}
                        onValueChange={toggleTheme}
                        trackColor={{ false: "#232530", true: "#3A86F0" }}
                        thumbColor="#ffffff"
                    />
                </View>
            </View>

            {/* ABOUT */}
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.title, { color: colors.text }]}>
                    About SmartNudge
                </Text>

                <Text style={[styles.aboutIntro, { color: colors.mutedText }]}>
                    SmartNudge is your AI-powered academic assistant designed to help
                    you stay productive, organized, and stress-free.
                </Text>

                <View style={{ marginTop: 10 }}>
                    <Text style={[styles.point, { color: colors.text }]}>
                        📌 Smart task scheduling & prioritization
                    </Text>
                    <Text style={[styles.point, { color: colors.text }]}>
                        ⚠️ AI-based risk alerts for deadlines
                    </Text>
                    <Text style={[styles.point, { color: colors.text }]}>
                        📊 Productivity tracking & insights
                    </Text>
                    <Text style={[styles.point, { color: colors.text }]}>
                        🤖 Intelligent assistant for planning
                    </Text>
                    <Text style={[styles.point, { color: colors.text }]}>
                        🎯 Helps reduce stress & improve performance
                    </Text>
                </View>
            </View>

            {/* ⭐ RATING */}
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.title, { color: colors.text }]}>Rate This App</Text>

                <View style={{ flexDirection: "row" }}>
                    {[1, 2, 3, 4, 5].map((i) => (
                        <TouchableOpacity key={i} onPress={() => setRating(i)}>
                            <Text style={{
                                fontSize: 32,
                                marginRight: 5,
                                color: i <= rating ? "gold" : "#ccc"
                            }}>
                                ★
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* 🚪 LOG OUT */}
            <TouchableOpacity 
                onPress={async () => {
                    try {
                        await AsyncStorage.removeItem("token");
                        await AsyncStorage.removeItem("user");
                        if (typeof window !== "undefined") {
                            localStorage.removeItem("token");
                            localStorage.removeItem("user");
                        }
                        router.replace("/auth/login");
                    } catch (error) {
                        console.log("LOGOUT ERROR:", error);
                    }
                }}
                style={styles.logoutBtn}
                activeOpacity={0.8}
            >
                <Text style={styles.logoutText}>Log Out 🚪</Text>
            </TouchableOpacity>

        </ScrollView>
    );

    // ===== FIELD FUNCTION
    function renderField(label, key) {
        return (
            <View style={styles.field}>
                <Text style={{ color: colors.mutedText }}>{label}</Text>

                {editing ? (
                    <TextInput
                        value={user[key]}
                        onChangeText={(t) => setUser({ ...user, [key]: t })}
                        placeholderTextColor={colors.mutedText}
                        style={[styles.input, { backgroundColor: colors.input, borderColor: colors.border, color: colors.text }]}
                    />
                ) : (
                    <Text style={{ color: colors.text }}>{user[key] || "Not provided"}</Text>
                )}
            </View>
        );
    }
}

const styles = StyleSheet.create({

    profileTop: {
        alignItems: "center",
        marginVertical: 20
    },

    avatar: {
        width: 110,
        height: 110,
        borderRadius: 55
    },

    name: {
        fontSize: 22,
        fontWeight: "bold",
        marginTop: 10
    },

    editBtn: {
        color: "#3A86F0",
        marginTop: 10
    },

    card: {
        marginHorizontal: 15,
        marginBottom: 15,
        padding: 15,
        borderRadius: 12,
        borderWidth: 1
    },

    title: {
        fontWeight: "bold",
        marginBottom: 10
    },

    field: {
        marginVertical: 8
    },

    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },

    input: {
        borderWidth: 1,
        padding: 8,
        borderRadius: 8,
        marginTop: 5
    },

    inputBig: {
        borderWidth: 1,
        width: "80%",
        marginTop: 10,
        padding: 8,
        borderRadius: 8
    },

    inputSmall: {
        borderWidth: 1,
        width: "80%",
        marginTop: 5,
        padding: 6,
        borderRadius: 8
    },

    aboutIntro: {
        fontSize: 14,
        lineHeight: 20,
        marginTop: 5
    },

    point: {
        fontSize: 14,
        marginBottom: 6
    },

    logoutBtn: {
        marginHorizontal: 15,
        marginBottom: 35,
        padding: 15,
        borderRadius: 12,
        backgroundColor: "#E53E3E",
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: "#FC8181"
    },

    logoutText: {
        color: "#ffffff",
        fontSize: 16,
        fontWeight: "bold"
    }

});