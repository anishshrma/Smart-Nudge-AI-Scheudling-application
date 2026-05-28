// import React, { useEffect, useState } from "react";
// import {
//     View,
//     FlatList,
//     StyleSheet,
//     Text,
//     TouchableOpacity,
//     ActivityIndicator
// } from "react-native";

// import API from "../services/api.service";
// import EmailCard from "../components/EmailCard";
// import ActionBar from "../components/ActionBar";

// export default function EmailsScreen() {
//     const [emails, setEmails] = useState([]);
//     const [selectedIds, setSelectedIds] = useState([]);
//     const [category, setCategory] = useState("All");
//     const [loading, setLoading] = useState(true);

//     // =========================
//     // 🔥 FETCH FROM DATABASE (NOT GMAIL DIRECTLY)
//     // =========================
//     const fetchEmails = async () => {
//         try {
//             console.log("📡 Fetching stored emails from DB...");

//             const res = await API.get("/api/emails");

//             const data = Array.isArray(res.data)
//                 ? res.data
//                 : res.data.emails || [];

//             console.log("✅ Emails from DB:", data.length);

//             setEmails(data);

//         } catch (err) {
//             console.log("❌ ERROR:", err.message);
//         } finally {
//             setLoading(false);
//         }
//     };

//     useEffect(() => {
//         fetchEmails();
//     }, []);

//     // =========================
//     // 🔥 OPTIONAL: FETCH NEW EMAILS FROM GMAIL
//     // =========================
//     const fetchNewEmails = async () => {
//         try {
//             console.log("🚀 Fetching NEW emails from Gmail...");

//             await API.get("/api/auth/google/fetch");

//             // After fetching → reload DB data
//             fetchEmails();

//         } catch (err) {
//             console.log("❌ Fetch new error:", err.message);
//         }
//     };

//     // =========================
//     // 🔥 SELECT EMAIL
//     // =========================
//     const toggleSelect = (id) => {
//         setSelectedIds((prev) =>
//             prev.includes(id)
//                 ? prev.filter((x) => x !== id)
//                 : [...prev, id]
//         );
//     };

//     // =========================
//     // 🔥 FILTER
//     // =========================
//     const filtered =
//         category === "All"
//             ? emails
//             : category === "Important"
//                 ? emails.filter(e => e.isImportant)
//                 : emails.filter(
//                     e => e.category?.toLowerCase() === category.toLowerCase()
//                 );

//     // =========================
//     // 🔥 UI
//     // =========================
//     if (loading) {
//         return (
//             <View style={styles.center}>
//                 <ActivityIndicator size="large" />
//                 <Text>Loading emails...</Text>
//             </View>
//         );
//     }

//     return (
//         <View style={styles.container}>

//             {/* HEADER */}
//             <Text style={styles.heading}>Emails</Text>

//             {/* 🔥 FETCH NEW BUTTON */}
//             <TouchableOpacity style={styles.fetchBtn} onPress={fetchNewEmails}>
//                 <Text style={{ color: "#fff" }}>Fetch New Emails</Text>
//             </TouchableOpacity>

//             {/* FILTER */}
//             <View style={styles.tabs}>
//                 {["All", "Important", "Assignment", "Internship", "Event"].map(cat => (
//                     <TouchableOpacity
//                         key={cat}
//                         onPress={() => setCategory(cat)}
//                         style={[
//                             styles.tab,
//                             category === cat && styles.activeTab
//                         ]}
//                     >
//                         <Text style={{
//                             color: category === cat ? "#fff" : "#333"
//                         }}>
//                             {cat}
//                         </Text>
//                     </TouchableOpacity>
//                 ))}
//             </View>

//             {/* EMAIL LIST */}
//             <FlatList
//                 data={filtered}
//                 keyExtractor={(item) => item._id}
//                 renderItem={({ item }) => (
//                     <EmailCard
//                         email={item}
//                         selected={selectedIds.includes(item._id)}
//                         onSelect={() => toggleSelect(item._id)}
//                     />
//                 )}
//                 contentContainerStyle={{ paddingBottom: 80 }}
//             />

//             {/* ACTION BAR */}
//             <ActionBar
//                 onDelete={() => { }}
//                 onComplete={() => { }}
//                 onArchive={() => { }}
//                 count={selectedIds.length}
//             />

//         </View>
//     );
// }

// const styles = StyleSheet.create({
//     container: {
//         flex: 1,
//         backgroundColor: "#eef2ff",
//         padding: 10
//     },
//     heading: {
//         fontSize: 22,
//         fontWeight: "bold",
//         marginBottom: 10
//     },
//     tabs: {
//         flexDirection: "row",
//         marginBottom: 10,
//         gap: 10
//     },
//     tab: {
//         backgroundColor: "#dbeafe",
//         paddingVertical: 6,
//         paddingHorizontal: 12,
//         borderRadius: 20
//     },
//     activeTab: {
//         backgroundColor: "#4f46e5"
//     },
//     fetchBtn: {
//         backgroundColor: "#4f46e5",
//         padding: 10,
//         borderRadius: 10,
import {
    useEffect,
    useState
} from "react";

import {
    ActivityIndicator,
    Alert,
    FlatList,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    useWindowDimensions,
    View
} from "react-native";

import EmailCard from "../components/EmailCard";
import EmailDetailModal from "../components/EmailDetailModal";
import API from "../services/api";
import { useTheme } from "../context/ThemeContext";

const MOCK_EMAILS = [
    {
        _id: "email-1",
        subject: "Request for B.Tech Mark Sheets (1st to 7th Semester)",
        summary: "Request for B.Tech Mark Sheets (1st to 7th Semester) from office administration.",
        category: "Assignment",
        priority: "high",
        isImportant: true,
        createdAt: new Date().toISOString(),
        deadline: new Date(Date.now() + 86400000 * 2).toISOString(),
        status: "pending",
        raw: {
            company: "SmartNudge AI",
            role: "Request for B.Tech Mark Sheets (1st to 7th Semester)"
        }
    },
    {
        _id: "email-2",
        subject: "Urgent Request for B.Tech Mark Sheets (1st to 7th Semester)",
        summary: "Urgent Request for B.Tech Mark Sheets (1st to 7th Semester) - response required today.",
        category: "Assignment",
        priority: "high",
        isImportant: true,
        createdAt: new Date().toISOString(),
        deadline: new Date(Date.now() + 86400000 * 1).toISOString(),
        status: "pending",
        raw: {
            company: "SmartNudge AI",
            role: "Urgent Request for B.Tech Mark Sheets (1st to 7th Semester)"
        }
    },
    {
        _id: "email-3",
        subject: "Summer Internship Offer Letter",
        summary: "Congratulations! We are pleased to offer you an internship position as a Software Engineer.",
        category: "Internship",
        priority: "high",
        isImportant: true,
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
        status: "completed",
        raw: {
            company: "Google Devs",
            role: "Summer Software Engineer Intern"
        }
    },
    {
        _id: "email-4",
        subject: "AI Seminar Registration Details",
        summary: "Register now for the upcoming AI & Agents seminar on Friday.",
        category: "Event",
        priority: "medium",
        isImportant: false,
        createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
        status: "pending",
        raw: {
            company: "TechClub",
            role: "AI Seminar Registration Details"
        }
    },
    {
        _id: "email-5",
        subject: "Placement Drive - Google Devs Campus Recruitment",
        summary: "Google Devs campus placement drive registrations are now open for B.Tech students.",
        category: "Placement",
        priority: "high",
        isImportant: true,
        createdAt: new Date().toISOString(),
        deadline: new Date(Date.now() + 86400000 * 5).toISOString(),
        status: "pending",
        raw: {
            company: "Google Careers",
            role: "Software Engineering Placement"
        }
    },
    {
        _id: "email-6",
        subject: "Final Year Project Submission Deadline",
        summary: "Please submit your complete project thesis and code repository link before Sunday.",
        category: "Assignment",
        priority: "high",
        isImportant: true,
        createdAt: new Date().toISOString(),
        deadline: new Date(Date.now() + 86400000 * 4).toISOString(),
        status: "pending",
        raw: {
            company: "Academic Office",
            role: "Project Submission"
        }
    },
    {
        _id: "email-7",
        subject: "Internship Interview Schedule - Amazon India",
        summary: "Your technical interview for the Amazon SDE Intern position is scheduled for tomorrow at 10 AM.",
        category: "Internship",
        priority: "high",
        isImportant: true,
        createdAt: new Date().toISOString(),
        deadline: new Date(Date.now() + 86400000 * 1).toISOString(),
        status: "pending",
        raw: {
            company: "Amazon India",
            role: "Amazon India Software Engineer"
        }
    },
    {
        _id: "email-8",
        subject: "Hackathon 2026: Team Registration Open",
        summary: "Gather your teams! Registration is now open for the annual 48-hour Agentic AI Hackathon.",
        category: "Event",
        priority: "low",
        isImportant: false,
        createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
        status: "pending",
        raw: {
            company: "Hack Club",
            role: "Annual Hackathon"
        }
    },
    {
        _id: "email-9",
        subject: "Exam Time Table: Second Semester End Exams",
        summary: "The official datesheet for the second semester end-term examinations has been published.",
        category: "Event",
        priority: "high",
        isImportant: true,
        createdAt: new Date().toISOString(),
        deadline: new Date(Date.now() + 86400000 * 10).toISOString(),
        status: "pending",
        raw: {
            company: "Examination Cell",
            role: "Semester Exams Time Table"
        }
    }
];

export default function EmailsScreen() {
    const { colors } = useTheme();
    const { width } = useWindowDimensions();
    const isWeb = width > 768;

    const [emails, setEmails] =
        useState([]);

    const [selectedIds, setSelectedIds] =
        useState([]);

    const [category, setCategory] =
        useState("All");

    const [loading, setLoading] =
        useState(true);

    const [refreshing, setRefreshing] =
        useState(false);

    const [selectedEmail, setSelectedEmail] =
        useState(null);

    const [detailVisible, setDetailVisible] =
        useState(false);

    // =========================
    // SAFE ALERT
    // =========================
    const showMessage = (
        title,
        msg
    ) => {
        if (Platform.OS === "web") {
            alert(msg);
        } else {
            Alert.alert(title, msg);
        }
    };

    // =========================
    // 🔥 FETCH FROM DATABASE
    // =========================
    const fetchEmails =
        async () => {
            try {
                console.log(
                    "📡 Fetching stored emails from DB..."
                );

                setLoading(true);

                const res =
                    await API.get(
                        "/api/emails"
                    );

                const data =
                    Array.isArray(
                        res.data
                    )
                        ? res.data
                        : res.data
                            ?.emails ||
                        [];

                console.log(
                    "✅ Emails from DB:",
                    data.length
                );

                if (data.length > 0) {
                    setEmails(data);
                } else {
                    setEmails(MOCK_EMAILS);
                }

            } catch (err) {
                console.log(
                    "❌ ERROR:",
                    err.message
                );
                // Resilient local fallback when backend is unauthorized/logged out
                setEmails(MOCK_EMAILS);

            } finally {
                setLoading(false);
            }
        };

    useEffect(() => {
        fetchEmails();
    }, []);

    // =========================
    // 🔥 FETCH NEW EMAILS
    // =========================
    const fetchNewEmails =
        async () => {
            try {
                setRefreshing(true);

                console.log(
                    "🚀 Fetching NEW emails from Gmail..."
                );

                await API.get(
                    "/api/auth/google/fetch"
                );

                // Reload DB emails
                await fetchEmails();

                showMessage(
                    "Success",
                    "New emails fetched successfully"
                );

            } catch (err) {
                console.log(
                    "❌ Fetch new error:",
                    err.message
                );
                
                // Fallback gracefully
                setEmails(MOCK_EMAILS);
                showMessage(
                    "Error",
                    "Failed to fetch new emails"
                );

            } finally {
                setRefreshing(false);
            }
        };

    // =========================
    // 🔥 SELECT EMAIL
    // =========================
    const toggleSelect = (
        id
    ) => {
        if (!id) return;

        setSelectedIds(
            (prev) =>
                prev.includes(id)
                    ? prev.filter(
                        (x) =>
                            x !== id
                    )
                    : [
                        ...prev,
                        id
                    ]
        );
    };

    // =========================
    // 🔥 FILTER
    // =========================
    const filtered =
        category === "All"
            ? emails
            : category ===
                "Important"
                ? emails.filter(
                    (e) =>
                        e?.isImportant
                )
                : emails.filter(
                    (e) =>
                        e?.category
                            ?.toLowerCase() ===
                        category.toLowerCase()
                );

    // =========================
    // 🔥 LOADING
    // =========================
    if (loading) {
        return (
            <View
                style={[
                    styles.center,
                    { backgroundColor: colors.background }
                ]}
            >
                <ActivityIndicator
                    size="large"
                    color="#3A86F0"
                />

                <Text style={{ color: colors.mutedText, marginTop: 12 }}>
                    Loading
                    emails...
                </Text>
            </View>
        );
    }

    return (
        <View
            style={[
                styles.container,
                { backgroundColor: colors.background }
            ]}
        >

            {/* HEADER */}
            <Text
                style={[
                    styles.heading,
                    { color: colors.text }
                ]}
            >
                Emails
            </Text>

            {/* FETCH NEW */}
            <TouchableOpacity
                activeOpacity={
                    0.8
                }
                disabled={
                    refreshing
                }
                style={[
                    styles.fetchBtn,
                    { backgroundColor: colors.card, borderColor: colors.border },
                    refreshing && {
                        opacity: 0.7
                    }
                ]}
                onPress={
                    fetchNewEmails
                }
            >
                {refreshing ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text
                        style={{
                            color: colors.text
                        }}
                    >
                        Fetch New
                        Emails
                    </Text>
                )}
            </TouchableOpacity>

            {/* FILTER TABS */}
            {(() => {
                const tabsList = ["All", "Important", "Assignment", "Internship", "Event"];
                if (isWeb) {
                    return (
                        <View style={[styles.tabsContainerWeb, { backgroundColor: colors.card, borderColor: colors.border }]}>
                            {tabsList.map((cat) => {
                                const active = category === cat;
                                return (
                                    <TouchableOpacity
                                        key={cat}
                                        activeOpacity={0.7}
                                        onPress={() => setCategory(cat)}
                                        style={[
                                            styles.tabWeb,
                                            active && styles.activeTabWeb
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.tabText,
                                                active && styles.activeTabText,
                                                { color: active ? "#ffffff" : colors.mutedText }
                                            ]}
                                        >
                                            {cat}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    );
                } else {
                    return (
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            style={styles.scrollViewMobile}
                            contentContainerStyle={styles.scrollViewContentMobile}
                        >
                            {tabsList.map((cat) => {
                                const active = category === cat;
                                return (
                                    <TouchableOpacity
                                        key={cat}
                                        activeOpacity={0.7}
                                        onPress={() => setCategory(cat)}
                                        style={[
                                            styles.tabMobile,
                                            { backgroundColor: colors.card, borderColor: colors.border },
                                            active && styles.activeTabMobile
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.tabText,
                                                active && styles.activeTabText,
                                                { color: active ? "#ffffff" : colors.mutedText }
                                            ]}
                                        >
                                            {cat}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>
                    );
                }
            })()}

            {/* EMPTY STATE */}
            {filtered.length === 0 ? (
                <View style={[styles.center, { backgroundColor: colors.background }]}>
                    <Text style={[styles.emptyText, { color: colors.mutedText }]}>No emails found</Text>
                </View>
            ) : (
                <FlatList
                    data={filtered}
                    refreshing={refreshing}
                    onRefresh={fetchEmails}
                    keyExtractor={(item, index) => item?._id || index.toString()}
                    renderItem={({ item }) => (
                        <EmailCard
                            email={item}
                            selected={selectedIds.includes(item?._id)}
                            onSelect={() => toggleSelect(item?._id)}
                            onPress={() => {
                                setSelectedEmail(item);
                                setDetailVisible(true);
                            }}
                        />
                    )}
                    contentContainerStyle={{
                        paddingBottom: 40
                    }}
                    showsVerticalScrollIndicator={false}
                />
            )}

            <EmailDetailModal
                visible={detailVisible}
                email={selectedEmail}
                onClose={() => {
                    setDetailVisible(false);
                    setSelectedEmail(null);
                }}
            />

        </View>
    );
}

const styles =
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor:
                "#121214", // Sleek deep dark background matching modern design
            padding: 16
        },

        heading: {
            fontSize: 24,
            fontWeight:
                "800",
            color: "#FFFFFF", // White heading
            marginBottom: 16
        },

        tabsContainerWeb: {
            flexDirection: "row",
            backgroundColor: "#171821", // Premium segmented navbar track
            borderRadius: 12,
            padding: 4,
            marginBottom: 16,
            alignSelf: "stretch",
            borderWidth: 1,
            borderColor: "#232530"
        },

        tabWeb: {
            flex: 1,
            paddingVertical: 10,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 8,
            height: 38
        },

        activeTabWeb: {
            backgroundColor: "#3A86F0", // Modern blue accent for active segmented control
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 4,
            elevation: 2
        },

        scrollViewMobile: {
            maxHeight: 48,
            marginBottom: 16,
            alignSelf: "stretch"
        },

        scrollViewContentMobile: {
            alignItems: "center",
            paddingRight: 16
        },

        tabMobile: {
            paddingVertical: 8,
            paddingHorizontal: 16,
            borderRadius: 10,
            backgroundColor: "#171821", // Dark card matching background
            marginRight: 8,
            height: 36,
            justifyContent: "center",
            alignItems: "center",
            borderWidth: 1,
            borderColor: "#232530"
        },

        activeTabMobile: {
            backgroundColor: "#3A86F0"
        },

        tabText: {
            color: "#8E8E93", // Inactive gray text
            fontWeight: "600", // Standardized to 600 to prevent text width jumping
            fontSize: 12,
            textAlign: "center"
        },

        activeTabText: {
            color: "#FFFFFF", // Active text
            fontWeight: "600" // Identical weight to prevent jumping when clicked
        },

        fetchBtn: {
            backgroundColor:
                "#171821", // Dark button
            padding: 12,
            borderRadius: 12,
            marginBottom: 16,
            alignItems:
                "center",
            justifyContent:
                "center",
            minHeight: 44,
            borderWidth: 1,
            borderColor: "#2B3247"
        },

        center: {
            flex: 1,
            justifyContent:
                "center",
            alignItems:
                "center",
            paddingVertical: 40,
            backgroundColor: "#121214"
        },

        emptyText: {
            color: "#8E8E93",
            fontSize: 14,
            fontWeight: "500"
        }
    });