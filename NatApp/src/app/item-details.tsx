import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { colors, globalStyles, spacing } from "../constants/styles";
import ContactOwnerForm from "../components/ContactOwnerForm";

export default function ItemDetails() {
  const { itemId } = useLocalSearchParams();
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.eyebrow}>LISTING DETAILS</Text>
      <Text style={globalStyles.detailTitle}>Lost item</Text>
      <View style={globalStyles.largeImagePlaceholder}><Text style={styles.photoLabel}>PHOTO UNAVAILABLE</Text></View>
      <View style={styles.infoCard}>
        <Text style={styles.name}>Item name</Text>
        <Text style={styles.description}>Item description goes here. Add the details that could help reunite this item with its owner.</Text>
        <View style={styles.divider} />
        <Text style={styles.metaLabel}>LOCATION</Text>
        <Text style={globalStyles.detailText}>Location</Text>
        <Text style={styles.metaLabel}>LISTING NUMBER</Text>
        <Text style={globalStyles.detailText}>{itemId}</Text>
      </View>
      <View style={styles.contact}><ContactOwnerForm postId={String(itemId)} /></View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, alignItems: "stretch", padding: spacing.md, paddingBottom: spacing.xl, backgroundColor: colors.background, width: "100%", maxWidth: 720, alignSelf: "center" },
  eyebrow: { color: colors.primary, fontSize: 11, letterSpacing: 1.6, fontWeight: "800", marginBottom: 8 },
  photoLabel: { color: colors.muted, fontSize: 10, fontWeight: "700", letterSpacing: 1 },
  infoCard: { padding: spacing.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 18, marginBottom: spacing.md },
  name: { color: colors.text, fontSize: 20, fontWeight: "800", marginBottom: 8 },
  description: { color: colors.muted, fontSize: 14, lineHeight: 21 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.md },
  metaLabel: { color: colors.muted, fontSize: 10, letterSpacing: 1.2, fontWeight: "800", marginTop: 6 },
  contact: { marginTop: spacing.sm },
});
