// import {
//     View,
//     Text,
//     StyleSheet,
//     ScrollView,
//     Image
// } from "react-native";

// export default function About() {
//     return (
//         <ScrollView style={styles.container}>

//             {/* TITLE */}
//             <Text style={styles.title}>About Us</Text>

//             {/* HERO */}
//             <View style={styles.hero}>
//                 <Image
//                     source={require("../../assets/rocket-bg.png")}
//                     style={styles.heroImg}
//                 />
//             </View>

//             {/* DESCRIPTION */}
//             <View style={styles.card}>
//                 <Text style={styles.cardTitle}>App Description</Text>

//                 <Text style={styles.desc}>
//                     SmartNudge is an AI-powered productivity platform designed for students and professionals.

//                     {"\n\n"}
//                     It helps manage emails, tasks, schedules, and academic workload efficiently.
//                     Using AI insights, it improves productivity and reduces stress.
//                 </Text>
//             </View>

//             {/* FEATURES */}
//             <View style={styles.card}>
//                 <Text style={styles.cardTitle}>Features</Text>

//                 <Text style={styles.item}>📧 Email Classification</Text>
//                 <Text style={styles.item}>🧠 Intelligent Notes</Text>
//                 <Text style={styles.item}>📅 Smart Scheduling</Text>
//                 <Text style={styles.item}>📊 AI Analytics</Text>
//             </View>

//             {/* TECH STACK */}
//             <View style={styles.card}>
//                 <Text style={styles.cardTitle}>Tech Stack</Text>

//                 <Text style={styles.item}>⚡ Node.js Backend</Text>
//                 <Text style={styles.item}>🍃 MongoDB</Text>
//                 <Text style={styles.item}>📧 Gmail API</Text>
//                 <Text style={styles.item}>🤖 Machine Learning</Text>
//             </View>

//             {/* FOOTER */}
//             <Text style={styles.footer}>
//                 Developed by Shivam Sharma 🚀
//             </Text>

//         </ScrollView>
//     );
// }

// const styles = StyleSheet.create({
//     container: {
//         flex: 1,
//         backgroundColor: "#eef2ff"
//     },

//     title: {
//         textAlign: "center",
//         fontSize: 22,
//         fontWeight: "bold",
//         marginVertical: 12
//     },

//     hero: {
//         margin: 12,
//         borderRadius: 20,
//         overflow: "hidden"
//     },

//     heroImg: {
//         width: "100%",
//         height: 180,
//         resizeMode: "contain"
//     },

//     card: {
//         backgroundColor: "#fff",
//         margin: 12,
//         padding: 16,
//         borderRadius: 20,
//         elevation: 5
//     },

//     cardTitle: {
//         fontSize: 16,
//         fontWeight: "bold",
//         marginBottom: 10
//     },

//     desc: {
//         color: "#555",
//         lineHeight: 20
//     },

//     item: {
//         marginTop: 8,
//         fontSize: 14
//     },

//     footer: {
//         textAlign: "center",
//         marginVertical: 20,
//         color: "#777"
//     }
// });

import {
    Image,
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    View
} from "react-native";
import { useTheme } from "../../context/ThemeContext";

export default function About() {
    const { colors } = useTheme();

    return (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.headerBg }]}>
            <ScrollView
                style={[styles.container, { backgroundColor: colors.background }]}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >

                {/* TITLE */}
                <Text style={[styles.title, { color: colors.text }]}>About Us</Text>

                {/* HERO */}
                <View style={[styles.hero, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Image
                        source={require("../../assets/rocket-bg.png")}
                        style={styles.heroImg}
                        resizeMode="contain"
                        defaultSource={require("../../assets/images/icon.png")}
                    />
                </View>

                {/* DESCRIPTION */}
                <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Text style={[styles.cardTitle, { color: colors.text }]}>
                        App Description
                    </Text>

                    <Text style={[styles.desc, { color: colors.mutedText }]}>
                        SmartNudge is an AI-powered productivity
                        platform designed for students and
                        professionals.

                        {"\n\n"}

                        It helps manage emails, tasks, schedules,
                        and academic workload efficiently.
                        Using AI insights, it improves
                        productivity and reduces stress.
                    </Text>
                </View>

                {/* FEATURES */}
                <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Text style={[styles.cardTitle, { color: colors.text }]}>
                        Features
                    </Text>

                    <Text style={[styles.item, { color: colors.text }]}>
                        📧 Email Classification
                    </Text>

                    <Text style={[styles.item, { color: colors.text }]}>
                        🧠 Intelligent Notes
                    </Text>

                    <Text style={[styles.item, { color: colors.text }]}>
                        📅 Smart Scheduling
                    </Text>

                    <Text style={[styles.item, { color: colors.text }]}>
                        📊 AI Analytics
                    </Text>
                </View>

                {/* TECH STACK */}
                <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Text style={[styles.cardTitle, { color: colors.text }]}>
                        Tech Stack
                    </Text>

                    <Text style={[styles.item, { color: colors.text }]}>
                        ⚡ Node.js Backend
                    </Text>

                    <Text style={[styles.item, { color: colors.text }]}>
                        🍃 MongoDB
                    </Text>

                    <Text style={[styles.item, { color: colors.text }]}>
                        📧 Gmail API
                    </Text>

                    <Text style={[styles.item, { color: colors.text }]}>
                        🤖 Machine Learning
                    </Text>
                </View>

                {/* FOOTER */}
                <Text style={[styles.footer, { color: colors.mutedText }]}>
                    Developed by Shivam Sharma 🚀
                </Text>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#121214",
        paddingTop:
            Platform.OS === "android"
                ? StatusBar.currentHeight || 0
                : 0
    },

    container: {
        flex: 1,
        backgroundColor: "#121214"
    },

    scrollContent: {
        paddingBottom: 30
    },

    title: {
        textAlign: "center",
        fontSize: 22,
        fontWeight: "bold",
        marginVertical: 12,
        color: "#ffffff"
    },

    hero: {
        marginHorizontal: 12,
        marginVertical: 8,
        borderRadius: 20,
        overflow: "hidden",
        backgroundColor: "#171821",
        borderWidth: 1,
        borderColor: "#232530",
        elevation: 4
    },

    heroImg: {
        width: "100%",
        height: 180
    },

    card: {
        backgroundColor: "#171821",
        marginHorizontal: 12,
        marginVertical: 8,
        padding: 16,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: "#232530",
        elevation: 5,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2
        },
        shadowOpacity: 0.1,
        shadowRadius: 4
    },

    cardTitle: {
        fontSize: 16,
        fontWeight: "bold",
        marginBottom: 10,
        color: "#ffffff"
    },

    desc: {
        color: "#8E8E93",
        lineHeight: 22,
        fontSize: 14
    },

    item: {
        marginTop: 8,
        fontSize: 14,
        color: "#ffffff"
    },

    footer: {
        textAlign: "center",
        marginVertical: 20,
        color: "#8E8E93",
        fontSize: 14,
        paddingHorizontal: 10
    }
});