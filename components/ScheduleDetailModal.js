import React from "react";
import { View, Text, Modal, TouchableOpacity, ScrollView, StyleSheet, Dimensions, Platform } from "react-native";
import { useTheme } from "../context/ThemeContext";

export default function ScheduleDetailModal({ visible, schedule, onClose }) {
    const { colors } = useTheme();

    if (!schedule) return null;

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={[styles.modalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    
                    {/* Header */}
                    <View style={[styles.header, { borderBottomColor: colors.border }]}>
                        <Text style={[styles.title, { color: colors.text }]}>{schedule.title}</Text>
                        <TouchableOpacity style={[styles.closeIconButton, { backgroundColor: colors.input }]} onPress={onClose}>
                            <Text style={[styles.closeIconText, { color: colors.mutedText }]}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                        
                        {/* Tags */}
                        <View style={styles.tagRow}>
                            <View style={[styles.tag, { backgroundColor: colors.input, borderColor: colors.border }]}>
                                <Text style={[styles.tagText, { color: colors.text }]}>📂 {schedule.category || "General"}</Text>
                            </View>
                            <View style={[styles.tag, styles.priorityTag, { backgroundColor: colors.input }]}>
                                <Text style={[styles.tagText, { color: colors.text }]}>⚡ Priority: {schedule.priority || "Medium"}</Text>
                            </View>
                        </View>

                        {/* Description */}
                        {schedule.description ? (
                            <View style={styles.section}>
                                <Text style={[styles.sectionTitle, { color: colors.mutedText }]}>Description</Text>
                                <Text style={[styles.descriptionText, { color: colors.text }]}>{schedule.description}</Text>
                            </View>
                        ) : null}

                        {/* Event Details */}
                        {schedule.event ? (
                            <View style={styles.section}>
                                <Text style={[styles.sectionTitle, { color: colors.mutedText }]}>Associated Event / Function</Text>
                                <Text style={[styles.eventText, { color: colors.text }]}>🎉 {schedule.event}</Text>
                            </View>
                        ) : null}

                        {/* Dates */}
                        <View style={[styles.section, styles.datesRow, { backgroundColor: colors.input, borderColor: colors.border }]}>
                            {schedule.startDate && (
                                <View style={{ flex: 1 }}>
                                    <Text style={[styles.sectionTitle, { color: colors.mutedText }]}>Start Date</Text>
                                    <Text style={[styles.dateText, { color: colors.text }]}>📅 {new Date(schedule.startDate).toISOString().split("T")[0]}</Text>
                                </View>
                            )}
                            {schedule.endDate && (
                                <View style={{ flex: 1 }}>
                                    <Text style={[styles.sectionTitle, { color: colors.mutedText }]}>End Date</Text>
                                    <Text style={[styles.dateText, { color: colors.text }]}>📅 {new Date(schedule.endDate).toISOString().split("T")[0]}</Text>
                                </View>
                            )}
                        </View>

                        {/* Steps / Task Breakdown */}
                        <View style={styles.section}>
                            <Text style={[styles.sectionTitle, { color: colors.mutedText }]}>Task Breakdown & Steps</Text>
                            {schedule.steps && schedule.steps.length > 0 ? (
                                schedule.steps.map((step, idx) => (
                                    <View key={idx} style={[styles.stepCard, { backgroundColor: colors.input, borderColor: colors.border }]}>
                                        <View style={styles.stepHeader}>
                                            <View style={styles.stepNumberBadge}>
                                                <Text style={styles.stepNumberText}>{idx + 1}</Text>
                                            </View>
                                            {step.date ? (
                                                <Text style={[styles.stepDateText, { color: colors.mutedText }]}>📅 {step.date}</Text>
                                            ) : (
                                                <Text style={[styles.stepDatePlaceholder, { color: colors.mutedText }]}>Flexible Date</Text>
                                            )}
                                        </View>
                                        <Text style={[styles.stepWorkText, { color: colors.text }]}>{step.work || "No task described"}</Text>
                                        <Text style={[styles.stepTimeText, { color: colors.mutedText }]}>
                                            ⏰ {step.sh}:{step.sm} {step.sap} - {step.eh}:{step.em} {step.eap}
                                        </Text>

                                        {/* Questions to Answer */}
                                        {step.questions && step.questions.length > 0 && (
                                            <View style={{
                                                marginTop: 10,
                                                paddingTop: 10,
                                                borderTopWidth: 1,
                                                borderTopColor: colors.border
                                            }}>
                                                <Text style={{
                                                    fontSize: 12,
                                                    fontWeight: "bold",
                                                    color: "#3A86F0",
                                                    marginBottom: 6
                                                }}>
                                                    ❓ Questions to Answer:
                                                </Text>
                                                {step.questions.map((q, qidx) => (
                                                    <Text
                                                        key={qidx}
                                                        style={{
                                                            fontSize: 12,
                                                            color: colors.text,
                                                            marginBottom: 4,
                                                            lineHeight: 16
                                                        }}
                                                    >
                                                        {qidx + 1}. {q}
                                                    </Text>
                                                ))}
                                            </View>
                                        )}
                                    </View>
                                ))
                            ) : (
                                <Text style={[styles.noStepsText, { color: colors.mutedText }]}>No breakdown steps defined for this schedule.</Text>
                            )}
                        </View>
                    </ScrollView>

                    {/* Footer Close Button */}
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Text style={styles.closeButtonText}>Close</Text>
                    </TouchableOpacity>

                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.75)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20
    },
    modalCard: {
        width: "100%",
        maxWidth: 550,
        backgroundColor: "#171821",
        borderRadius: 24,
        borderWidth: 1,
        borderColor: "#232530",
        padding: 24,
        maxHeight: "85%",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 16,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#232530"
    },
    title: {
        fontSize: 22,
        fontWeight: "800",
        color: "#ffffff",
        flex: 1,
        marginRight: 12
    },
    closeIconButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: "#232530",
        justifyContent: "center",
        alignItems: "center"
    },
    closeIconText: {
        color: "#8E8E93",
        fontSize: 14,
        fontWeight: "bold"
    },
    scrollContent: {
        paddingBottom: 20
    },
    tagRow: {
        flexDirection: "row",
        gap: 10,
        marginBottom: 16
    },
    tag: {
        backgroundColor: "#1C1D26",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#2B3247"
    },
    priorityTag: {
        borderColor: "#3A86F0"
    },
    tagText: {
        color: "#ffffff",
        fontSize: 12,
        fontWeight: "600"
    },
    section: {
        marginBottom: 20
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: "700",
        color: "#8E8E93",
        textTransform: "uppercase",
        letterSpacing: 0.5,
        marginBottom: 8
    },
    descriptionText: {
        fontSize: 15,
        color: "#E2E8F0",
        lineHeight: 22
    },
    eventText: {
        fontSize: 15,
        color: "#E2E8F0",
        fontWeight: "600"
    },
    datesRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 20,
        backgroundColor: "#1C1D26",
        padding: 14,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#2B3247"
    },
    dateText: {
        fontSize: 14,
        color: "#ffffff",
        fontWeight: "600",
        marginTop: 2
    },
    stepCard: {
        backgroundColor: "#1C1D26",
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#2B3247"
    },
    stepHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10
    },
    stepNumberBadge: {
        backgroundColor: "#3A86F0",
        width: 24,
        height: 24,
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center"
    },
    stepNumberText: {
        color: "#ffffff",
        fontSize: 12,
        fontWeight: "bold"
    },
    stepDateText: {
        color: "#8E8E93",
        fontSize: 12,
        fontWeight: "600"
    },
    stepDatePlaceholder: {
        color: "#8E8E93",
        fontSize: 12,
        fontStyle: "italic"
    },
    stepWorkText: {
        fontSize: 15,
        fontWeight: "600",
        color: "#ffffff",
        marginBottom: 8
    },
    stepTimeText: {
        fontSize: 13,
        color: "#8E8E93",
        fontWeight: "500"
    },
    noStepsText: {
        color: "#8E8E93",
        fontStyle: "italic",
        fontSize: 14
    },
    closeButton: {
        marginTop: 16,
        backgroundColor: "#3A86F0",
        paddingVertical: 14,
        borderRadius: 16,
        alignItems: "center",
        justifyContent: "center"
    },
    closeButtonText: {
        color: "#ffffff",
        fontWeight: "700",
        fontSize: 16
    }
});
