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
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// ✅ NAV ITEMS
const NAV_ITEMS = [
  { name: "Home", route: "/(tabs)" },
  { name: "Emails", route: "/(tabs)/emails" },
  { name: "Tasks", route: "/(tabs)/tasks" },
  { name: "Schedule", route: "/(tabs)/schedule" },
  // { name: "Notes", route: "/(tabs)/notes" },
  // { name: "Progress", route: "/(tabs)/progress" },
  // { name: "Badges", route: "/(tabs)/badges" },
  // { name: "Assistant", route: "/(tabs)/assistant" },
  { name: "Profile", route: "/(tabs)/profile" },
  { name: "About Us", route: "/(tabs)/about" }
];

// ✅ GLOBAL HEADER
function GlobalHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const { theme, toggleTheme, colors } = useTheme();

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
        borderBottomColor: colors.headerBorder
      }}
    >
      {/* TOP ROW */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center"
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
      </View>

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