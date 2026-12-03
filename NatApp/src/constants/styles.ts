import { StyleSheet } from "react-native";

export const colors = {
  background: "#F4EBDD",
  surface: "#FFFDF8",
  surfaceMuted: "#EAE0CF",
  primary: "#356B9C",
  primaryDark: "#234A70",
  accent: "#C69A5B",
  text: "#23384D",
  muted: "#718096",
  border: "#DED2BF",
  danger: "#315E89",
  dangerSoft: "#E5EDF5",
  success: "#426B83",
  successSoft: "#E5ECEE",
};

export const spacing = { xs: 6, sm: 10, md: 16, lg: 24, xl: 32 };

export const globalStyles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: "center",
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  title: {
    width: "100%",
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "800",
    color: colors.text,
    marginBottom: spacing.lg,
  },
  cardRow: { width: "100%", gap: spacing.md },
  itemCard: { width: "100%" },
  imagePlaceholder: {
    width: "100%",
    height: 160,
    backgroundColor: colors.surfaceMuted,
    marginBottom: spacing.md,
  },
  itemText: { fontSize: 17, fontWeight: "700", color: colors.text },
  locationText: { fontSize: 13, color: colors.muted, marginTop: 5 },
  text: { color: colors.text, fontSize: 15 },
  detailScreen: {
    flexGrow: 1,
    alignItems: "center",
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
  detailTitle: {
    width: "100%",
    fontSize: 26,
    fontWeight: "800",
    color: colors.text,
    marginBottom: spacing.lg,
  },
  largeImagePlaceholder: {
    width: "100%",
    height: 250,
    backgroundColor: colors.surfaceMuted,
    borderRadius: 20,
    marginBottom: spacing.lg,
  },
  detailText: {
    width: "100%",
    fontSize: 15,
    lineHeight: 23,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  chatTitle: { fontSize: 20, fontWeight: "700", color: colors.text },
  chatBox: { padding: spacing.md, backgroundColor: colors.surface, borderRadius: 16 },
  chatMessage: { color: colors.text },
  messageInput: {
    minHeight: 48,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: spacing.md,
  },
  sendButton: {
    padding: spacing.md,
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 14,
  },
  sendButtonText: { color: colors.surface, fontWeight: "700" },
});
