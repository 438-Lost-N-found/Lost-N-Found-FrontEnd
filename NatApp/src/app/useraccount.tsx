import React from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useRouter } from "expo-router";
import { colors, spacing } from "../constants/styles";
import type { ListingType } from "../connection/api";

export default function UserAccount() {
  const router = useRouter();

  function openCreateListing(listingType: ListingType) {
    router.push({
      pathname: "/create-listing",
      params: {
        listingType,
      },
    });
  }

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.screen}
    >
      <Text style={styles.eyebrow}>
        ACCOUNT
      </Text>

      <Text style={styles.title}>
        Your space
      </Text>

      <Text style={styles.subtitle}>
        Create listings and keep up with conversations
        about your reported items.
      </Text>

      <View style={styles.cardContainer}>
        <Pressable
          style={styles.card}
          accessibilityRole="button"
          accessibilityLabel="Report Lost Item"
          onPress={() => openCreateListing("LOST")}
        >
          <View style={styles.icon}>
            <Text style={styles.iconText}>+</Text>
          </View>

          <View style={styles.cardCopy}>
            <Text style={styles.cardTitle}>
              Report Lost Item
            </Text>

            <Text style={styles.cardSubtitle}>
              Create a report for something you lost
            </Text>
          </View>

          <Text style={styles.arrow}>
            {"\u2192"}
          </Text>
        </Pressable>

        <Pressable
          style={styles.card}
          accessibilityRole="button"
          accessibilityLabel="Report Found Item"
          onPress={() => openCreateListing("FOUND")}
        >
          <View style={styles.icon}>
            <Text style={styles.iconText}>+</Text>
          </View>

          <View style={styles.cardCopy}>
            <Text style={styles.cardTitle}>
              Report Found Item
            </Text>

            <Text style={styles.cardSubtitle}>
              Help return an item to its owner
            </Text>
          </View>

          <Text style={styles.arrow}>
            {"\u2192"}
          </Text>
        </Pressable>

        <Pressable
          style={styles.card}
          accessibilityRole="button"
          accessibilityLabel="Messages"
          onPress={() => router.push("/inbox")}
        >
          <View style={styles.icon}>
            <Text style={styles.iconText}>
              {"\u2709"}
            </Text>
          </View>

          <View style={styles.cardCopy}>
            <Text style={styles.cardTitle}>
              Messages
            </Text>

            <Text style={styles.cardSubtitle}>
              Open your inbox
            </Text>
          </View>

          <Text style={styles.arrow}>
            {"\u2192"}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: colors.background,
  },

  screen: {
    flexGrow: 1,
    alignItems: "stretch",
    padding: spacing.md,
    paddingTop: spacing.xl,
    backgroundColor: colors.background,
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
  },

  eyebrow: {
    color: colors.primary,
    fontSize: 11,
    letterSpacing: 1.6,
    fontWeight: "800",
  },

  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: "800",
    marginTop: 8,
  },

  subtitle: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
    marginBottom: spacing.lg,
  },

  cardContainer: {
    gap: spacing.md,
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 18,
  },

  icon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },

  iconText: {
    color: colors.primary,
    fontSize: 24,
    fontWeight: "700",
  },

  cardCopy: {
    flex: 1,
    marginLeft: spacing.md,
  },

  cardTitle: {
    color: colors.text,
    fontWeight: "700",
    fontSize: 16,
  },

  cardSubtitle: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 3,
  },

  arrow: {
    color: colors.primary,
    fontSize: 20,
    fontWeight: "700",
    marginLeft: spacing.sm,
  },
});