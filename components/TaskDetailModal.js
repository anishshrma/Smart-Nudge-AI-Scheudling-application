import { View, Text, Modal, TouchableOpacity, ScrollView } from "react-native";
import { useTheme } from "../context/ThemeContext";

export default function TaskDetailModal({ visible, task, onClose }) {
    const { colors } = useTheme();

    if (!task) return null;

    return (
        <Modal visible={visible} transparent animationType="fade">
            <View style={{
                flex: 1,
                backgroundColor: "rgba(0,0,0,0.5)",
                justifyContent: "center"
            }}>
                <View style={{
                    backgroundColor: colors.card,
                    margin: 20,
                    borderRadius: 16,
                    padding: 20,
                    maxHeight: "80%",
                    borderWidth: 1,
                    borderColor: colors.border
                }}>

                    <ScrollView>

                        <Text style={{
                            fontSize: 20,
                            fontWeight: "bold",
                            marginBottom: 10,
                            color: colors.text
                        }}>
                            {task.title}
                        </Text>

                        <Text style={{ marginBottom: 10, color: colors.text }}>
                            {task.description || "No description provided"}
                        </Text>

                        <Text style={[label, { color: colors.text }]}>Category:</Text>
                        <Text style={[value, { color: colors.mutedText }]}>{task.category || "N/A"}</Text>

                        <Text style={[label, { color: colors.text }]}>Priority:</Text>
                        <Text style={[value, { color: colors.mutedText }]}>{task.priority}</Text>

                        <Text style={[label, { color: colors.text }]}>Deadline:</Text>
                        <Text style={[value, { color: colors.mutedText }]}>
                            {task.deadline
                                ? new Date(task.deadline).toDateString()
                                : "No deadline"}
                        </Text>

                        <Text style={[label, { color: colors.text }]}>Status:</Text>
                        <Text style={[value, { color: colors.mutedText }]}>{task.status}</Text>

                    </ScrollView>

                    <TouchableOpacity
                        onPress={onClose}
                        style={{
                            marginTop: 20,
                            backgroundColor: "#3A86F0",
                            padding: 12,
                            borderRadius: 10
                        }}
                    >
                        <Text style={{
                            color: "#fff",
                            textAlign: "center",
                            fontWeight: "600"
                        }}>
                            Close
                        </Text>
                    </TouchableOpacity>

                </View>
            </View>
        </Modal>
    );
}

const label = {
    fontWeight: "600",
    marginTop: 10
};

const value = {
    color: "#555"
};