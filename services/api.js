// // import AsyncStorage from "@react-native-async-storage/async-storage";
// // import axios from "axios";

// // const API = axios.create({
// // baseURL: process.env.EXPO_PUBLIC_API_URL || "https://smartnudge-k4rg.onrender.com",
// //   timeout: 30000,
// // });

// // // 🔥 ATTACH TOKEN AUTOMATICALLY
// // API.interceptors.request.use(async (config) => {
// //   const token = await AsyncStorage.getItem("token");

// //   if (token) {
// //     config.headers.Authorization = `Bearer ${token}`;
// //   }

// //   return config;
// // });

// // export default API;

// import AsyncStorage from "@react-native-async-storage/async-storage";
// import axios from "axios";
// import { Platform } from "react-native";

// const BASE_URL =
//   (
//     process.env.EXPO_PUBLIC_API_URL ||
//     "https://smartnudge-k4rg.onrender.com"
//   ).replace(/\/$/, "");

// const API = axios.create({
//   baseURL: BASE_URL,
//   timeout: 30000,
// });

// // =========================
// // 🔥 GET TOKEN SAFE
// // =========================
// const getToken = async () => {
//   try {
//     // WEB
//     if (
//       Platform.OS === "web" &&
//       typeof window !== "undefined"
//     ) {
//       return localStorage.getItem("token");
//     }

//     // MOBILE
//     return await AsyncStorage.getItem("token");

//   } catch (error) {
//     console.log(
//       "TOKEN READ ERROR:",
//       error
//     );

//     return null;
//   }
// };

// // =========================
// // 🔥 REQUEST INTERCEPTOR
// // =========================
// API.interceptors.request.use(
//   async (config) => {
//     const token =
//       await getToken();

//     config.headers =
//       config.headers || {};

//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }

//     return config;
//   },

//   (error) =>
//     Promise.reject(
//       error
//     )
// );

// // =========================
// // 🔥 RESPONSE INTERCEPTOR
// // =========================
// API.interceptors.response.use(
//   (response) =>
//     response,

//   async (error) => {
//     if (
//       error.response
//         ?.status ===
//       401
//     ) {
//       try {
//         if (
//           Platform.OS ===
//           "web" &&
//           typeof window !==
//           "undefined"
//         ) {
//           localStorage.removeItem(
//             "token"
//           );
//         } else {
//           await AsyncStorage.removeItem(
//             "token"
//           );
//         }
//       } catch (
//       storageError
//       ) {
//         console.log(
//           "TOKEN REMOVE ERROR:",
//           storageError
//         );
//       }
//     }

//     return Promise.reject(
//       error
//     );
//   }
// );

// export default API;


import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { Platform } from "react-native";

let BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL ||
  "https://ai-scheduling-system.onrender.com/api"
).replace(/\/$/, "");

// 🔥 WEB-DEVELOPMENT SMART REWRITE:
// If running on web inside localhost, automatically rewrite any local network IP addresses to "localhost".
// This ensures web developers never get connection refused if their Wi-Fi IP changes!
if (
  Platform.OS === "web" &&
  typeof window !== "undefined"
) {
  if (window.location.hostname === "localhost") {
    BASE_URL = BASE_URL.replace(/(?:\d{1,3}\.){3}\d{1,3}/, "localhost");
  }
}

const API = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
});

const getToken = async () => {
  try {

    if (
      Platform.OS === "web" &&
      typeof window !== "undefined"
    ) {
      return localStorage.getItem("token");
    }

    return await AsyncStorage.getItem("token");

  } catch (error) {

    console.log(
      "TOKEN READ ERROR:",
      error
    );

    return null;
  }
};

API.interceptors.request.use(
  async (config) => {

    const token =
      await getToken();

    config.headers =
      config.headers || {};

    if (token) {
      config.headers.Authorization =
        `Bearer ${token}`;
    }

    // Prevent double /api prefix that causes 404 errors on some endpoints
    if (config.url && config.url.startsWith("/api/")) {
      config.url = config.url.replace(/^\/api/, "");
    }

    return config;
  },

  (error) =>
    Promise.reject(error)
);

API.interceptors.response.use(

  (response) =>
    response,

  async (error) => {

    if (
      error.response?.status === 401
    ) {

      try {

        if (
          Platform.OS === "web" &&
          typeof window !== "undefined"
        ) {

          localStorage.removeItem(
            "token"
          );

        } else {

          await AsyncStorage.removeItem(
            "token"
          );
        }

      } catch (storageError) {

        console.log(
          "TOKEN REMOVE ERROR:",
          storageError
        );
      }
    }

    return Promise.reject(error);
  }
);

export default API;