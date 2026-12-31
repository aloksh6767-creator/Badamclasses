import { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { CompositeScreenProps, useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { AppUser, getStoredUser } from "@/api/authStore";
import { logout } from "@/api/auth";
import { registerForPushNotifications } from "@/api/notifications";
import { getCourses, getEnrollments } from "@/api/courses";
import { Course } from "@/data/fallbackCourses";
import { MainTabParamList, RootStackParamList } from "@/navigation/types";
import { colors } from "@/theme/colors";
import { AppText } from "@/components/AppText";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Screen } from "@/components/Screen";

type Props = CompositeScreenProps<BottomTabScreenProps<MainTabParamList, "Profile">, NativeStackScreenProps<RootStackParamList>>;

type ActionTileProps = {
  icon: string;
  title: string;
  subtitle: string;
  accent: string;
  onPress: () => void;
};

function ActionTile({ icon, title, subtitle, accent, onPress }: ActionTileProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.actionTile, pressed && styles.pressed]}>
      <View style={[styles.actionIcon, { backgroundColor: accent + "22" }]}>
        <AppText style={{ fontSize: 21 }}>{icon}</AppText>
      </View>
      <View style={styles.actionCopy}>
        <AppText style={styles.actionTitle}>{title}</AppText>
        <AppText muted style={styles.actionSubtitle}>{subtitle}</AppText>
      </View>
      <AppText style={styles.chevron}>›</AppText>
    </Pressable>
  );
}

function Metric({ icon, value, label, accent }: { icon: string; value: string; label: string; accent: string }) {
  return (
    <View style={styles.metric}>
      <View style={[styles.metricIcon, { backgroundColor: accent + "22" }]}>
        <AppText style={{ fontSize: 17 }}>{icon}</AppText>
      </View>
      <AppText style={styles.metricValue}>{value}</AppText>
      <AppText muted style={styles.metricLabel}>{label}</AppText>
    </View>
  );
}

export function ProfileScreen({ navigation }: Props) {
  const { width } = useWindowDimensions();
  const wide = width >= 700;
  const [user, setUser] = useState<AppUser | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [pushStatus, setPushStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      const load = async () => {
        setLoading(true);
        try {
          const storedUser = await getStoredUser();
          if (!active) return;
          setUser(storedUser);
          if (storedUser) {
            const [courseList, enrollmentList] = await Promise.all([getCourses(), getEnrollments()]);
            if (active) {
              setCourses(courseList);
              setEnrollments(enrollmentList);
            }
          } else {
            setCourses([]);
            setEnrollments([]);
          }
        } finally {
          if (active) setLoading(false);
        }
      };
      load().catch(() => {
        if (active) setLoading(false);
      });
      return () => { active = false; };
    }, [])
  );

  const enablePush = async () => {
    setBusy(true);
    try {
      const token = await registerForPushNotifications();
      setPushStatus(token ? "Notifications are enabled on this device." : "Permission was not granted. You can enable it in device settings.");
    } catch {
      setPushStatus("Could not enable notifications right now. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    setBusy(true);
    try {
      await logout();
      setUser(null);
      setCourses([]);
      setEnrollments([]);
    } finally {
      setBusy(false);
    }
  };

  const initials = (user?.name || "Student").trim().split(/\\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  return (
    <Screen>
      <View style={styles.pageHeader}>
        <View>
          <AppText variant="caption" style={styles.eyebrow}>BADAMCLASSES • STUDENT SPACE</AppText>
          <AppText variant="title">Your <AppText variant="title" style={styles.gold}>Profile</AppText></AppText>
          <AppText muted>Manage your account and keep your preparation on track.</AppText>
        </View>
        <View style={styles.headerMark}><AppText style={styles.headerMarkText}>✦</AppText></View>
      </View>

      <View style={[styles.topLayout, wide && styles.topLayoutWide]}>
        <Card style={[styles.profileCard, wide && styles.profileCardWide]}>
          <View style={styles.profileTop}>
            <View style={styles.avatar}><AppText style={styles.avatarText}>{initials}</AppText></View>
            <View style={styles.profileIdentity}>
              <AppText style={styles.name}>{user?.name || "Guest Student"}</AppText>
              <AppText muted>{user?.email || "Sign in to access your student space"}</AppText>
              <View style={styles.studentPill}><AppText style={styles.studentPillText}>{user ? "●  STUDENT ACCOUNT" : "○  GUEST MODE"}</AppText></View>
            </View>
          </View>
          <View style={styles.profileDivider} />
          <View style={styles.profileDetails}>
            <View style={styles.detailItem}>
              <AppText muted style={styles.detailLabel}>ACCOUNT TYPE</AppText>
              <AppText style={styles.detailValue}>{user?.role || "Student"}</AppText>
            </View>
            <View style={styles.detailItem}>
              <AppText muted style={styles.detailLabel}>LEARNING ACCESS</AppText>
              <AppText style={styles.detailValue}>{user ? "Connected account" : "Sign in required"}</AppText>
            </View>
          </View>
          {user ? (
            <Button variant="secondary" onPress={() => setPushStatus("Use the notification control below to manage device alerts.")}>✎  Profile overview</Button>
          ) : (
            <View style={styles.authActions}>
              <View style={styles.authButton}><Button onPress={() => navigation.navigate("Login")}>Login</Button></View>
              <View style={styles.authButton}><Button variant="secondary" onPress={() => navigation.navigate("Signup")}>Create account</Button></View>
            </View>
          )}
        </Card>

        <View style={styles.mainColumn}>
          <View style={styles.motivationBanner}>
            <View style={styles.bannerText}>
              <AppText style={styles.bannerEyebrow}>YOUR PREPARATION HUB</AppText>
              <AppText style={styles.bannerTitle}>Small steps. Big results.</AppText>
              <AppText style={styles.bannerSubtitle}>Learn • Practice • Improve — every day with BadamClasses.</AppText>
            </View>
            <View style={styles.trophy}><AppText style={{ fontSize: 35 }}>🏆</AppText></View>
          </View>

          <View style={styles.quickGrid}>
            <ActionTile icon="▣" title="Today's Classes" subtitle="View live classes" accent="#F0445D" onPress={() => navigation.navigate("Live")} />
            <ActionTile icon="▤" title="Explore Courses" subtitle="Find your next course" accent="#8B5CF6" onPress={() => navigation.navigate("Courses")} />
            <ActionTile icon="✎" title="Mock Tests" subtitle="Practice for your exam" accent="#2583F7" onPress={() => navigation.navigate("MockTests")} />
            <ActionTile icon="▶" title="My Learning" subtitle="Continue your courses" accent="#10B981" onPress={() => navigation.navigate("MyCourses")} />
          </View>
        </View>
      </View>

      <View style={styles.sectionHeading}>
        <View>
          <AppText variant="subtitle">My Learning Overview</AppText>
          <AppText muted style={styles.sectionHint}>Live counts from your BadamClasses account</AppText>
        </View>
        {loading ? <ActivityIndicator color={colors.gold} /> : null}
      </View>

      <View style={styles.metricsGrid}>
        <Metric icon="▣" value={loading ? "—" : String(enrollments.length)} label="Enrolled courses" accent="#2878F0" />
        <Metric icon="▤" value={loading ? "—" : String(courses.length)} label="Available courses" accent="#8B5CF6" />
        <Metric icon="◷" value={user ? "Active" : "Guest"} label="Account status" accent="#10B981" />
      </View>

      <View style={styles.sectionHeading}>
        <View>
          <AppText variant="subtitle">My Activity & Services</AppText>
          <AppText muted style={styles.sectionHint}>Shortcuts to your existing app features</AppText>
        </View>
      </View>
      <View style={styles.servicesGrid}>
        <ActionTile icon="▤" title="Course Library" subtitle="Browse all available courses" accent="#2878F0" onPress={() => navigation.navigate("Courses")} />
        <ActionTile icon="◉" title="Test Practice" subtitle="Open mock test catalogue" accent="#F59E0B" onPress={() => navigation.navigate("MockTests")} />
        <ActionTile icon="▶" title="Live Learning" subtitle="Open live class area" accent="#10B981" onPress={() => navigation.navigate("Live")} />
        <ActionTile icon="♧" title="My Enrollments" subtitle="View your learning list" accent="#8B5CF6" onPress={() => navigation.navigate("MyCourses")} />
      </View>

      <View style={styles.bottomGrid}>
        <Card style={styles.bottomCard}>
          <AppText variant="subtitle">Notifications</AppText>
          <AppText muted style={styles.bottomDescription}>Get class and learning updates on this device.</AppText>
          <Button onPress={enablePush} loading={busy}>Enable notifications</Button>
          {pushStatus ? <AppText muted style={styles.statusText}>{pushStatus}</AppText> : null}
        </Card>
        <Card style={styles.bottomCard}>
          <AppText variant="subtitle">Account & Security</AppText>
          <AppText muted style={styles.bottomDescription}>Your session is stored securely on this device.</AppText>
          {user ? <Button variant="ghost" onPress={signOut} loading={busy}>Log out</Button> : <Button onPress={() => navigation.navigate("Login")}>Sign in</Button>}
        </Card>
      </View>

      <View style={styles.footerNote}>
        <AppText muted style={styles.footerText}>BadamClasses • Learn with focus. Practice with purpose.</AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pageHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 2 },
  eyebrow: { color: colors.gold, letterSpacing: 1.2, marginBottom: 7 },
  gold: { color: colors.gold },
  headerMark: { width: 44, height: 44, borderRadius: 15, backgroundColor: "#FACC1522", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#FACC1544" },
  headerMarkText: { color: colors.gold, fontSize: 24 },
  topLayout: { gap: 14 },
  topLayoutWide: { flexDirection: "row", alignItems: "stretch" },
  profileCard: { gap: 16, backgroundColor: "#101F43", borderColor: "#284274" },
  profileCardWide: { width: 300, justifyContent: "space-between" },
  profileTop: { flexDirection: "row", alignItems: "center", gap: 14 },
  avatar: { width: 76, height: 76, borderRadius: 38, backgroundColor: colors.gold, borderWidth: 4, borderColor: "#FFE477", alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#08132C", fontSize: 29, fontWeight: "900" },
  profileIdentity: { flex: 1, gap: 4 },
  name: { color: colors.white, fontSize: 21, fontWeight: "900" },
  studentPill: { alignSelf: "flex-start", backgroundColor: "#1D4ED833", paddingHorizontal: 9, paddingVertical: 5, borderRadius: 20, marginTop: 4 },
  studentPillText: { color: "#9FC2FF", fontSize: 9, fontWeight: "900", letterSpacing: 0.5 },
  profileDivider: { height: 1, backgroundColor: colors.border },
  profileDetails: { flexDirection: "row", gap: 12 },
  detailItem: { flex: 1, gap: 4 },
  detailLabel: { fontSize: 9, letterSpacing: 0.7 },
  detailValue: { fontSize: 13, fontWeight: "800", textTransform: "capitalize" },
  authActions: { flexDirection: "row", gap: 8 },
  authButton: { flex: 1 },
  mainColumn: { flex: 1, gap: 12 },
  motivationBanner: { minHeight: 150, borderRadius: 20, padding: 18, backgroundColor: "#123B9A", borderWidth: 1, borderColor: "#4569D9", flexDirection: "row", alignItems: "center", overflow: "hidden" },
  bannerText: { flex: 1, gap: 6 },
  bannerEyebrow: { color: "#FDE68A", fontSize: 10, fontWeight: "900", letterSpacing: 1 },
  bannerTitle: { color: colors.white, fontSize: 22, lineHeight: 28, fontWeight: "900" },
  bannerSubtitle: { color: "#DCE7FF", fontSize: 12, lineHeight: 18, maxWidth: 280 },
  trophy: { width: 66, alignItems: "center" },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  actionTile: { flexGrow: 1, flexBasis: "47%", minHeight: 76, borderRadius: 16, borderWidth: 1, borderColor: "#293B60", backgroundColor: "#111F3D", padding: 11, flexDirection: "row", alignItems: "center", gap: 9 },
  pressed: { opacity: 0.78, transform: [{ scale: 0.985 }] },
  actionIcon: { width: 39, height: 39, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  actionCopy: { flex: 1, gap: 2 },
  actionTitle: { fontSize: 13, fontWeight: "900" },
  actionSubtitle: { fontSize: 10, lineHeight: 14 },
  chevron: { color: colors.muted, fontSize: 25, marginLeft: 1 },
  sectionHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 2 },
  sectionHint: { fontSize: 11, marginTop: 2 },
  metricsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  metric: { flexGrow: 1, flexBasis: "30%", minWidth: 95, padding: 13, borderRadius: 16, borderWidth: 1, borderColor: "#293B60", backgroundColor: "#101D39", alignItems: "center", gap: 5 },
  metricIcon: { width: 34, height: 34, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  metricValue: { fontSize: 21, fontWeight: "900", color: colors.white },
  metricLabel: { fontSize: 10, textAlign: "center" },
  servicesGrid: { gap: 9 },
  bottomGrid: { gap: 10 },
  bottomCard: { gap: 10, backgroundColor: "#101D39" },
  bottomDescription: { fontSize: 12 },
  statusText: { fontSize: 11, lineHeight: 16 },
  footerNote: { alignItems: "center", paddingVertical: 5 },
  footerText: { fontSize: 10, textAlign: "center" }
});
