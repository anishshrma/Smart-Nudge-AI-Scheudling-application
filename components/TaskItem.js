// import { View, Text, TouchableOpacity } from "react-native";

// export default function TaskItem({
//     task,
//     onToggle,
//     onDelete,
//     onRestore,
//     onFavorite,
//     onArchive,
//     onUnarchive,
//     onOpen,
//     onEdit
// }) {

//     return (
//         <TouchableOpacity
//             onPress={() => onOpen(task)}
//             style={{
//                 backgroundColor: "#fff",
//                 padding: 14,
//                 marginBottom: 10,
//                 borderRadius: 12,
//                 elevation: 2
//             }}
//         >

//             {/* HEADER */}
//             <View style={{ flexDirection: "row", alignItems: "center" }}>

//                 {/* CHECKBOX */}
//                 <TouchableOpacity
//                     onPress={(e) => {
//                         e.stopPropagation();
//                         onToggle(task);
//                     }}
//                     style={{
//                         width: 22,
//                         height: 22,
//                         borderWidth: 2,
//                         borderColor: "#4f6ef7",
//                         marginRight: 10,
//                         borderRadius: 4,
//                         backgroundColor:
//                             task.status === "completed" ? "#4f6ef7" : "#fff"
//                     }}
//                 />

//                 {/* TITLE */}
//                 <Text style={{
//                     flex: 1,
//                     fontSize: 15,
//                     textDecorationLine:
//                         task.status === "completed" ? "line-through" : "none"
//                 }}>
//                     {task.title}
//                 </Text>

//                 {/* FAVORITE */}
//                 <TouchableOpacity
//                     onPress={(e) => {
//                         e.stopPropagation();
//                         onFavorite(task);
//                     }}
//                 >
//                     <Text style={{
//                         fontSize: 20,
//                         color: task.isFavorite ? "gold" : "#bbb"
//                     }}>
//                         ★
//                     </Text>
//                 </TouchableOpacity>

//             </View>

//             {/* DEADLINE */}
//             {task.deadline && (
//                 <Text style={{ color: "#888", marginTop: 5 }}>
//                     Due: {new Date(task.deadline).toDateString()}
//                 </Text>
//             )}

//             {/* ACTIONS */}
//             <View style={{
//                 flexDirection: "row",
//                 justifyContent: "space-between",
//                 marginTop: 10
//             }}>

//                 <TouchableOpacity
//                     onPress={(e) => {
//                         e.stopPropagation();
//                         onEdit(task);
//                     }}
//                 >
//                     <Text style={{ color: "#4f6ef7" }}>✏️ Edit</Text>
//                 </TouchableOpacity>

//                 {/* ARCHIVE / RESTORE */}
//                 {task.isArchived ? (
//                     <TouchableOpacity
//                         onPress={(e) => {
//                             e.stopPropagation();
//                             onUnarchive(task._id);
//                         }}
//                     >
//                         <Text style={{ color: "green" }}>↩ Undo</Text>
//                     </TouchableOpacity>
//                 ) : (
//                     <TouchableOpacity
//                         onPress={(e) => {
//                             e.stopPropagation();
//                             onArchive(task._id);
//                         }}
//                     >
//                         <Text>📦</Text>
//                     </TouchableOpacity>
//                 )}

//                 {/* DELETE / RESTORE */}
//                 {task.isDeleted ? (
//                     <TouchableOpacity
//                         onPress={(e) => {
//                             e.stopPropagation();
//                             onRestore(task._id);
//                         }}
//                     >
//                         <Text style={{ color: "green" }}>↩ Restore</Text>
//                     </TouchableOpacity>
//                 ) : (
//                     <TouchableOpacity
//                         onPress={(e) => {
//                             e.stopPropagation();
//                             onDelete(task._id);
//                         }}
//                     >
//                         <Text style={{ color: "red", fontSize: 18 }}>🗑</Text>
//                     </TouchableOpacity>
//                 )}

//             </View>

//         </TouchableOpacity>
//     );
// }

import { Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../context/ThemeContext";

export default function TaskItem({
    task,
    onToggle,
    onDelete,
    onRestore,
    onFavorite,
    onArchive,
    onUnarchive,
    onOpen,
    onEdit
}) {
    const { colors } = useTheme();
    // =========================
    // 🔥 SAFE TASK FALLBACK
    // =========================
    const safeTask = task || {};

    // =========================
    // 📅 SAFE DEADLINE
    // =========================
    const formatDeadline = (deadline) => {
        if (!deadline) return "";

        const d = new Date(deadline);

        if (isNaN(d.getTime())) return "";

        return d.toDateString();
    };

    return (
        <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onOpen?.(safeTask)}
            style={{
                backgroundColor: colors.card,
                padding: 14,
                marginBottom: 10,
                borderRadius: 12,
                overflow: "hidden",
                borderWidth: 1,
                borderColor: colors.border,

                // ANDROID
                elevation: 2,

                // IOS
                shadowColor: "#000",
                shadowOpacity: 0.1,
                shadowRadius: 6,
                shadowOffset: {
                    width: 0,
                    height: 2
                }
            }}
        >

            {/* HEADER */}
            <View
                style={{
                    flexDirection: "row",
                    alignItems: "center"
                }}
            >

                {/* CHECKBOX */}
                <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() =>
                        onToggle?.(safeTask)
                    }
                    style={{
                        width: 22,
                        height: 22,
                        borderWidth: 2,
                        borderColor: "#3A86F0",
                        marginRight: 10,
                        borderRadius: 4,
                        justifyContent: "center",
                        alignItems: "center",
                        backgroundColor:
                            safeTask.status ===
                                "completed"
                                ? "#3A86F0"
                                : colors.card
                    }}
                >
                    {safeTask.status ===
                        "completed" && (
                            <Text
                                style={{
                                    color: "#fff",
                                    fontSize: 12,
                                    fontWeight: "bold"
                                }}
                            >
                                ✓
                            </Text>
                        )}
                </TouchableOpacity>

                {/* TITLE */}
                <Text
                    numberOfLines={2}
                    style={{
                        flex: 1,
                        fontSize: 15,
                        color: safeTask.status === "completed" ? colors.mutedText : colors.text,
                        textDecorationLine:
                            safeTask.status ===
                                "completed"
                                ? "line-through"
                                : "none"
                    }}
                >
                    {safeTask.title ||
                        "Untitled Task"}
                </Text>

                {/* FAVORITE */}
                <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() =>
                        onFavorite?.(safeTask)
                    }
                    style={{
                        marginLeft: 8
                    }}
                >
                    <Text
                        style={{
                            fontSize: 20,
                            color:
                                safeTask.isFavorite
                                    ? "gold"
                                    : colors.mutedText
                        }}
                    >
                        ★
                    </Text>
                </TouchableOpacity>

            </View>

            {/* DEADLINE */}
            {!!safeTask.deadline &&
                !!formatDeadline(
                    safeTask.deadline
                ) && (
                    <Text
                        numberOfLines={1}
                        style={{
                            color: colors.mutedText,
                            marginTop: 5,
                            fontSize: 12
                        }}
                    >
                        Due:{" "}
                        {formatDeadline(
                            safeTask.deadline
                        )}
                    </Text>
                )}

            {/* ACTIONS */}
            <View
                style={{
                    flexDirection: "row",
                    justifyContent:
                        "space-between",
                    alignItems: "center",
                    marginTop: 10
                }}
            >

                {/* EDIT */}
                <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() =>
                        onEdit?.(safeTask)
                    }
                >
                    <Text
                        style={{
                            color: "#3A86F0"
                        }}
                    >
                        ✏️ Edit
                    </Text>
                </TouchableOpacity>

                {/* ARCHIVE / UNARCHIVE */}
                {safeTask.isArchived ? (
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() =>
                            onUnarchive?.(
                                safeTask._id
                            )
                        }
                    >
                        <Text
                            style={{
                                color: "#2EBD59"
                            }}
                        >
                            ↩ Undo
                        </Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() =>
                            onArchive?.(
                                safeTask._id
                            )
                        }
                    >
                        <Text style={{ color: "#8E8E93" }}>📦</Text>
                    </TouchableOpacity>
                )}

                {/* DELETE / RESTORE */}
                {safeTask.isDeleted ? (
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() =>
                            onRestore?.(
                                safeTask._id
                            )
                        }
                    >
                        <Text
                            style={{
                                color: "#2EBD59"
                            }}
                        >
                            ↩ Restore
                        </Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() =>
                            onDelete?.(
                                safeTask._id
                            )
                        }
                    >
                        <Text
                            style={{
                                color: "#FF4B4B",
                                fontSize: 18
                            }}
                        >
                            🗑
                        </Text>
                    </TouchableOpacity>
                )}

            </View>

        </TouchableOpacity>
    );
}