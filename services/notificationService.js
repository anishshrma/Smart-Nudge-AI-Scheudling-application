import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

// Configure notifications handler for foreground display on mobile
if (Platform.OS !== "web") {
    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowAlert: true,
            shouldPlaySound: true,
            shouldSetBadge: false,
        }),
    });
}

// Request permissions on both web and mobile
export const requestNotificationPermissions = async () => {
    try {
        if (Platform.OS === "web") {
            if (typeof window !== "undefined" && "Notification" in window) {
                if (window.Notification.permission === "default") {
                    await window.Notification.requestPermission();
                }
                return window.Notification.permission === "granted";
            }
            return false;
        } else {
            const { status: existingStatus } = await Notifications.getPermissionsAsync();
            let finalStatus = existingStatus;
            if (existingStatus !== "granted") {
                const { status } = await Notifications.requestPermissionsAsync();
                finalStatus = status;
            }
            return finalStatus === "granted";
        }
    } catch (err) {
        console.log("Error requesting notification permissions:", err);
        return false;
    }
};

// Send immediate local heads-up push alert
export const sendPushNotification = async (title, body, data = {}) => {
    try {
        if (Platform.OS === "web") {
            if (typeof window !== "undefined" && "Notification" in window && window.Notification.permission === "granted") {
                new window.Notification(title, {
                    body: body,
                    icon: "/favicon.ico", // Standard favicon path or default icon
                });
            }
        } else {
            await Notifications.scheduleNotificationAsync({
                content: {
                    title: title,
                    body: body,
                    data: data,
                },
                trigger: null, // immediate
            });
        }
    } catch (err) {
        console.log("Error sending local notification:", err);
    }
};

// Clear alerts history cache
export const clearAlertsHistory = async () => {
    try {
        await AsyncStorage.removeItem("notified_deadline_alerts");
    } catch (err) {
        console.log("Error clearing alerts history:", err);
    }
};

// Monitor emails and tasks and fire push notifications for newly detected overdue/approaching deadlines
export const checkAndTriggerDeadlineAlerts = async (emails = [], tasks = []) => {
    try {
        const hasPermission = await requestNotificationPermissions();
        if (!hasPermission) return;

        // Load list of already notified IDs
        const cachedAlerts = await AsyncStorage.getItem("notified_deadline_alerts");
        const notifiedIds = cachedAlerts ? JSON.parse(cachedAlerts) : [];
        const newNotifiedIds = [...notifiedIds];
        let triggeredAny = false;

        const now = new Date();
        const upcomingWindowMs = 24 * 60 * 60 * 1000; // 24 hours warning

        // 1. Process Emails
        for (const email of emails) {
            if (!email.deadline || email.status === "completed") continue;
            
            const d = new Date(email.deadline);
            if (isNaN(d.getTime())) continue;

            const isOverdue = d < now;
            const isApproaching = !isOverdue && (d - now) < upcomingWindowMs;
            
            const overdueId = `email-${email._id}-overdue`;
            const approachingId = `email-${email._id}-approaching`;

            if (isOverdue && !notifiedIds.includes(overdueId)) {
                const company = email.raw?.company || "SmartNudge AI";
                await sendPushNotification(
                    "⚠️ Email Deadline Overdue",
                    `"${email.subject}" by ${company} has passed its deadline.`,
                    { type: "email", id: email._id }
                );
                newNotifiedIds.push(overdueId);
                triggeredAny = true;
            } else if (isApproaching && !notifiedIds.includes(approachingId)) {
                const company = email.raw?.company || "SmartNudge AI";
                await sendPushNotification(
                    "⏰ Email Deadline Approaching",
                    `"${email.subject}" by ${company} is due in less than 24 hours!`,
                    { type: "email", id: email._id }
                );
                newNotifiedIds.push(approachingId);
                triggeredAny = true;
            }
        }

        // 2. Process Tasks
        for (const task of tasks) {
            if (!task.deadline || task.status === "completed" || task.isDeleted || task.isArchived) continue;
            
            const d = new Date(task.deadline);
            if (isNaN(d.getTime())) continue;

            const isOverdue = d < now;
            const isApproaching = !isOverdue && (d - now) < upcomingWindowMs;

            const overdueId = `task-${task._id}-overdue`;
            const approachingId = `task-${task._id}-approaching`;

            if (isOverdue && !notifiedIds.includes(overdueId)) {
                await sendPushNotification(
                    "⚠️ Task Overdue Alert",
                    `Task "${task.title}" is overdue! Please complete it as soon as possible.`,
                    { type: "task", id: task._id }
                );
                newNotifiedIds.push(overdueId);
                triggeredAny = true;
            } else if (isApproaching && !notifiedIds.includes(approachingId)) {
                await sendPushNotification(
                    "⏰ Task Deadline Near",
                    `Task "${task.title}" is due in less than 24 hours!`,
                    { type: "task", id: task._id }
                );
                newNotifiedIds.push(approachingId);
                triggeredAny = true;
            }
        }

        // Save updated cache if any new push alerts were triggered
        if (triggeredAny) {
            await AsyncStorage.setItem("notified_deadline_alerts", JSON.stringify(newNotifiedIds));
        }

    } catch (err) {
        console.log("Error running deadline alerts scanner:", err);
    }
};
