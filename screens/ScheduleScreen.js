import React, { useState, useEffect } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import API from "@/services/api";
import ScheduleDetailModal from "../components/ScheduleDetailModal";
import { useTheme } from "../context/ThemeContext";

let DateTimePicker = null;
if (Platform.OS !== "web") {
    DateTimePicker = require("@react-native-community/datetimepicker").default;
}

const categories = [
    "Placement", "Internship", "Assignment", "Exam", "Course", "Seminar", "Project", "Events"
];

export default function ScheduleScreen() {
    const { colors, theme } = useTheme();
    // Top level view mode: "list", "manual" (create), "smart", "edit"
    const [viewMode, setViewMode] = useState("list");
    
    // Schedules List State
    const [schedules, setSchedules] = useState([]);
    const [listLoading, setListLoading] = useState(false);
    
    // Form State
    const [editingId, setEditingId] = useState(null);
    const [title, setTitle] = useState("");
    const [desc, setDesc] = useState("");
    const [event, setEvent] = useState("");
    const [customNotes, setCustomNotes] = useState("");
    const [startDate, setStartDate] = useState(new Date());
    const [endDate, setEndDate] = useState(new Date());
    const [showStartPicker, setShowStartPicker] = useState(false);
    const [showEndPicker, setShowEndPicker] = useState(false);
    const [category, setCategory] = useState("General");
    const [customCategory, setCustomCategory] = useState("");
    const [priority, setPriority] = useState("Medium");
    const [steps, setSteps] = useState([
        { date: "", sh: "04", sm: "00", sap: "PM", eh: "05", em: "00", eap: "PM", work: "" }
    ]);

    const [uploadedDoc, setUploadedDoc] = useState(null);
    const [uploadedImage, setUploadedImage] = useState(null);
    const [loading, setLoading] = useState(false);

    // Detail Modal State
    const [selectedSchedule, setSelectedSchedule] = useState(null);
    const [showDetail, setShowDetail] = useState(false);

    const showMessage = (title, msg) => {
        if (Platform.OS === "web") {
            alert(msg);
        } else {
            Alert.alert(title, msg);
        }
    };

    const formatDate = (date) => {
        if (!date || isNaN(new Date(date).getTime())) return "";
        return new Date(date).toISOString().split("T")[0];
    };

    const fetchSchedules = async () => {
        try {
            setListLoading(true);
            const res = await API.get("/schedule");
            if (res.data && res.data.schedules) {
                setSchedules(res.data.schedules);
            }
        } catch (err) {
            console.log("Fetch Schedules Error", err);
        } finally {
            setListLoading(false);
        }
    };

    useEffect(() => {
        if (viewMode === "list") {
            fetchSchedules();
        }
    }, [viewMode]);

    const handleEdit = (sched) => {
        setEditingId(sched._id);
        setTitle(sched.title || "");
        setDesc(sched.description || "");
        setEvent(sched.event || "");
        setCategory(sched.category || "General");
        setCustomCategory(sched.customCategory || "");
        setPriority(sched.priority || "Medium");
        setStartDate(sched.startDate ? new Date(sched.startDate) : new Date());
        setEndDate(sched.endDate ? new Date(sched.endDate) : new Date());
        setSteps(sched.steps && sched.steps.length > 0 ? sched.steps : [{ date: "", sh: "04", sm: "00", sap: "PM", eh: "05", em: "00", eap: "PM", work: "" }]);
        setViewMode("edit");
    };

    const handleView = (sched) => {
        setSelectedSchedule(sched);
        setShowDetail(true);
    };

    const handleDelete = async (id) => {
        if (Platform.OS !== 'web') {
            Alert.alert("Confirm Delete", "Are you sure you want to delete this schedule?", [
                { text: "Cancel", style: "cancel" },
                { text: "Delete", style: "destructive", onPress: () => confirmDelete(id) }
            ]);
        } else {
            if (window.confirm("Are you sure you want to delete this schedule?")) {
                confirmDelete(id);
            }
        }
    };

    const confirmDelete = async (id) => {
        try {
            await API.delete(`/schedule/${id}`);
            fetchSchedules();
        } catch (err) {
            console.log("Delete error", err);
            showMessage("Error", "Failed to delete schedule");
        }
    };

    const resetForm = () => {
        setEditingId(null);
        setTitle("");
        setDesc("");
        setEvent("");
        setCustomNotes("");
        setStartDate(new Date());
        setEndDate(new Date());
        setCategory("General");
        setCustomCategory("");
        setPriority("Medium");
        setSteps([{ date: "", sh: "04", sm: "00", sap: "PM", eh: "05", em: "00", eap: "PM", work: "" }]);
        setUploadedDoc(null);
        setUploadedImage(null);
    };

    const pickDoc = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({ type: "*/*", copyToCacheDirectory: true });
            if (!result.canceled) {
                setUploadedDoc(result.assets[0]);
                showMessage("Success", "Document selected successfully");
            }
        } catch (err) {
            console.log(err);
            showMessage("Error", "Document selection failed");
        }
    };

    const pickImage = async () => {
        try {
            const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (!permission.granted) {
                showMessage("Permission Denied", "Gallery permission required");
                return;
            }
            const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 1 });
            if (!result.canceled) {
                setUploadedImage(result.assets[0]);
                showMessage("Success", "Image selected successfully");
            }
        } catch (err) {
            console.log(err);
            showMessage("Error", "Image selection failed");
        }
    };

    const addStep = () => {
        setSteps([...steps, { date: "", sh: "04", sm: "00", sap: "PM", eh: "05", em: "00", eap: "PM", work: "" }]);
    };

    const removeStep = (index) => {
        const updated = [...steps];
        updated.splice(index, 1);
        setSteps(updated);
    };

    const updateStep = (index, field, value) => {
        const updated = [...steps];
        updated[index][field] = value;
        setSteps(updated);
    };

    const analyzeSchedule = async () => {
        try {
            setLoading(true);
            const formData = new FormData();
            if (uploadedDoc) {
                if (Platform.OS === "web") {
                    const response = await fetch(uploadedDoc.uri);
                    const blob = await response.blob();
                    formData.append("document", blob, uploadedDoc.name || "document.pdf");
                } else {
                    formData.append("document", { uri: uploadedDoc.uri, type: uploadedDoc.mimeType || "application/pdf", name: uploadedDoc.name });
                }
            }
            if (uploadedImage) {
                if (Platform.OS === "web") {
                    const response = await fetch(uploadedImage.uri);
                    const blob = await response.blob();
                    formData.append("image", blob, "schedule.jpg");
                } else {
                    formData.append("image", { uri: uploadedImage.uri, type: "image/jpeg", name: "schedule.jpg" });
                }
            }
            formData.append("event", event);
            formData.append("notes", customNotes);
 
            const response = await API.post("/schedule/analyze", formData, { headers: { "Content-Type": "multipart/form-data" } });
            const data = response.data;
            setViewMode("manual");
            setTitle(data.title || "");
            setDesc(data.description || "");
            setCategory(data.category || "Exam");
            setPriority(data.priority || "Medium");
            if (data.steps) setSteps(data.steps);
            showMessage("AI Schedule Generated", "Review and edit your schedule");
        } catch (err) {
            console.log(err);
            showMessage("Error", "AI schedule generation failed");
        } finally {
            setLoading(false);
        }
    };

    const saveSchedule = async () => {
        try {
            if (!title.trim()) {
                showMessage("Validation", "Schedule title required");
                return;
            }

            const payload = { title, description: desc, event, category, customCategory, priority, startDate, endDate, steps };

            if (viewMode === "edit" && editingId) {
                await API.put(`/schedule/${editingId}`, payload);
                showMessage("Success", "Schedule updated successfully");
            } else {
                await API.post("/schedule", payload);
                showMessage("Success", "Schedule created successfully");
            }

            setViewMode("list");
        } catch (err) {
            console.log(err);
            showMessage("Error", "Schedule save failed");
        }
    };

    return (
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1, backgroundColor: colors.background }}>
            <ScrollView style={{ flex: 1, padding: 20, backgroundColor: colors.background }}>
                
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 15 }}>
                    <Text style={{ fontSize: 28, fontWeight: "bold", color: colors.text }}>
                        {viewMode === "list" ? "Schedules" : (viewMode === "edit" ? "Edit Schedule" : "Create Schedule")}
                    </Text>
                    
                    {viewMode === "list" ? (
                        <TouchableOpacity style={[styles.button, { marginTop: 0, padding: 10 }]} onPress={() => { resetForm(); setViewMode("manual"); }}>
                            <Text style={{ color: "#fff" }}>+ New</Text>
                        </TouchableOpacity>
                    ) : (
                        <TouchableOpacity onPress={() => setViewMode("list")}>
                            <Text style={{ color: "#3A86F0", fontSize: 16 }}>Cancel</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {viewMode === "list" && (
                    <View>
                        {listLoading ? (
                            <ActivityIndicator size="large" color="#3A86F0" style={{ marginTop: 50 }} />
                        ) : schedules.length === 0 ? (
                            <Text style={{ textAlign: "center", marginTop: 50, color: colors.mutedText }}>No schedules found. Create one!</Text>
                        ) : (
                            schedules.map(sched => (
                                <View key={sched._id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                                    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                        <TouchableOpacity onPress={() => handleView(sched)} style={{ flex: 1, marginRight: 15 }}>
                                            <Text style={{ fontSize: 18, fontWeight: "bold", color: colors.text }}>{sched.title}</Text>
                                            {sched.description ? <Text style={{ color: colors.mutedText, marginTop: 5 }}>{sched.description}</Text> : null}
                                            <View style={{ flexDirection: "row", marginTop: 10, gap: 10 }}>
                                                <Text style={{ fontSize: 12, color: colors.mutedText, backgroundColor: colors.input, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>{sched.category}</Text>
                                                <Text style={{ fontSize: 12, color: colors.mutedText, backgroundColor: colors.input, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>Priority: {sched.priority}</Text>
                                            </View>
                                        </TouchableOpacity>
                                        <View style={{ justifyContent: "space-around" }}>
                                            <TouchableOpacity onPress={() => handleEdit(sched)} style={{ backgroundColor: colors.input, padding: 8, borderRadius: 8, marginBottom: 5, alignItems: "center" }}>
                                                <Text style={{ color: "#3A86F0" }}>Edit</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity onPress={() => handleDelete(sched._id)} style={{ backgroundColor: theme === "dark" ? "#3B1E2B" : "#FEE2E2", padding: 8, borderRadius: 8, alignItems: "center" }}>
                                                <Text style={{ color: "#FF4B4B" }}>Delete</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                </View>
                            ))
                        )}
                    </View>
                )}

                {(viewMode === "manual" || viewMode === "smart" || viewMode === "edit") && (
                    <View style={{ flexDirection: "row", marginBottom: 20 }}>
                        <TouchableOpacity style={[styles.tab, { backgroundColor: colors.card, borderColor: colors.border }, (viewMode === "manual" || viewMode === "edit") && styles.activeTab]} onPress={() => setViewMode(viewMode === "edit" ? "edit" : "manual")}>
                            <Text style={{ color: (viewMode === "manual" || viewMode === "edit") ? "#fff" : colors.mutedText }}>Manual</Text>
                        </TouchableOpacity>
                        {viewMode !== "edit" && (
                            <TouchableOpacity style={[styles.tab, { backgroundColor: colors.card, borderColor: colors.border }, viewMode === "smart" && styles.activeTab]} onPress={() => setViewMode("smart")}>
                                <Text style={{ color: viewMode === "smart" ? "#fff" : colors.mutedText }}>Smart</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}

                {viewMode === "smart" && (
                    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <Text style={[styles.heading, { color: colors.text }]}>Smart Scheduling</Text>
                        <TouchableOpacity style={[styles.upload, { backgroundColor: colors.input, borderColor: colors.border }]} onPress={pickDoc}>
                            <Text style={{ color: colors.text }}>📄 Upload Document</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.upload, { backgroundColor: colors.input, borderColor: colors.border }]} onPress={pickImage}>
                            <Text style={{ color: colors.text }}>🖼 Upload Image</Text>
                        </TouchableOpacity>
                        <TextInput placeholder="Any Event / Function" placeholderTextColor={colors.mutedText} style={[styles.input, { backgroundColor: colors.input, borderColor: colors.border, color: colors.text }]} value={event} onChangeText={setEvent} />
                        <TextInput 
                            placeholder="Specific Needs / Custom Notes (e.g. Study only Unit 1 and 2, exam on May 30)" 
                            placeholderTextColor={colors.mutedText} 
                            style={[styles.input, { height: 80, textAlignVertical: "top", backgroundColor: colors.input, borderColor: colors.border, color: colors.text }]} 
                            value={customNotes} 
                            onChangeText={setCustomNotes} 
                            multiline
                            numberOfLines={3}
                        />
                        <TouchableOpacity style={styles.button} onPress={analyzeSchedule}>
                            {loading ? <ActivityIndicator color="#fff" /> : <Text style={{ color: "#fff" }}>⚡ Analyze & Fill Form</Text>}
                        </TouchableOpacity>
                    </View>
                )}

                {(viewMode === "manual" || viewMode === "edit") && (
                    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <TextInput placeholder="Schedule Title" placeholderTextColor={colors.mutedText} style={[styles.input, { backgroundColor: colors.input, borderColor: colors.border, color: colors.text }]} value={title} onChangeText={setTitle} />
                        <TextInput placeholder="Description" placeholderTextColor={colors.mutedText} style={[styles.input, { backgroundColor: colors.input, borderColor: colors.border, color: colors.text }]} value={desc} onChangeText={setDesc} />

                        <Text style={[styles.label, { color: colors.text }]}>Start Date</Text>
                        {Platform.OS === "web" ? (
                            <input
                                type="date"
                                style={{
                                    padding: 12, backgroundColor: colors.input, borderRadius: 12, marginBottom: 10,
                                    color: colors.text, border: `1px solid ${colors.border}`, outline: "none", fontFamily: "inherit", fontSize: 14, width: "100%", boxSizing: "border-box"
                                }}
                                defaultValue={formatDate(startDate)}
                                onChange={(e) => {
                                    if (e.target.value) {
                                        const d = new Date(e.target.value);
                                        if (!isNaN(d.getTime())) setStartDate(d);
                                    }
                                }}
                            />
                        ) : (
                            <TouchableOpacity style={[styles.input, { backgroundColor: colors.input, borderColor: colors.border }]} onPress={() => setShowStartPicker(true)}>
                                <Text style={{ color: colors.text }}>{formatDate(startDate)}</Text>
                            </TouchableOpacity>
                        )}

                        <Text style={[styles.label, { color: colors.text }]}>End Date</Text>
                        {Platform.OS === "web" ? (
                            <input
                                type="date"
                                style={{
                                    padding: 12, backgroundColor: colors.input, borderRadius: 12, marginBottom: 10,
                                    color: colors.text, border: `1px solid ${colors.border}`, outline: "none", fontFamily: "inherit", fontSize: 14, width: "100%", boxSizing: "border-box"
                                }}
                                defaultValue={formatDate(endDate)}
                                onChange={(e) => {
                                    if (e.target.value) {
                                        const d = new Date(e.target.value);
                                        if (!isNaN(d.getTime())) setEndDate(d);
                                    }
                                }}
                            />
                        ) : (
                            <TouchableOpacity style={[styles.input, { backgroundColor: colors.input, borderColor: colors.border }]} onPress={() => setShowEndPicker(true)}>
                                <Text style={{ color: colors.text }}>{formatDate(endDate)}</Text>
                            </TouchableOpacity>
                        )}

                        {DateTimePicker && showStartPicker && (
                            <DateTimePicker value={startDate} mode="date" display="default" onChange={(e, d) => { setShowStartPicker(false); if (d) setStartDate(d); }} />
                        )}
                        {DateTimePicker && showEndPicker && (
                            <DateTimePicker value={endDate} mode="date" display="default" onChange={(e, d) => { setShowEndPicker(false); if (d) setEndDate(d); }} />
                        )}

                        <Text style={[styles.label, { color: colors.text }]}>Category</Text>
                        <View style={styles.row}>
                            {categories.map((c) => (
                                <TouchableOpacity key={c} style={[styles.chip, { backgroundColor: colors.input, borderColor: colors.border }, category === c && styles.activeChip]} onPress={() => setCategory(c)}>
                                    <Text style={{ color: category === c ? "#fff" : colors.mutedText }}>{c}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        <TextInput placeholder="Custom Category" placeholderTextColor={colors.mutedText} style={[styles.input, { backgroundColor: colors.input, borderColor: colors.border, color: colors.text }]} value={customCategory} onChangeText={setCustomCategory} />

                        <Text style={[styles.label, { color: colors.text }]}>Priority</Text>
                        <View style={styles.row}>
                            {["Low", "Medium", "High"].map((p) => (
                                <TouchableOpacity key={p} style={[styles.pill, { backgroundColor: colors.input, borderColor: colors.border }, priority === p && styles.activePill]} onPress={() => setPriority(p)}>
                                    <Text style={{ color: priority === p ? "#fff" : colors.mutedText }}>{p}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <TextInput placeholder="Event / Function" placeholderTextColor={colors.mutedText} style={[styles.input, { backgroundColor: colors.input, borderColor: colors.border, color: colors.text }]} value={event} onChangeText={setEvent} />

                        <Text style={[styles.label, { color: colors.text }]}>Task Breakdown</Text>
                        {steps.map((step, index) => (
                            <View key={index} style={[styles.stepBox, { backgroundColor: colors.input, borderColor: colors.border }]}>
                                <Text style={{ fontWeight: "bold", marginBottom: 10, color: colors.text }}>Step {index + 1}</Text>
                                <TextInput placeholder="Date" placeholderTextColor={colors.mutedText} style={[styles.inputStep, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]} value={step.date} onChangeText={(text) => updateStep(index, "date", text)} />
                                <View style={styles.row}>
                                    <TextInput style={[styles.time, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]} value={step.sh} onChangeText={(text) => updateStep(index, "sh", text)} />
                                    <TextInput style={[styles.time, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]} value={step.sm} onChangeText={(text) => updateStep(index, "sm", text)} />
                                    <TextInput style={[styles.ampm, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]} value={step.ampm || step.sap} onChangeText={(text) => updateStep(index, "sap", text)} />
                                    <Text style={{ marginHorizontal: 10, color: colors.mutedText }}>TO</Text>
                                    <TextInput style={[styles.time, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]} value={step.eh} onChangeText={(text) => updateStep(index, "eh", text)} />
                                    <TextInput style={[styles.time, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]} value={step.em} onChangeText={(text) => updateStep(index, "em", text)} />
                                    <TextInput style={[styles.ampm, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]} value={step.eap} onChangeText={(text) => updateStep(index, "eap", text)} />
                                </View>
                                <TextInput placeholder="Work to do" placeholderTextColor={colors.mutedText} style={[styles.inputStep, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]} value={step.work} onChangeText={(text) => updateStep(index, "work", text)} />
                                {step.questions && step.questions.length > 0 && (
                                    <View style={{ marginTop: 8, padding: 12, backgroundColor: colors.background, borderRadius: 10, borderWidth: 1, borderColor: colors.border, marginBottom: 8 }}>
                                        <Text style={{ fontWeight: "bold", fontSize: 13, color: colors.text, marginBottom: 6 }}>🎯 Target Study Questions:</Text>
                                        {step.questions.map((q, qIdx) => (
                                            <Text key={qIdx} style={{ fontSize: 12, color: colors.mutedText, marginTop: 4, lineHeight: 16 }}>• {q}</Text>
                                        ))}
                                    </View>
                                )}
                                <TouchableOpacity onPress={() => removeStep(index)}>
                                    <Text style={{ color: "#FF4B4B", marginTop: 5 }}>Remove Step</Text>
                                </TouchableOpacity>
                            </View>
                        ))}

                        <TouchableOpacity onPress={addStep}>
                            <Text style={{ fontSize: 18, color: "#3A86F0", marginVertical: 10 }}>+ Add Step</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.button} onPress={saveSchedule}>
                            <Text style={{ color: "#fff" }}>{viewMode === "edit" ? "Update Schedule" : "Save Schedule"}</Text>
                        </TouchableOpacity>
                    </View>
                )}
                
                {/* Pad the bottom for scrolling */}
                <View style={{ height: 100 }} />
            </ScrollView>

            <ScheduleDetailModal
                visible={showDetail}
                schedule={selectedSchedule}
                onClose={() => {
                    setShowDetail(false);
                    setSelectedSchedule(null);
                }}
            />
        </KeyboardAvoidingView>
    );
}

const styles = {
    tab: { flex: 1, padding: 12, borderRadius: 12, alignItems: "center", marginRight: 10, borderWidth: 1 },
    activeTab: { backgroundColor: "#3A86F0", borderColor: "#3A86F0" },
    card: { padding: 20, borderRadius: 20, borderWidth: 1, marginBottom: 20 },
    heading: { fontSize: 20, fontWeight: "bold", marginBottom: 15 },
    upload: { padding: 15, borderRadius: 12, marginBottom: 10, borderWidth: 1 },
    input: { padding: 12, borderRadius: 12, marginBottom: 10, borderWidth: 1 },
    inputStep: { padding: 12, borderRadius: 12, marginBottom: 10, borderWidth: 1 },
    label: { marginTop: 10, fontWeight: "bold", marginBottom: 5 },
    row: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", marginVertical: 10 },
    chip: { padding: 10, borderRadius: 20, marginRight: 8, marginBottom: 8, borderWidth: 1 },
    activeChip: { backgroundColor: "#3A86F0", borderColor: "#3A86F0" },
    pill: { padding: 12, borderRadius: 20, marginRight: 10, borderWidth: 1 },
    activePill: { backgroundColor: "#3A86F0", borderColor: "#3A86F0" },
    stepBox: { padding: 15, borderRadius: 15, marginBottom: 15, borderWidth: 1 },
    time: { width: 55, padding: 10, borderRadius: 10, marginRight: 5, textAlign: "center", borderWidth: 1 },
    ampm: { width: 70, padding: 10, borderRadius: 10, textAlign: "center", borderWidth: 1 },
    button: { backgroundColor: "#3A86F0", padding: 15, borderRadius: 15, alignItems: "center", marginTop: 10 }
};