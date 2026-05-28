import React, { useEffect, useState } from "react";
import {
  ScrollView,
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  useWindowDimensions
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../services/api";
import { useTheme } from "../context/ThemeContext";

function DarkCard({ title, iconName, children }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.cardHeader}>
        <Ionicons name={iconName || "square-outline"} size={14} color={colors.mutedText} style={{ marginRight: 8 }} />
        <Text style={[styles.cardTitle, { color: colors.mutedText }]}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWeb = width > 768;
  const { colors } = useTheme();

  const [schedules, setSchedules] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userName, setUserName] = useState("");

  // Local defaults for mockup aesthetic when DB is empty
  const [localDefaults, setLocalDefaults] = useState([
    { id: "default-1", title: "Finish ML Assignment", completed: true },
    { id: "default-2", title: "Internship Prep", completed: true },
    { id: "default-3", title: "Review notes", completed: false }
  ]);

  const [localEmails, setLocalEmails] = useState([
    { id: "email-1", subject: "Google Internship Offer", completed: false, isNew: true },
    { id: "email-2", subject: "AI Workshop Reminder", completed: false, isNew: false }
  ]);

  const fetchData = async () => {
    try {
      // Parallel fetches for speed and premium performance
      const [scheduleRes, tasksRes, emailsRes, profileRes] = await Promise.all([
        API.get("/schedule").catch(() => ({ data: { schedules: [] } })),
        API.get("/api/tasks").catch(() => ({ data: { tasks: [] } })),
        API.get("/api/emails").catch(() => ({ data: [] })),
        API.get("/api/auth/me").catch(() => null)
      ]);

      setSchedules(scheduleRes?.data?.schedules || []);
      setTasks(tasksRes?.data?.tasks || []);

      const fetchedEmails = Array.isArray(emailsRes?.data) 
        ? emailsRes.data 
        : emailsRes?.data?.emails || [];
      setEmails(fetchedEmails);

      if (profileRes && profileRes.data) {
        const userObj = profileRes.data;
        if (userObj.name) {
          setUserName(userObj.name);
        }
        await AsyncStorage.setItem("user", JSON.stringify(userObj));
      }

    } catch (err) {
      console.log("Fetch Home Data Error:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const loadCachedUser = async () => {
      try {
        const cached = await AsyncStorage.getItem("user");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed && parsed.name) {
            setUserName(parsed.name);
          }
        }
      } catch (err) {
        console.log("Error loading cached user:", err);
      }
    };
    loadCachedUser();
    fetchData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const isToday = (dateStr) => {
    if (!dateStr) return false;
    const normalizedStr = dateStr.trim();
    const todayStr = new Date().toISOString().split("T")[0];
    if (normalizedStr === todayStr) return true;
    try {
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        return d.toDateString() === new Date().toDateString();
      }
    } catch (err) {}
    return false;
  };

  // Get Today's Tasks from schedules
  const getTodayTasks = () => {
    const list = [];
    schedules.forEach(sched => {
      if (sched.steps) {
        sched.steps.forEach(step => {
          if (isToday(step.date)) {
            list.push({
              id: step._id || `${sched._id}-${step.work}`,
              scheduleId: sched._id,
              stepId: step._id,
              title: step.work || sched.title,
              completed: step.completed || false,
              rawStep: step,
              rawSchedule: sched
            });
          }
        });
      }
    });

    if (list.length === 0) {
      return localDefaults;
    }
    return list;
  };

  const handleToggleStep = async (item) => {
    if (item.id.startsWith("default-")) {
      // Toggle local default state
      setLocalDefaults(prev => prev.map(d => d.id === item.id ? { ...d, completed: !d.completed } : d));
      return;
    }

    try {
      const schedule = schedules.find(s => s._id === item.scheduleId);
      if (!schedule) return;

      const updatedSteps = schedule.steps.map(step => {
        if (step._id === item.stepId || step.work === item.title) {
          return { ...step, completed: !step.completed };
        }
        return step;
      });

      // Optimistic state update for fast, responsive UI feel
      setSchedules(prev => prev.map(s => {
        if (s._id === item.scheduleId) {
          return { ...s, steps: updatedSteps };
        }
        return s;
      }));

      await API.put(`/schedule/${item.scheduleId}`, {
        ...schedule,
        steps: updatedSteps
      });

    } catch (err) {
      console.log("Error toggling step:", err);
      // Re-fetch on error to revert optimistic update
      fetchData();
    }
  };

  const handleToggleEmail = (id) => {
    setLocalEmails(prev => prev.map(e => e.id === id ? { ...e, completed: !e.completed } : e));
  };

  const getImportantEmails = () => {
    const important = emails.filter(e => e.isImportant);
    if (important.length === 0) {
      return localEmails;
    }
    return important.slice(0, 2).map(e => ({
      id: e._id,
      subject: e.subject || "No Subject",
      isNew: !e.isRead
    }));
  };

  // Risk Alerts dynamic derivation
  const overdueCount = tasks.filter(t => t.status !== "completed" && t.deadline && new Date(t.deadline) < new Date()).length;
  const examsCount = schedules.filter(s => s.category?.toLowerCase() === "exam" || s.customCategory?.toLowerCase() === "exam").length;
  const dueSoonCount = tasks.filter(t => t.status !== "completed" && t.deadline && new Date(t.deadline) > new Date() && (new Date(t.deadline) - new Date()) < 48 * 60 * 60 * 1000).length;

  const todayTasksList = getTodayTasks();

  // Productivity metrics
  const totalTasks = tasks.length > 0 ? tasks.length : 11;
  const completedTasks = tasks.length > 0 ? tasks.filter(t => t.status === "completed").length : 8;
  const completionPercentage = Math.round((completedTasks / totalTasks) * 100);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color="#3A86F0" />
        <Text style={[styles.loadingText, { color: colors.mutedText }]}>Loading Your Schedule Overview...</Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#3A86F0" />
      }
    >
      <View style={styles.content}>
        {/* Welcome message */}
        <Text style={[styles.welcomeText, { color: colors.text }]}>
          {userName ? `Welcome back, ${userName} 👋` : "Welcome to AI Scheduling App 👋"}
        </Text>
        <Text style={[styles.subWelcomeText, { color: colors.mutedText }]}>
          Your AI scheduling assistant is ready — here's your overview for today.
        </Text>

        {/* 2x2 Grid of Cards */}
        <View style={isWeb ? styles.webGrid : styles.mobileStack}>
          
          {/* Card 1: Today's Tasks */}
          <View style={isWeb ? styles.webGridItem : styles.mobileGridItem}>
            <DarkCard title="Today's Tasks" iconName="checkbox-outline">
              <View style={styles.listContainer}>
                {todayTasksList.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => handleToggleStep(item)}
                    style={styles.taskItem}
                    activeOpacity={0.7}
                  >
                    <View style={styles.checkboxContainer}>
                      {item.completed ? (
                        <View style={styles.checkboxChecked}>
                          <Ionicons name="checkmark" size={12} color="#121214" />
                        </View>
                      ) : (
                        <View style={[styles.checkboxUnchecked, { borderColor: colors.border }]} />
                      )}
                    </View>
                    <Text style={[styles.itemText, { color: item.completed ? colors.mutedText : colors.text }]}>
                      {item.title}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </DarkCard>
          </View>

          {/* Card 2: Risk Alerts */}
          <View style={isWeb ? styles.webGridItem : styles.mobileGridItem}>
            <DarkCard title="Risk Alerts" iconName="warning-outline">
              <View style={styles.listContainer}>
                <View style={styles.alertItem}>
                  <View style={[styles.dot, { backgroundColor: "#FF5B5B" }]} />
                  <Text style={[styles.itemText, { color: "#FF5B5B" }]}>
                    {overdueCount > 0 ? `${overdueCount} Deadline${overdueCount > 1 ? 's' : ''} missed` : "Deadline missed"}
                  </Text>
                </View>
                <View style={styles.alertItem}>
                  <View style={[styles.dot, { backgroundColor: "#FFB800" }]} />
                  <Text style={[styles.itemText, { color: "#FFB800" }]}>
                    {examsCount > 0 ? `${examsCount} Exam${examsCount > 1 ? 's' : ''} pending` : "Exam pending"}
                  </Text>
                </View>
                <View style={styles.alertItem}>
                  <View style={[styles.dot, { backgroundColor: "#3A86F0" }]} />
                  <Text style={[styles.itemText, { color: "#3A86F0" }]}>
                    {dueSoonCount > 0 ? `${dueSoonCount} task${dueSoonCount > 1 ? 's' : ''} due soon` : "2 tasks due soon"}
                  </Text>
                </View>
              </View>
            </DarkCard>
          </View>

          {/* Card 3: Important Emails */}
          <View style={isWeb ? styles.webGridItem : styles.mobileGridItem}>
            <DarkCard title="Important Emails" iconName="mail-unread-outline">
              <View style={styles.listContainer}>
                {getImportantEmails().map((email, index) => {
                  const isLocal = !email.id.startsWith || typeof email.id === 'string' && email.id.startsWith("email-");
                  const isEmailCompleted = isLocal ? localEmails.find(le => le.id === email.id)?.completed : false;
                  return (
                    <TouchableOpacity
                      key={email.id}
                      onPress={() => isLocal ? handleToggleEmail(email.id) : router.push("/(tabs)/emails")}
                      style={styles.taskItem}
                      activeOpacity={0.7}
                    >
                      <View style={styles.checkboxContainer}>
                        {isEmailCompleted ? (
                          <View style={styles.checkboxChecked}>
                            <Ionicons name="checkmark" size={12} color="#121214" />
                          </View>
                        ) : (
                          <View style={[styles.checkboxUnchecked, { borderColor: colors.border }]} />
                        )}
                      </View>
                      <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
                        <Text style={[styles.itemText, { color: isEmailCompleted ? colors.mutedText : colors.text }]} numberOfLines={1}>
                          {email.subject}
                        </Text>
                        {email.isNew && (
                          <View style={styles.badge}>
                            <Text style={styles.badgeText}>New</Text>
                          </View>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </DarkCard>
          </View>

          {/* Card 4: Productivity Stats */}
          <View style={isWeb ? styles.webGridItem : styles.mobileGridItem}>
            <DarkCard title="Productivity Stats" iconName="stats-chart-outline">
              <View style={styles.listContainer}>
                <View style={styles.statRow}>
                  <Text style={[styles.statLabel, { color: colors.mutedText }]}>Completed tasks</Text>
                  <Text style={[styles.statValue, { color: colors.text }]}>{completedTasks}</Text>
                </View>
                <View style={styles.statRow}>
                  <Text style={[styles.statLabel, { color: colors.mutedText }]}>Study time</Text>
                  <Text style={[styles.statValue, { color: colors.text }]}>4h</Text>
                </View>

                {/* Progress Bar */}
                <View style={styles.progressContainer}>
                  <View style={[styles.progressTrack, { backgroundColor: colors.input }]}>
                    <View style={[styles.progressBar, { width: `${completionPercentage}%` }]} />
                  </View>
                  <Text style={[styles.progressText, { color: colors.text }]}>{completionPercentage}%</Text>
                </View>
                <Text style={[styles.weeklyGoalText, { color: colors.mutedText }]}>Weekly goal progress</Text>
              </View>
            </DarkCard>
          </View>

        </View>

        {/* Section: How to use your AI Scheduler */}
        <View style={[styles.howToCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.howToHeading, { color: colors.text }]}>How to use your AI Scheduler</Text>
          <View style={styles.featuresGrid}>
            {FEATURES.map((feat) => (
              <TouchableOpacity
                key={feat.title}
                onPress={() => router.push(feat.route)}
                style={isWeb ? styles.featureItemWeb : styles.featureItemMobile}
                activeOpacity={0.7}
              >
                <View style={[styles.featureIconBox, { backgroundColor: colors.input, borderColor: colors.border }]}>
                  <Ionicons name={feat.icon} size={20} color="#3A86F0" />
                </View>
                <Text style={[styles.featureTitle, { color: colors.text }]}>{feat.title}</Text>
                <Text style={[styles.featureDesc, { color: colors.mutedText }]} numberOfLines={2}>
                  {feat.desc}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
      <View style={{ height: 60 }} />
    </ScrollView>
  );
}

const FEATURES = [
  { title: "Emails", desc: "AI reads & prioritises your inbox", icon: "mail", route: "/(tabs)/emails" },
  { title: "Tasks", desc: "Add, track & auto-schedule tasks", icon: "checkmark-circle", route: "/(tabs)/tasks" },
  { title: "Schedule", desc: "Smart calendar & time blocks", icon: "calendar", route: "/(tabs)/schedule" },
  { title: "Profile", desc: "Goals, settings & preferences", icon: "person", route: "/(tabs)/profile" }
];

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121214", // Sleep deep black background
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#121214",
    padding: 20
  },
  loadingText: {
    color: "#8E8E93",
    marginTop: 12,
    fontSize: 14
  },
  content: {
    padding: 20,
  },
  welcomeText: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 6,
  },
  subWelcomeText: {
    fontSize: 14,
    color: "#9A9FA5",
    marginBottom: 24,
  },
  webGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -8,
  },
  webGridItem: {
    width: "50%",
    paddingHorizontal: 8,
    marginBottom: 16,
  },
  mobileStack: {
    flexDirection: "column",
  },
  mobileGridItem: {
    width: "100%",
    marginBottom: 16,
  },
  card: {
    backgroundColor: "#171821",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#232530",
    padding: 20,
    minHeight: 180,
    justifyContent: "flex-start",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  cardTitle: {
    color: "#8E8E93",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  listContainer: {
    flexDirection: "column",
    gap: 12,
  },
  taskItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
  },
  checkboxContainer: {
    marginRight: 12,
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
    borderColor: "#3E404E",
    backgroundColor: "transparent",
  },
  itemText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "500",
  },
  itemTextCompleted: {
    color: "#8E8E93",
    textDecorationLine: "none", // matches mockup where text remains fully readable
  },
  alertItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  badge: {
    backgroundColor: "#1E2A4A",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 10,
    borderWidth: 1,
    borderColor: "#2F4275",
  },
  badgeText: {
    color: "#5C93FF",
    fontSize: 10,
    fontWeight: "bold",
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statLabel: {
    color: "#9A9FA5",
    fontSize: 14,
  },
  statValue: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "bold",
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },
  progressTrack: {
    flex: 1,
    height: 6,
    backgroundColor: "#232530",
    borderRadius: 3,
    marginRight: 12,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#3A86F0",
    borderRadius: 3,
  },
  progressText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "bold",
    width: 32,
    textAlign: "right",
  },
  weeklyGoalText: {
    color: "#8E8E93",
    fontSize: 11,
    marginTop: 4,
  },
  howToCard: {
    backgroundColor: "#171821",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#232530",
    padding: 20,
    marginTop: 8,
  },
  howToHeading: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 20,
  },
  featuresGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -6,
  },
  featureItemWeb: {
    width: "25%",
    paddingHorizontal: 6,
    marginBottom: 12,
    alignItems: "center",
  },
  featureItemMobile: {
    width: "50%",
    paddingHorizontal: 6,
    marginBottom: 12,
    alignItems: "center",
  },
  featureIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#1F2330",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#2B3247",
  },
  featureTitle: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 4,
  },
  featureDesc: {
    color: "#8E8E93",
    fontSize: 10,
    textAlign: "center",
    lineHeight: 13,
    paddingHorizontal: 4,
  },
});