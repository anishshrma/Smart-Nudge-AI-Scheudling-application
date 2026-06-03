// import { Tabs, usePathname, useRouter } from "expo-router";
// import { Ionicons } from "@expo/vector-icons";
// import {
//   View,
//   Text,
//   Image,
//   ScrollView,
//   TouchableOpacity
// } from "react-native";
// import { LinearGradient } from "expo-linear-gradient";

// // ✅ NAV ITEMS
// const NAV_ITEMS = [
//   { name: "Home", route: "/(tabs)" },
//   { name: "Emails", route: "/emails" },
//   { name: "Tasks", route: "/tasks" },
//   { name: "Schedule", route: "/schedule" },
//   { name: "Notes", route: "/notes" },
//   { name: "Progress", route: "/progress" },
//   { name: "Badges", route: "/badges" },
//   { name: "Assistant", route: "/assistant" },
//   { name: "Profile", route: "/profile" },
//   { name: "About Us", route: "/about" },
// ];

// // ✅ GLOBAL HEADER
// function GlobalHeader() {
//   const router = useRouter();
//   const pathname = usePathname();

//   return (
//     <LinearGradient
//       colors={["#4a6cf7", "#6c8cff"]}
//       style={{
//         paddingTop: 50,
//         paddingBottom: 10,
//         paddingHorizontal: 15,
//         borderBottomLeftRadius: 20,
//         borderBottomRightRadius: 20,
//       }}
//     >
//       {/* TOP ROW */}
//       <View
//         style={{
//           flexDirection: "row",
//           justifyContent: "space-between",
//           alignItems: "center"
//         }}
//       >
//         <Text style={{ color: "#fff", fontSize: 20, fontWeight: "bold" }}>
//           SmartNudge
//         </Text>

//         <View style={{ flexDirection: "row", gap: 12 }}>
//           <Text style={{ fontSize: 18 }}>🔔</Text>
//           <Image
//             source={{ uri: "https://i.pravatar.cc/40" }}
//             style={{ width: 30, height: 30, borderRadius: 15 }}
//           />
//         </View>
//       </View>

//       {/* 🔥 SCROLLABLE NAV */}
//       <ScrollView
//         horizontal
//         showsHorizontalScrollIndicator={false}
//         style={{ marginTop: 12 }}
//       >
//         <View style={{ flexDirection: "row", gap: 10 }}>
//           {NAV_ITEMS.map((item) => {
//             const active =
//               (item.route === "/(tabs)" && pathname === "/(tabs)") ||
//               pathname.startsWith(item.route);

//             return (
//               <TouchableOpacity
//                 key={item.name}
//                 onPress={() => router.push(item.route)}
//                 style={{
//                   paddingVertical: 6,
//                   paddingHorizontal: 14,
//                   borderRadius: 12,
//                   backgroundColor: active
//                     ? "#ffffff"
//                     : "rgba(255,255,255,0.2)"
//                 }}
//               >
//                 <Text
//                   style={{
//                     color: active ? "#4a6cf7" : "#fff",
//                     fontSize: 12,
//                     fontWeight: active ? "bold" : "normal"
//                   }}
//                 >
//                   {item.name}
//                 </Text>
//               </TouchableOpacity>
//             );
//           })}
//         </View>
//       </ScrollView>
//     </LinearGradient>
//   );
// }

// // ✅ MAIN LAYOUT
// export default function TabsLayout() {
//   return (
//     <View style={{ flex: 1 }}>
//       <GlobalHeader />

//       <Tabs
//         screenOptions={{
//           headerShown: false,
//           tabBarStyle: {
//             height: 60,
//             backgroundColor: "#fff",
//             borderTopWidth: 0,
//             elevation: 10,
//           },
//           tabBarActiveTintColor: "#4a6cf7",
//           tabBarInactiveTintColor: "#888"
//         }}
//       >
//         <Tabs.Screen
//           name="index"
//           options={{
//             title: "Home",
//             tabBarIcon: ({ color }) => (
//               <Ionicons name="home" size={22} color={color} />
//             )
//           }}
//         />

//         <Tabs.Screen
//           name="emails"
//           options={{
//             title: "Emails",
//             tabBarIcon: ({ color }) => (
//               <Ionicons name="mail" size={22} color={color} />
//             )
//           }}
//         />

//         <Tabs.Screen
//           name="tasks"
//           options={{
//             title: "Tasks",
//             tabBarIcon: ({ color }) => (
//               <Ionicons name="checkmark-circle" size={22} color={color} />
//             )
//           }}
//         />

//         <Tabs.Screen
//           name="profile"
//           options={{
//             title: "Profile",
//             tabBarIcon: ({ color }) => (
//               <Ionicons name="person" size={22} color={color} />
//             )
//           }}
//         />
//       </Tabs>
//     </View>
//   );
// }

import React, { useState, useEffect } from "react";
import { useTheme } from "../../context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Tabs, usePathname, useRouter } from "expo-router";
import {
  Image,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
  Linking
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import API from "../../services/api";
import { checkAndTriggerDeadlineAlerts } from "../../services/notificationService";

// ✅ NAV ITEMS
const NAV_ITEMS = [
  { name: "Home", route: "/(tabs)" },
  { name: "Emails", route: "/(tabs)/emails" },
  { name: "Tasks", route: "/(tabs)/tasks" },
  { name: "Schedule", route: "/(tabs)/schedule" },
  { name: "Profile", route: "/(tabs)/profile" },
  { name: "About Us", route: "/(tabs)/about" }
];

// ✅ GLOBAL HEADER
function GlobalHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const { theme, toggleTheme, colors } = useTheme();

  const [emails, setEmails] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const fetchNotificationsData = async () => {
    try {
      const [emailsRes, tasksRes] = await Promise.all([
        API.get("/api/emails").catch(() => ({ data: [] })),
        API.get("/api/tasks").catch(() => ({ data: { tasks: [] } }))
      ]);

      const fetchedEmails = Array.isArray(emailsRes?.data) 
        ? emailsRes.data 
        : emailsRes?.data?.emails || [];
      const fetchedTasks = tasksRes?.data?.tasks || [];

      setEmails(fetchedEmails);
      setTasks(fetchedTasks);

      // Trigger local heads-up push notifications for new deadlines
      checkAndTriggerDeadlineAlerts(fetchedEmails, fetchedTasks);
    } catch (err) {
      console.log("Error loading header notifications data:", err);
    }
  };

  useEffect(() => {
    fetchNotificationsData();
    const interval = setInterval(fetchNotificationsData, 30000);
    return () => clearInterval(interval);
  }, []);

  const getNotificationItems = () => {
    const list = [];
    const now = new Date();
    const approachingLimit = 24 * 60 * 60 * 1000; // 24 hours warning

    emails.forEach(e => {
      if (e.status === "completed") return;
      const d = e.deadline ? new Date(e.deadline) : null;
      if (!d || isNaN(d.getTime())) return;

      const isOverdue = d < now;
      const isApproaching = !isOverdue && (d - now) < approachingLimit;

      if (isOverdue || isApproaching) {
        list.push({
          id: `email-${e._id}`,
          type: "email",
          title: e.subject || "Important Email",
          subtitle: e.raw?.company || "SmartNudge AI",
          deadline: d,
          isOverdue,
          applyLink: e.raw?.apply_link || e.raw?.registration_link || null,
          rawItem: e
        });
      }
    });

    tasks.forEach(t => {
      if (t.status === "completed" || t.isDeleted || t.isArchived) return;
      const d = t.deadline ? new Date(t.deadline) : null;
      if (!d || isNaN(d.getTime())) return;

      const isOverdue = d < now;
      const isApproaching = !isOverdue && (d - now) < approachingLimit;

      if (isOverdue || isApproaching) {
        list.push({
          id: `task-${t._id}`,
          type: "task",
          title: t.title || "Pending Task",
          subtitle: t.priority ? `Priority: ${t.priority.toUpperCase()}` : "Task Deadline",
          deadline: d,
          isOverdue,
          rawItem: t
        });
      }
    });

    return list.sort((a, b) => {
      if (a.isOverdue && !b.isOverdue) return -1;
      if (!a.isOverdue && b.isOverdue) return 1;
      return a.deadline - b.deadline;
    });
  };

  const notificationItems = getNotificationItems();
  const notificationCount = notificationItems.length;

  const handleOpenLink = async (url) => {
    try {
      if (!url) return;
      let safeUrl = url.trim();
      if (!safeUrl.startsWith("http://") && !safeUrl.startsWith("https://")) {
        safeUrl = `https://${safeUrl}`;
      }
      await Linking.openURL(safeUrl);
    } catch (err) {
      console.log("Failed to open link:", err);
    }
  };

  return (
    <View
      style={{
        backgroundColor: colors.headerBg,
        paddingTop:
          Platform.OS === "android"
            ? (StatusBar.currentHeight || 0) + 10
            : 50,
        paddingBottom: 12,
        paddingHorizontal: 15,
        borderBottomWidth: 1,
        borderBottomColor: colors.headerBorder,
        zIndex: 9999,
      }}
    >
      {/* TOP ROW */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 10000,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <TouchableOpacity 
            onPress={toggleTheme}
            style={{ 
              width: 32, 
              height: 32, 
              borderRadius: 8, 
              borderWidth: 1, 
              borderColor: colors.border, 
              justifyContent: "center", 
              alignItems: "center",
              backgroundColor: colors.card 
            }}
          >
            <Ionicons 
              name={theme === "dark" ? "sunny-outline" : "moon-outline"} 
              size={18} 
              color={colors.text} 
            />
          </TouchableOpacity>
          <Text
            style={{
              color: colors.text,
              fontSize: 18,
              fontWeight: "bold"
            }}
          >
            Smart Nudge AI Scheduling System
          </Text>
        </View>

        {/* Right side items: Notification bell */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <TouchableOpacity 
            onPress={() => setShowNotifications(!showNotifications)}
            style={{ 
              width: 32, 
              height: 32, 
              borderRadius: 8, 
              borderWidth: 1, 
              borderColor: colors.border, 
              justifyContent: "center", 
              alignItems: "center",
              backgroundColor: colors.card,
              position: "relative",
            }}
          >
            <Ionicons 
              name="notifications-outline" 
              size={18} 
              color={colors.text} 
            />
            {notificationCount > 0 && (
              <View 
                style={{ 
                  position: "absolute",
                  top: -4,
                  right: -4,
                  backgroundColor: "#EF4444",
                  borderRadius: 8,
                  minWidth: 16,
                  height: 16,
                  justifyContent: "center",
                  alignItems: "center",
                  paddingHorizontal: 3,
                }}
              >
                <Text style={{ color: "#fff", fontSize: 9, fontWeight: "bold" }}>
                  {notificationCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* FLOATING NOTIFICATION CENTER DROPDOWN */}
      {showNotifications && (
        <View
          style={{
            position: "absolute",
            top: Platform.OS === "android" ? (StatusBar.currentHeight || 0) + 52 : 92,
            right: 15,
            width: 330,
            maxHeight: 380,
            backgroundColor: colors.card,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: colors.border,
            padding: 15,
            zIndex: 99999,
            shadowColor: "#000",
            shadowOpacity: 0.15,
            shadowRadius: 10,
            shadowOffset: { width: 0, height: 4 },
            elevation: 5,
          }}
        >
          {/* Header */}
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12, borderBottomWidth: 1, borderBottomColor: colors.border, paddingBottom: 8 }}>
            <Text style={{ color: colors.text, fontWeight: "bold", fontSize: 15 }}>Notifications Center</Text>
            <TouchableOpacity onPress={() => setShowNotifications(false)}>
              <Ionicons name="close" size={20} color={colors.mutedText} />
            </TouchableOpacity>
          </View>

          {/* List content */}
          <ScrollView showsVerticalScrollIndicator style={{ flex: 1 }}>
            {notificationItems.length === 0 ? (
              <View style={{ paddingVertical: 30, alignItems: "center" }}>
                <Ionicons name="notifications-off-outline" size={32} color={colors.mutedText} style={{ marginBottom: 8 }} />
                <Text style={{ color: colors.mutedText, fontSize: 13 }}>No pending deadline alerts!</Text>
              </View>
            ) : (
              notificationItems.map(item => (
                <View 
                  key={item.id}
                  style={{
                    backgroundColor: colors.input,
                    borderRadius: 10,
                    padding: 10,
                    marginBottom: 10,
                    borderWidth: 1,
                    borderColor: colors.border,
                  }}
                >
                  {/* Alert Icon & Title */}
                  <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 6 }}>
                    <Ionicons 
                      name={item.type === "email" ? "mail" : "checkmark-circle"} 
                      size={14} 
                      color={item.type === "email" ? "#3A86F0" : "#84CC16"} 
                      style={{ marginRight: 6 }} 
                    />
                    <Text 
                      style={{ 
                        color: colors.text, 
                        fontWeight: "600", 
                        fontSize: 12,
                        flex: 1
                      }} 
                      numberOfLines={1}
                    >
                      {item.title}
                    </Text>
                    {/* Urgency Badge */}
                    <View 
                      style={{
                        backgroundColor: item.isOverdue ? "rgba(239, 68, 68, 0.15)" : "rgba(245, 158, 11, 0.15)",
                        paddingHorizontal: 6,
                        paddingVertical: 2,
                        borderRadius: 6,
                      }}
                    >
                      <Text 
                        style={{ 
                          color: item.isOverdue ? "#EF4444" : "#F59E0B", 
                          fontSize: 9, 
                          fontWeight: "bold" 
                        }}
                      >
                        {item.isOverdue ? "OVERDUE" : "DUE SOON"}
                      </Text>
                    </View>
                  </View>

                  {/* Subtitle */}
                  <Text style={{ color: colors.mutedText, fontSize: 11, marginBottom: 4 }}>
                    {item.subtitle}
                  </Text>

                  {/* Deadline date */}
                  <Text style={{ color: item.isOverdue ? "#EF4444" : colors.mutedText, fontSize: 10, fontWeight: "600", marginBottom: 6 }}>
                    Deadline: {item.deadline.toDateString()}
                  </Text>

                  {/* Action Buttons */}
                  <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 6 }}>
                    {item.type === "email" && item.applyLink ? (
                      <TouchableOpacity 
                        onPress={() => handleOpenLink(item.applyLink)}
                        style={{
                          backgroundColor: "#3A86F0",
                          paddingHorizontal: 8,
                          paddingVertical: 4,
                          borderRadius: 6,
                        }}
                      >
                        <Text style={{ color: "#fff", fontSize: 10, fontWeight: "bold" }}>Apply Now</Text>
                      </TouchableOpacity>
                    ) : null}
                    
                    <TouchableOpacity 
                      onPress={() => {
                        setShowNotifications(false);
                        router.push(item.type === "email" ? "/(tabs)/emails" : "/(tabs)/tasks");
                      }}
                      style={{
                        backgroundColor: colors.card,
                        borderWidth: 1,
                        borderColor: colors.border,
                        paddingHorizontal: 8,
                        paddingVertical: 4,
                        borderRadius: 6,
                      }}
                    >
                      <Text style={{ color: colors.text, fontSize: 10 }}>View Details</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      )}

      {/* 🔥 SCROLLABLE NAV */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginTop: 12 }}
        contentContainerStyle={{
          paddingRight: 20
        }}
      >
        <View
          style={{
            flexDirection: "row"
          }}
        >
          {NAV_ITEMS.map((item, index) => {
            const active =
              item.route === "/(tabs)"
                ? pathname === "/(tabs)" || pathname === "/"
                : pathname.startsWith(item.route);

            return (
              <TouchableOpacity
                key={`${item.name}-${index}`}
                onPress={() =>
                  router.push(item.route as any)
                }
                style={{
                  paddingVertical: 6,
                  paddingHorizontal: 14,
                  borderRadius: 12,
                  backgroundColor: active
                    ? colors.card
                    : colors.headerBg,
                  borderWidth: 1,
                  borderColor: active
                    ? colors.text
                    : colors.border,
                  marginRight: 10
                }}
              >
                <Text
                  style={{
                    color: active ? colors.text : colors.mutedText,
                    fontSize: 12,
                    fontWeight: active
                      ? "bold"
                      : "normal"
                  }}
                >
                  {item.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

// ✅ MAIN LAYOUT
export default function TabsLayout() {
  const { colors } = useTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.headerBg }}>
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <GlobalHeader />

        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarStyle: {
              display: "none"
            },
            tabBarActiveTintColor: "#3A86F0",
            tabBarInactiveTintColor: "#8E8E93"
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: "Home",
              tabBarIcon: ({ color }) => (
                <Ionicons
                  name="home"
                  size={22}
                  color={color}
                />
              )
            }}
          />

          <Tabs.Screen
            name="emails"
            options={{
              title: "Emails",
              tabBarIcon: ({ color }) => (
                <Ionicons
                  name="mail"
                  size={22}
                  color={color}
                />
              )
            }}
          />

          <Tabs.Screen
            name="tasks"
            options={{
              title: "Tasks",
              tabBarIcon: ({ color }) => (
                <Ionicons
                  name="checkmark-circle"
                  size={22}
                  color={color}
                />
              )
            }}
          />

          <Tabs.Screen
            name="profile"
            options={{
              title: "Profile",
              tabBarIcon: ({ color }) => (
                <Ionicons
                  name="person"
                  size={22}
                  color={color}
                />
              )
            }}
          />

          {/* 🔥 HIDE EXTRA ROUTES FROM BOTTOM TABS BUT KEEP NAVIGATION */}
          <Tabs.Screen
            name="about"
            options={{
              href: null
            }}
          />

          <Tabs.Screen
            name="schedule"
            options={{
              href: null
            }}
          />

          {/* Commented out temporary tabs per request */}
          {/*
          <Tabs.Screen
            name="notes"
            options={{
              href: null
            }}
          />

          <Tabs.Screen
            name="progress"
            options={{
              href: null
            }}
          />

          <Tabs.Screen
            name="badges"
            options={{
              href: null
            }}
          />

          <Tabs.Screen
            name="assistant"
            options={{
              href: null
            }}
          />
          */}
        </Tabs>
      </View>
    </SafeAreaView>
  );
}