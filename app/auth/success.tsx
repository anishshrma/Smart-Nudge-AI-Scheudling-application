// // import { useEffect } from "react";
// // import { router } from "expo-router";
// // import API from "../../services/api";
// // import { View, ActivityIndicator } from "react-native";

// // export default function Success() {

// //     useEffect(() => {

// //         // 🔥 trigger email fetch (no userId)
// //         API.get(`/api/auth/google/fetch`)
// //             .catch(() => { });

// //         setTimeout(() => {
// //             router.replace("/(tabs)");
// //         }, 300);

// //     }, []);

// //     return (
// //         <View style={{
// //             flex: 1,
// //             justifyContent: "center",
// //             alignItems: "center",
// //             backgroundColor: "#0f172a"
// //         }}>
// //             <ActivityIndicator size="large" color="white" />
// //         </View>
// //     );
// // }

// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { router } from "expo-router";
// import { useEffect } from "react";
// import {
//     ActivityIndicator,
//     Platform,
//     View
// } from "react-native";
// import API from "../../services/api";

// export default function Success() {
//     useEffect(() => {
//         const handleSuccess = async () => {
//             try {
//                 // 🔥 GOOGLE CALLBACK TOKEN HANDLING (WEB)
//                 if (
//                     Platform.OS === "web" &&
//                     typeof window !== "undefined"
//                 ) {
//                     const url = window.location.href;

//                     if (url.includes("token=")) {
//                         const token = url
//                             .split("token=")[1]
//                             .split("&")[0];

//                         if (token) {
//                             await AsyncStorage.setItem(
//                                 "token",
//                                 token
//                             );

//                             localStorage.setItem(
//                                 "token",
//                                 token
//                             );
//                         }
//                     }
//                 }

//                 // 🔥 FETCH EMAILS AFTER GOOGLE AUTH
//                 await API.get("/api/auth/google/fetch");

//             } catch (error) {
//                 console.log(
//                     "GOOGLE SUCCESS ERROR:",
//                     error
//                 );
//             }

//             // 🔥 SAFE DELAY FOR BOTH WEB + ANDROID
//             setTimeout(() => {
//                 router.replace("/(tabs)");
//             }, 800);
//         };

//         handleSuccess();
//     }, []);

//     return (
//         <View
//             style={{
//                 flex: 1,
//                 justifyContent: "center",
//                 alignItems: "center",
//                 backgroundColor: "#0f172a"
//             }}
//         >
//             <ActivityIndicator
//                 size="large"
//                 color="white"
//             />
//         </View>
//     );
// }

import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import { useEffect } from "react";
import {
    ActivityIndicator,
    Platform,
    View
} from "react-native";

import API from "../../services/api";

export default function Success() {

    useEffect(() => {

        const handleSuccess = async () => {

            try {

                let token: string | null = null;

                // =========================
                // WEB TOKEN HANDLING
                // =========================
                if (
                    Platform.OS === "web" &&
                    typeof window !== "undefined"
                ) {

                    const url = window.location.href;

                    console.log("🌐 WEB URL:", url);

                    if (url.includes("token=")) {

                        token = url
                            .split("token=")[1]
                            .split("&")[0];

                        console.log("✅ WEB TOKEN FOUND");
                    }
                }

                // =========================
                // MOBILE TOKEN HANDLING
                // =========================
                else {

                    const url =
                        await Linking.getInitialURL();

                    console.log("📱 MOBILE URL:", url);

                    if (
                        url &&
                        url.includes("token=")
                    ) {

                        token = url
                            .split("token=")[1]
                            .split("&")[0];

                        console.log("✅ MOBILE TOKEN FOUND");
                    }
                }

                // =========================
                // SAVE TOKEN
                // =========================
                if (token) {

                    await AsyncStorage.setItem(
                        "token",
                        token
                    );

                    // WEB LOCAL STORAGE
                    if (
                        Platform.OS === "web" &&
                        typeof window !== "undefined"
                    ) {

                        localStorage.setItem(
                            "token",
                            token
                        );
                    }

                    console.log("✅ TOKEN SAVED");

                    // =========================
                    // FETCH EMAILS
                    // =========================
                    try {

                        await API.get(
                            "/api/auth/google/fetch",
                            {
                                headers: {
                                    Authorization:
                                        `Bearer ${token}`
                                }
                            }
                        );

                        console.log(
                            "✅ EMAIL FETCH SUCCESS"
                        );

                    } catch (fetchError) {

                        console.log(
                            "⚠️ EMAIL FETCH FAILED:",
                            fetchError
                        );
                    }
                }

            } catch (error) {

                console.log(
                    "❌ SUCCESS SCREEN ERROR:",
                    error
                );
            }

            // =========================
            // REDIRECT TO APP
            // =========================
            setTimeout(() => {

                router.replace("/(tabs)");

            }, 1200);
        };

        handleSuccess();

    }, []);

    return (
        <View
            style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: "#0f172a"
            }}
        >
            <ActivityIndicator
                size="large"
                color="white"
            />
        </View>
    );
}