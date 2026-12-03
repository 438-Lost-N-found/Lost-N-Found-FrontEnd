import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Link } from "expo-router";
import { colors, spacing } from "../constants/styles";

const UserAccount = () => (
  <View style={styles.screen}>
    <Text style={styles.eyebrow}>ACCOUNT</Text>
    <Text style={styles.title}>Your space</Text>
    <Text style={styles.subtitle}>Keep up with conversations about items you’ve reported.</Text>
    <Link href="/inbox" style={styles.card}>
      <View style={styles.icon}><Text style={styles.iconText}>✉</Text></View>
      <View style={styles.cardCopy}><Text style={styles.cardTitle}>Messages</Text><Text style={styles.cardSubtitle}>Open your inbox</Text></View>
      <Text style={styles.arrow}>→</Text>
    </Link>
  </View>
);

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: "stretch", padding: spacing.md, paddingTop: spacing.xl, backgroundColor: colors.background, width: "100%", maxWidth: 720, alignSelf: "center" },
  eyebrow: { color: colors.primary, fontSize: 11, letterSpacing: 1.6, fontWeight: "800" },
  title: { color: colors.text, fontSize: 30, fontWeight: "800", marginTop: 8 },
  subtitle: { color: colors.muted, fontSize: 15, lineHeight: 22, marginTop: 8, marginBottom: spacing.lg },
  card: { flexDirection: "row", alignItems: "center", padding: spacing.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, borderRadius: 18 },
  icon: { width: 46, height: 46, borderRadius: 15, backgroundColor: colors.surfaceMuted, alignItems: "center", justifyContent: "center" },
  iconText: { color: colors.primary, fontSize: 20 },
  cardCopy: { flex: 1, marginLeft: spacing.md },
  cardTitle: { color: colors.text, fontWeight: "700", fontSize: 16 },
  cardSubtitle: { color: colors.muted, fontSize: 13, marginTop: 3 },
  arrow: { color: colors.primary, fontSize: 20, fontWeight: "700" },
});
export default UserAccount;
