import React from "react";
import {
    View,
    Text,
    Modal,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Linking,
    Platform,
    Alert
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";

export default function EmailDetailModal({ visible, email, onClose }) {
    const { colors } = useTheme();

    if (!email) return null;

    const data = email.raw || {};

    // =========================
    // 🎨 CATEGORY COLORS
    // =========================
    const getTagColor = (category) => {
        switch (category?.toLowerCase()) {
            case "internship": return "#D97706";
            case "assignment": return "#DC2626";
            case "event":
            case "seminar": return "#7C3AED";
            case "placement": return "#2563EB";
            case "exam": return "#D97706";
            case "course": return "#059669";
            case "project": return "#4F46E5";
            default: return "#475569";
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority?.toLowerCase()) {
            case "high": return "#EF4444";
            case "medium": return "#F59E0B";
            default: return "#10B981";
        }
    };

    const handleOpenURL = async (url) => {
        try {
            if (!url) return;
            let safeUrl = url.trim();
            if (!safeUrl.startsWith("http://") && !safeUrl.startsWith("https://")) {
                safeUrl = `https://${safeUrl}`;
            }
            const supported = await Linking.canOpenURL(safeUrl);
            if (supported) {
                await Linking.openURL(safeUrl);
            } else {
                if (Platform.OS === "web") alert("Cannot open link");
                else Alert.alert("SmartNudge", "Cannot open link");
            }
        } catch (error) {
            console.log("Error opening URL:", error);
        }
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={[styles.modalContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    
                    {/* Header Controls */}
                    <View style={styles.modalHeader}>
                        <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
                            {/* Category Tag */}
                            <View style={[styles.tag, { backgroundColor: getTagColor(email.category) }]}>
                                <Text style={styles.tagText}>{email.category || "General"}</Text>
                            </View>
                            {/* Priority Tag */}
                            <View style={[styles.tag, { backgroundColor: getPriorityColor(email.priority) }]}>
                                <Text style={styles.tagText}>{email.priority || "low"}</Text>
                            </View>
                        </View>
                        <TouchableOpacity onPress={onClose} activeOpacity={0.7} style={[styles.closeIconBtn, { backgroundColor: colors.border }]}>
                            <Ionicons name="close" size={20} color={colors.text} />
                        </TouchableOpacity>
                    </View>

                    {/* Modal Content */}
                    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                        
                        {/* Title / Subject */}
                        <Text style={[styles.title, { color: colors.text }]}>
                            {data.company || data.title || email.subject}
                        </Text>

                        {/* From & Date */}
                        <View style={styles.senderInfo}>
                            <Text style={[styles.senderLabel, { color: colors.mutedText }]}>
                                From: <Text style={{ color: colors.text, fontWeight: "600" }}>{data.company || email.raw?.from || "SmartNudge AI"}</Text>
                            </Text>
                            <Text style={[styles.dateText, { color: colors.mutedText }]}>
                                Received: {email.raw?.date || (email.createdAt ? new Date(email.createdAt).toDateString() : "N/A")}
                            </Text>
                        </View>

                        {/* Deadline Row */}
                        {!!email.deadline && (
                            <View style={[styles.deadlineBox, { backgroundColor: "rgba(239, 68, 68, 0.1)", borderColor: "rgba(239, 68, 68, 0.2)" }]}>
                                <Ionicons name="calendar-outline" size={16} color="#EF4444" style={{ marginRight: 6 }} />
                                <Text style={styles.deadlineText}>
                                    Deadline: {new Date(email.deadline).toDateString()}
                                </Text>
                            </View>
                        )}

                        <View style={[styles.divider, { backgroundColor: colors.border }]} />

                        {/* AI Summary Section */}
                        <View style={[styles.summaryCard, { backgroundColor: colors.border }]}>
                            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 6 }}>
                                <Ionicons name="sparkles" size={16} color="#3A86F0" style={{ marginRight: 6 }} />
                                <Text style={[styles.sectionHeading, { color: colors.text, marginBottom: 0 }]}>
                                    SmartNudge AI Summary
                                </Text>
                            </View>
                            <Text style={[styles.summaryText, { color: colors.text }]}>
                                {email.summary || "No automated summary available."}
                            </Text>
                        </View>

                        {/* Important Takeaways Section */}
                        {email.importantPoints && email.importantPoints.length > 0 && (
                            <View style={styles.sectionContainer}>
                                <Text style={[styles.sectionHeading, { color: colors.text }]}>
                                    Key Takeaways
                                </Text>
                                {email.importantPoints.map((point, index) => (
                                    <View key={index} style={styles.bulletRow}>
                                        <Text style={{ color: "#3A86F0", fontSize: 16, marginRight: 8, marginTop: -2 }}>•</Text>
                                        <Text style={[styles.bulletText, { color: colors.text }]}>
                                            {point}
                                        </Text>
                                    </View>
                                ))}
                            </View>
                        )}

                        {/* Full Content Section */}
                        <View style={styles.sectionContainer}>
                            <Text style={[styles.sectionHeading, { color: colors.text }]}>
                                Full Email Content
                            </Text>
                            <View style={[styles.fullContentBox, { backgroundColor: colors.border }]}>
                                <Text style={[styles.fullContentText, { color: colors.text }]}>
                                    {email.raw?.text || email.text || "No message body found."}
                                </Text>
                            </View>
                        </View>

                    </ScrollView>

                    {/* Actions / Footer Buttons */}
                    <View style={styles.footer}>
                        {!!data.apply_link && (
                            <TouchableOpacity onPress={() => handleOpenURL(data.apply_link)} style={[styles.actionBtn, { backgroundColor: "#2563EB" }]}>
                                <Ionicons name="link-outline" size={16} color="#fff" style={{ marginRight: 6 }} />
                                <Text style={styles.actionBtnText}>Apply Now</Text>
                            </TouchableOpacity>
                        )}
                        {!!data.registration_link && (
                            <TouchableOpacity onPress={() => handleOpenURL(data.registration_link)} style={[styles.actionBtn, { backgroundColor: "#7C3AED" }]}>
                                <Ionicons name="create-outline" size={16} color="#fff" style={{ marginRight: 6 }} />
                                <Text style={styles.actionBtnText}>Register Event</Text>
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: colors.border }]}>
                            <Text style={[styles.closeBtnText, { color: colors.text }]}>Close</Text>
                        </TouchableOpacity>
                    </View>

                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.65)",
        justifyContent: "flex-end",
    },
    modalContainer: {
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        borderWidth: 1,
        borderBottomWidth: 0,
        height: "85%",
        padding: 20,
    },
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 16,
    },
    closeIconBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: "center",
        alignItems: "center",
    },
    tag: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
    },
    tagText: {
        fontSize: 10,
        fontWeight: "bold",
        color: "#ffffff",
        textTransform: "uppercase",
    },
    scrollContent: {
        paddingBottom: 24,
    },
    title: {
        fontSize: 20,
        fontWeight: "800",
        lineHeight: 28,
        marginBottom: 12,
    },
    senderInfo: {
        marginBottom: 12,
        gap: 4,
    },
    senderLabel: {
        fontSize: 12,
    },
    dateText: {
        fontSize: 11,
    },
    deadlineBox: {
        flexDirection: "row",
        alignItems: "center",
        padding: 8,
        borderRadius: 8,
        borderWidth: 1,
        marginTop: 6,
        marginBottom: 12,
    },
    deadlineText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#EF4444",
    },
    divider: {
        height: 1,
        marginVertical: 14,
    },
    summaryCard: {
        padding: 14,
        borderRadius: 12,
        marginBottom: 20,
    },
    sectionHeading: {
        fontSize: 14,
        fontWeight: "700",
        marginBottom: 10,
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    summaryText: {
        fontSize: 13,
        lineHeight: 18,
        fontWeight: "500",
    },
    sectionContainer: {
        marginBottom: 20,
    },
    bulletRow: {
        flexDirection: "row",
        marginBottom: 6,
        paddingRight: 12,
    },
    bulletText: {
        fontSize: 13,
        lineHeight: 18,
    },
    fullContentBox: {
        padding: 14,
        borderRadius: 12,
        minHeight: 100,
    },
    fullContentText: {
        fontSize: 12,
        lineHeight: 18,
        fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    },
    footer: {
        flexDirection: "row",
        gap: 10,
        marginTop: 10,
        marginBottom: Platform.OS === "ios" ? 15 : 5,
    },
    actionBtn: {
        flex: 1,
        flexDirection: "row",
        height: 44,
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
    },
    actionBtnText: {
        color: "#ffffff",
        fontWeight: "bold",
        fontSize: 12,
    },
    closeBtn: {
        flex: 1,
        height: 44,
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
    },
    closeBtnText: {
        fontWeight: "bold",
        fontSize: 12,
    },
});
