import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import API from "../../services/api";

export default function AuthScreen() {

  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    college: "",
    rollNo: "",
    branch: "",
    semester: "",
    dob: ""
  });

  // ================= HANDLE INPUT =================
  const handleChange = (key: string, value: string) => {
    setForm((prev) => ({
      ...prev,
      [key]: value
    }));
  };

  // ================= SAFE ALERT =================
  const showMessage = (title: string, message: string) => {
    if (Platform.OS === "web") {
      alert(message);
    } else {
      Alert.alert(title, message);
    }
  };

  // ================= EMAIL VALIDATION =================
  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  // ================= SAVE TOKEN =================
  const saveToken = async (token: string) => {

    // MOBILE
    await AsyncStorage.setItem("token", token);

    // WEB
    if (
      Platform.OS === "web" &&
      typeof window !== "undefined"
    ) {
      localStorage.setItem("token", token);
    }
  };

  // ================= GOOGLE CALLBACK =================
  useEffect(() => {

    const handleGoogleCallback = async () => {

      try {

        // ================= WEB =================
        if (
          Platform.OS === "web" &&
          typeof window !== "undefined"
        ) {

          const url = window.location.href;

          if (url.includes("token=")) {

            const token =
              url.split("token=")[1]
                .split("&")[0];

            if (token) {

              console.log(
                "✅ WEB TOKEN RECEIVED"
              );

              await saveToken(token);

              // CLEAN URL
              window.history.replaceState(
                {},
                document.title,
                "/"
              );

              router.replace("/(tabs)");
            }
          }
        }

        // ================= MOBILE =================
        else {

          const initialUrl =
            await Linking.getInitialURL();

          if (
            initialUrl &&
            initialUrl.includes("token=")
          ) {

            const token =
              initialUrl
                .split("token=")[1]
                .split("&")[0];

            if (token) {

              console.log(
                "✅ MOBILE TOKEN RECEIVED"
              );

              await saveToken(token);

              router.replace("/(tabs)");
            }
          }
        }

      } catch (error) {

        console.log(
          "❌ CALLBACK ERROR:",
          error
        );
      }
    };

    handleGoogleCallback();

    // ================= MOBILE URL LISTENER =================
    const subscription =
      Linking.addEventListener(
        "url",
        async ({ url }) => {

          try {

            if (url.includes("token=")) {

              const token =
                url.split("token=")[1]
                  .split("&")[0];

              if (token) {

                console.log(
                  "✅ DEEP LINK TOKEN RECEIVED"
                );

                await saveToken(token);

                router.replace("/(tabs)");
              }
            }

          } catch (error) {

            console.log(
              "❌ DEEP LINK ERROR:",
              error
            );
          }
        }
      );

    return () => {
      subscription.remove();
    };

  }, []);

  // ================= GOOGLE LOGIN =================
  const handleGoogleLogin = async () => {

    try {

      // ================= WEB + MOBILE SUPPORT =================
      const baseUrl = API.defaults.baseURL;
      const googleURL =
        Platform.OS === "web"
          ? `${baseUrl}/auth/google/login?platform=web`
          : `${baseUrl}/auth/google/login`;

      console.log(
        "🚀 GOOGLE LOGIN URL:",
        googleURL
      );

      // ================= WEB =================
      if (
        Platform.OS === "web" &&
        typeof window !== "undefined"
      ) {

        window.open(
          googleURL,
          "_self"
        );
      }

      // ================= MOBILE =================
      else {

        await Linking.openURL(
          googleURL
        );
      }

    } catch (error) {

      console.log(
        "❌ GOOGLE LOGIN ERROR:",
        error
      );

      showMessage(
        "Error",
        "Google login failed"
      );
    }
  };

  // ================= LOGIN =================
  const handleLogin = async () => {

    try {

      if (
        !form.email.trim() ||
        !form.password.trim()
      ) {

        showMessage(
          "Validation Error",
          "Email and password are required"
        );

        return;
      }

      if (!validateEmail(form.email)) {

        showMessage(
          "Validation Error",
          "Enter valid email"
        );

        return;
      }

      setLoading(true);

      const res = await API.post(
        "/api/auth/login",
        {
          email:
            form.email
              .trim()
              .toLowerCase(),

          password:
            form.password
        }
      );

      const token = res.data.token;

      if (!token) {
        throw new Error("Token missing");
      }

      // SAVE TOKEN
      await saveToken(token);

      // SAVE USER
      if (res.data.user) {

        await AsyncStorage.setItem(
          "user",
          JSON.stringify(res.data.user)
        );
      }

      showMessage(
        "Success",
        "Login successful ✅"
      );

      // 🔥 ONLY NAVIGATE
      router.replace("/(tabs)");

    } catch (err: any) {

      console.log(
        "❌ LOGIN ERROR:",
        err?.response?.data || err.message
      );

      showMessage(
        "Login Failed",
        err?.response?.data?.message ||
        "Login failed"
      );

    } finally {

      setLoading(false);
    }
  };

  // ================= SIGNUP =================
  const handleSignup = async () => {

    try {

      if (!form.name.trim()) {

        showMessage(
          "Validation Error",
          "Name is required"
        );

        return;
      }

      if (!form.email.trim()) {

        showMessage(
          "Validation Error",
          "Email is required"
        );

        return;
      }

      if (!validateEmail(form.email)) {

        showMessage(
          "Validation Error",
          "Enter valid email"
        );

        return;
      }

      if (
        !form.password.trim() ||
        form.password.length < 6
      ) {

        showMessage(
          "Validation Error",
          "Password must be at least 6 characters"
        );

        return;
      }

      setLoading(true);

      const res = await API.post(
        "/api/auth/signup",
        {
          ...form,
          email:
            form.email
              .trim()
              .toLowerCase()
        }
      );

      if (res.data.token) {

        await saveToken(
          res.data.token
        );
      }

      if (res.data.user) {

        await AsyncStorage.setItem(
          "user",
          JSON.stringify(res.data.user)
        );
      }

      showMessage(
        "Success",
        "Signup successful, please login"
      );

      setIsLogin(true);

    } catch (err: any) {

      console.log(
        "❌ SIGNUP ERROR:",
        err?.response?.data || err.message
      );

      showMessage(
        "Signup Failed",
        err?.response?.data?.message ||
        "Signup failed"
      );

    } finally {

      setLoading(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >

      <Text style={styles.logo}>
        SmartNudge
      </Text>

      <View style={styles.card}>

        {/* TOGGLE */}
        <View style={styles.toggle}>

          <TouchableOpacity
            onPress={() => setIsLogin(true)}
          >
            <Text
              style={
                isLogin
                  ? styles.activeTab
                  : styles.tab
              }
            >
              Login
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setIsLogin(false)}
          >
            <Text
              style={
                !isLogin
                  ? styles.activeTab
                  : styles.tab
              }
            >
              Sign Up
            </Text>
          </TouchableOpacity>

        </View>

        {/* LOGIN */}
        {isLogin ? (
          <>

            <TextInput
              placeholder="Email"
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={form.email}
              onChangeText={(v) =>
                handleChange("email", v)
              }
            />

            <TextInput
              placeholder="Password"
              secureTextEntry
              style={styles.input}
              autoCapitalize="none"
              value={form.password}
              onChangeText={(v) =>
                handleChange("password", v)
              }
            />

            <TouchableOpacity
              style={styles.btn}
              onPress={handleLogin}
              disabled={loading}
            >

              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.btnText}>
                  Login
                </Text>
              )}

            </TouchableOpacity>

            {/* GOOGLE BUTTON */}
            <TouchableOpacity
              style={styles.googleBtn}
              onPress={handleGoogleLogin}
            >

              <Text style={styles.googleText}>
                Continue with Google
              </Text>

            </TouchableOpacity>

          </>
        ) : (
          <>

            <TextInput
              placeholder="Name"
              style={styles.input}
              value={form.name}
              onChangeText={(v) =>
                handleChange("name", v)
              }
            />

            <TextInput
              placeholder="Email"
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={form.email}
              onChangeText={(v) =>
                handleChange("email", v)
              }
            />

            <TextInput
              placeholder="Password"
              secureTextEntry
              style={styles.input}
              value={form.password}
              onChangeText={(v) =>
                handleChange("password", v)
              }
            />

            <TextInput
              placeholder="Phone"
              style={styles.input}
              keyboardType="phone-pad"
              value={form.phone}
              onChangeText={(v) =>
                handleChange("phone", v)
              }
            />

            <TextInput
              placeholder="College"
              style={styles.input}
              value={form.college}
              onChangeText={(v) =>
                handleChange("college", v)
              }
            />

            <TextInput
              placeholder="Roll No"
              style={styles.input}
              value={form.rollNo}
              onChangeText={(v) =>
                handleChange("rollNo", v)
              }
            />

            <TextInput
              placeholder="Branch"
              style={styles.input}
              value={form.branch}
              onChangeText={(v) =>
                handleChange("branch", v)
              }
            />

            <TextInput
              placeholder="Semester"
              style={styles.input}
              keyboardType="numeric"
              value={form.semester}
              onChangeText={(v) =>
                handleChange("semester", v)
              }
            />

            <TextInput
              placeholder="DOB"
              style={styles.input}
              value={form.dob}
              onChangeText={(v) =>
                handleChange("dob", v)
              }
            />

            <TouchableOpacity
              style={styles.btn}
              onPress={handleSignup}
              disabled={loading}
            >

              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.btnText}>
                  Signup
                </Text>
              )}

            </TouchableOpacity>

          </>
        )}

      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  container: {
    flexGrow: 1,
    backgroundColor: "#5c7cff",
    justifyContent: "center",
    alignItems: "center",
    padding: 20
  },

  logo: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 25
  },

  card: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#fff",
    borderRadius: 25,
    padding: 25
  },

  toggle: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20
  },

  tab: {
    color: "#999"
  },

  activeTab: {
    color: "#5c7cff",
    fontWeight: "bold"
  },

  input: {
    backgroundColor: "#f1f5f9",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12
  },

  btn: {
    backgroundColor: "#5c7cff",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 5
  },

  btnText: {
    color: "#fff",
    fontWeight: "bold"
  },

  googleBtn: {
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd"
  },

  googleText: {
    color: "#333",
    fontWeight: "600"
  }
});