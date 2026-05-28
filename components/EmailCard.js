// import { View, Text, TouchableOpacity, Linking } from "react-native";

// export default function EmailCard({
//   email,
//   selected,
//   onSelect,
// }) {
//   const data = email.raw || {};

//   // =========================
//   // 🎨 CATEGORY COLOR
//   // =========================
//   const getTagColor = (category) => {
//     switch (category?.toLowerCase()) {
//       case "internship": return "#fde68a";
//       case "assignment": return "#fca5a5";
//       case "event":
//       case "seminar": return "#c4b5fd";
//       case "placement": return "#93c5fd";
//       case "exam": return "#fcd34d";
//       case "course": return "#6ee7b7";
//       case "project": return "#a5b4fc";
//       default: return "#d1fae5";
//     }
//   };

//   // =========================
//   // 🎨 PRIORITY COLOR
//   // =========================
//   const getPriorityColor = (priority) => {
//     switch (priority) {
//       case "high": return "#ef4444";
//       case "medium": return "#f59e0b";
//       default: return "#10b981";
//     }
//   };

//   // =========================
//   // ⏱ TIME FORMAT (LIKE IMAGE)
//   // =========================
//   const formatTime = (date) => {
//     if (!date) return "";

//     const d = new Date(date);
//     const now = new Date();

//     const diff = (now - d) / (1000 * 60);

//     if (diff < 60) return `${Math.floor(diff)} mins ago`;
//     if (diff < 1440) return `${Math.floor(diff / 60)} hrs ago`;

//     return d.toDateString();
//   };

//   return (
//     <View style={[
//       styles.card,
//       selected && { borderWidth: 2, borderColor: "#5c7cff" }
//     ]}>

//       {/* 🔥 TOP ROW */}
//       <View style={styles.topRow}>

//         {/* CHECKBOX */}
//         <TouchableOpacity onPress={onSelect}>
//           <Text style={{ fontSize: 18 }}>
//             {selected ? "☑️" : "⬜"}
//           </Text>
//         </TouchableOpacity>

//         {/* MAIN CONTENT */}
//         <View style={{ flex: 1, marginLeft: 10 }}>

//           <View style={styles.rowBetween}>
//             <Text style={styles.title} numberOfLines={1}>
//               {data.company || data.title || email.subject}
//             </Text>

//             <Text style={styles.time}>
//               {formatTime(email.createdAt)}
//             </Text>
//           </View>

//           <Text style={styles.subtitle} numberOfLines={1}>
//             {data.role || data.description || email.summary}
//           </Text>

//           {/* DEADLINE */}
//           {email.deadline && (
//             <Text style={styles.deadline}>
//               Deadline: {new Date(email.deadline).toDateString()}
//             </Text>
//           )}
//         </View>

//         {/* IMPORTANT STAR */}
//         {email.isImportant && (
//           <Text style={{ marginLeft: 5 }}>⭐</Text>
//         )}
//       </View>

//       {/* 🔥 FOOTER */}
//       <View style={styles.footer}>

//         <Text style={styles.sender}>
//           {data.company || "SmartNudge"}
//         </Text>

//         <View style={{ flexDirection: "row", gap: 6 }}>

//           {/* CATEGORY */}
//           <View style={[
//             styles.tag,
//             { backgroundColor: getTagColor(email.category) }
//           ]}>
//             <Text style={styles.tagText}>
//               {email.category}
//             </Text>
//           </View>

//           {/* PRIORITY */}
//           <View style={[
//             styles.tag,
//             { backgroundColor: getPriorityColor(email.priority) }
//           ]}>
//             <Text style={{ color: "#fff", fontSize: 10 }}>
//               {email.priority}
//             </Text>
//           </View>

//         </View>
//       </View>

//       {/* STATUS */}
//       <Text style={{
//         marginTop: 5,
//         fontSize: 11,
//         color:
//           email.status === "completed"
//             ? "#10b981"
//             : email.status === "overdue"
//               ? "#ef4444"
//               : "#64748b"
//       }}>
//         {email.status || "pending"}
//       </Text>

//       {/* ACTION BUTTONS */}
//       <View style={styles.actions}>
//         {data.apply_link && <Btn text="Apply" url={data.apply_link} />}
//         {data.registration_link && <Btn text="Register" url={data.registration_link} />}
//       </View>

//     </View>
//   );
// }

// function Btn({ text, url }) {
//   return (
//     <TouchableOpacity
//       onPress={() => Linking.openURL(url)}
//       style={styles.btn}
//     >
//       <Text style={{ color: "#fff", fontSize: 10 }}>
//         {text}
//       </Text>
//     </TouchableOpacity>
//   );
// }

// // =========================
// // 🎨 STYLES
// // =========================
// const styles = {
//   card: {
//     backgroundColor: "#fff",
//     padding: 12,
//     marginVertical: 8,
//     borderRadius: 14,
//     shadowColor: "#000",
//     shadowOpacity: 0.05,
//     shadowRadius: 8,
//     elevation: 2,
//   },

//   topRow: {
//     flexDirection: "row",
//     alignItems: "center"
//   },

//   rowBetween: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center"
//   },

//   title: {
//     fontWeight: "600",
//     fontSize: 14,
//     color: "#0f172a",
//     flex: 1,
//     marginRight: 8
//   },

//   subtitle: {
//     fontSize: 12,
//     color: "#475569",
//     marginTop: 2,
//   },

//   deadline: {
//     fontSize: 11,
//     color: "#ef4444",
//     marginTop: 2,
//   },

//   sender: {
//     fontSize: 11,
//     color: "#64748b",
//   },

//   time: {
//     fontSize: 10,
//     color: "#94a3b8",
//   },

//   footer: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginTop: 6
//   },

//   tag: {
//     paddingHorizontal: 8,
//     paddingVertical: 3,
//     borderRadius: 8,
//   },

//   tagText: {
//     fontSize: 10,
//   },

//   actions: {
//     flexDirection: "row",
//     marginTop: 8,
//     gap: 8,
//   },

//   btn: {
//     backgroundColor: "#5c7cff",
//     paddingVertical: 5,
//     paddingHorizontal: 10,
//     borderRadius: 6,
//   },
// };

import {
  Alert,
  Linking,
  Platform,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";

export default function EmailCard({
  email,
  selected,
  onSelect,
  onPress,
}) {
  const { colors } = useTheme();
  // =========================
  // 🔥 SAFE FALLBACKS
  // =========================
  const safeEmail = email || {};
  const data = safeEmail.raw || {};

  // =========================
  // 🎨 CATEGORY COLOR
  // =========================
  const getTagColor = (category) => {
    switch (category?.toLowerCase()) {
      case "internship":
        return "#D97706"; // Amber

      case "assignment":
        return "#DC2626"; // Red

      case "event":
      case "seminar":
        return "#7C3AED"; // Purple

      case "placement":
        return "#2563EB"; // Blue

      case "exam":
        return "#D97706"; // Amber

      case "course":
        return "#059669"; // Green

      case "project":
        return "#4F46E5"; // Indigo

      default:
        return "#475569"; // Slate
    }
  };

  // =========================
  // 🎨 PRIORITY COLOR
  // =========================
  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case "high":
        return "#EF4444";

      case "medium":
        return "#F59E0B";

      default:
        return "#10B981";
    }
  };

  // =========================
  // ⏱ SAFE TIME FORMAT
  // =========================
  const formatTime = (date) => {
    if (!date) return "";

    const d = new Date(date);

    // 🔥 INVALID DATE SAFE
    if (isNaN(d.getTime())) return "";

    const now = new Date();

    const diff = (now - d) / (1000 * 60);

    if (diff < 1) return "Just now";

    if (diff < 60) {
      return `${Math.floor(diff)} mins ago`;
    }

    if (diff < 1440) {
      return `${Math.floor(diff / 60)} hrs ago`;
    }

    return d.toDateString();
  };

  // =========================
  // 📅 SAFE DEADLINE FORMAT
  // =========================
  const formatDeadline = (date) => {
    if (!date) return "";

    const d = new Date(date);

    if (isNaN(d.getTime())) return "";

    return d.toDateString();
  };

  // =========================
  // 🌐 SAFE URL VALIDATION
  // =========================
  const openSafeURL = async (url) => {
    try {
      if (!url || typeof url !== "string") {
        showMessage("Invalid link");
        return;
      }

      let safeUrl = url.trim();

      // Add protocol if missing
      if (
        !safeUrl.startsWith("http://") &&
        !safeUrl.startsWith("https://")
      ) {
        safeUrl = `https://${safeUrl}`;
      }

      const supported =
        await Linking.canOpenURL(safeUrl);

      if (!supported) {
        showMessage("Cannot open this link");
        return;
      }

      await Linking.openURL(safeUrl);

    } catch (error) {
      console.log("URL OPEN ERROR:", error);
      showMessage("Failed to open link");
    }
  };

  // =========================
  // 📢 SAFE ALERT
  // =========================
  const showMessage = (msg) => {
    if (Platform.OS === "web") {
      alert(msg);
    } else {
      Alert.alert("SmartNudge", msg);
    }
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border
        },
        selected && {
          borderWidth: 2,
          borderColor: "#3A86F0"
        }
      ]}
    >

      {/* 🔥 TOP ROW */}
      <View style={styles.topRow}>

        {/* CHECKBOX */}
        <TouchableOpacity
          onPress={onSelect}
          activeOpacity={0.7}
          style={styles.checkboxContainer}
        >
          {selected ? (
            <View style={styles.checkboxChecked}>
              <Ionicons name="checkmark" size={12} color="#121214" />
            </View>
          ) : (
            <View style={[styles.checkboxUnchecked, { borderColor: colors.border }]} />
          )}
        </TouchableOpacity>

        {/* MAIN CONTENT */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onPress}
          style={{
            flex: 1,
            marginLeft: 10
          }}
        >

          <View style={styles.rowBetween}>
            <Text
              style={[styles.title, { color: colors.text }]}
              numberOfLines={1}
            >
              {data.company ||
                data.title ||
                safeEmail.subject ||
                "No Subject"}
            </Text>

            <Text style={[styles.time, { color: colors.mutedText }]}>
              {formatTime(
                safeEmail.createdAt
              )}
            </Text>
          </View>

          <Text
            style={[styles.subtitle, { color: colors.mutedText }]}
            numberOfLines={1}
          >
            {data.role ||
              data.description ||
              safeEmail.summary ||
              "No summary available"}
          </Text>

          {/* DEADLINE */}
          {!!safeEmail.deadline && (
            <Text
              style={styles.deadline}
              numberOfLines={1}
            >
              Deadline:{" "}
              {formatDeadline(
                safeEmail.deadline
              )}
            </Text>
          )}

        </TouchableOpacity>

        {/* IMPORTANT STAR */}
        {!!safeEmail.isImportant && (
          <Text
            style={{
              marginLeft: 8,
              fontSize: 16
            }}
          >
            ⭐
          </Text>
        )}

      </View>

      {/* 🔥 FOOTER */}
      <View style={styles.footer}>

        <Text style={[styles.sender, { color: colors.mutedText }]}>
          {data.company ||
            "SmartNudge AI"}
        </Text>

        {/* 🔥 ANDROID SAFE (NO GAP) */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center"
          }}
        >

          {/* CATEGORY */}
          <View
            style={[
              styles.tag,
              {
                backgroundColor:
                  getTagColor(
                    safeEmail.category
                  ),
                marginRight: 6
              }
            ]}
          >
            <Text style={styles.tagText}>
              {safeEmail.category ||
                "General"}
            </Text>
          </View>

          {/* PRIORITY */}
          <View
            style={[
              styles.tag,
              {
                backgroundColor:
                  getPriorityColor(
                    safeEmail.priority
                  )
              }
            ]}
          >
            <Text
              style={{
                color: "#fff",
                fontSize: 10,
                fontWeight: "600"
              }}
            >
              {safeEmail.priority ||
                "low"}
            </Text>
          </View>

        </View>
      </View>

      {/* STATUS */}
      <Text
        style={{
          marginTop: 6,
          fontSize: 11,
          fontWeight: "600",
          color:
            safeEmail.status ===
              "completed"
              ? "#10B981"
              : safeEmail.status ===
                "overdue"
                ? "#EF4444"
                : colors.mutedText
        }}
      >
        {safeEmail.status ||
          "pending"}
      </Text>

      {/* ACTION BUTTONS */}
      <View style={styles.actions}>

        {!!data.apply_link && (
          <Btn
            text="Apply"
            url={data.apply_link}
            onOpen={openSafeURL}
          />
        )}

        {!!data.registration_link && (
          <Btn
            text="Register"
            url={data.registration_link}
            onOpen={openSafeURL}
          />
        )}

      </View>

    </View>
  );
}

// =========================
// 🔥 BUTTON COMPONENT
// =========================
function Btn({
  text,
  url,
  onOpen
}) {
  return (
    <TouchableOpacity
      onPress={() =>
        onOpen(url)
      }
      activeOpacity={0.7}
      style={styles.btn}
    >
      <Text
        style={{
          color: "#fff",
          fontSize: 10,
          fontWeight: "bold"
        }}
      >
        {text}
      </Text>
    </TouchableOpacity>
  );
}

// =========================
// 🎨 STYLES
// =========================
const styles = {
  card: {
    padding: 16,
    marginVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",

    // ANDROID
    elevation: 2,

    // IOS
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 4
    }
  },

  topRow: {
    flexDirection: "row",
    alignItems: "center"
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent:
      "space-between",
    alignItems: "center"
  },

  checkboxContainer: {
    marginRight: 10,
    justifyContent: "center",
    alignItems: "center"
  },
  checkboxChecked: {
    width: 20,
    height: 20,
    borderRadius: 6,
    backgroundColor: "#84CC16", // Lime green (beautiful mockup color)
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxUnchecked: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    backgroundColor: "transparent",
  },

  title: {
    fontWeight: "700",
    fontSize: 14,
    flex: 1,
    marginRight: 8
  },

  subtitle: {
    fontSize: 12,
    marginTop: 4
  },

  deadline: {
    fontSize: 11,
    color: "#EF4444", // Red alert
    marginTop: 4,
    fontWeight: "600"
  },

  sender: {
    fontSize: 11,
    fontWeight: "500"
  },

  time: {
    fontSize: 10
  },

  footer: {
    flexDirection: "row",
    justifyContent:
      "space-between",
    marginTop: 10,
    alignItems: "center"
  },

  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6
  },

  tagText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#FFFFFF"
  },

  actions: {
    flexDirection: "row",
    marginTop: 12
  },

  btn: {
    backgroundColor: "#3A86F0",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginRight: 8
  }
};