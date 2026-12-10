import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  Link,
  useFocusEffect,
  useRouter,
} from "expo-router";
import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  colors,
  globalStyles,
  spacing,
} from "../constants/styles";

import {
  fetchListings,
  fetchListingPhotos,
  type Listing,
  type ListingType,
} from "../connection/api";

import { supabase } from "../connection/supabase";

export default function Homepage() {
  const router = useRouter();

  const [listings, setListings] = useState<Listing[]>([]);
  const [coverUrls, setCoverUrls] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const Logout = async () => {
    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      if (Platform.OS !== "web") {
        await SecureStore.deleteItemAsync("access_token");
        await SecureStore.deleteItemAsync("refresh_token");
      } else {
        await AsyncStorage.removeItem("access_token");
        await AsyncStorage.removeItem("refresh_token");
      }

      router.replace("/");
    } catch (logoutError) {
      console.error(
        "Logout Failed:",
        logoutError instanceof Error
          ? logoutError.message
          : "Unable to log out."
      );
    }
  };

  function openCreateListing(listingType: ListingType) {
    router.push({
      pathname: "/create-listing",
      params: {
        listingType,
      },
    });
  }

  // Refresh listings whenever the homepage receives focus.
  // This includes returning after publishing a new listing.
  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadListings() {
        setLoading(true);
        setError("");
        setCoverUrls({});

        try {
          const data = await fetchListings();

          if (active) {
            setListings(data);
            // Load photos independently so storage errors do not hide listings.
            for (const item of data) {
              void (async () => {
                try {
                  const photos = await fetchListingPhotos(item.id);
                  const cover = photos.find((photo) => photo.coverPhoto) ?? photos[0];
                  if (active && cover) {
                    setCoverUrls((current) => ({ ...current, [item.id]: cover.imageUrl }));
                  }
                } catch {
                  // Keep the placeholder when photos cannot be retrieved.
                }
              })();
            }
          }
        } catch (loadError) {
          if (active) {
            setError(
              loadError instanceof Error
                ? loadError.message
                : "Unable to load listings."
            );
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      void loadListings();

      return () => {
        active = false;
      };
    }, [retryCount])
  );

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.container}
    >
      <View style={styles.intro}>
        <Text style={styles.eyebrow}>
          COMMUNITY BOARD
        </Text>

        <Text style={globalStyles.title}>
          Find what matters.
        </Text>

        <Text style={styles.introCopy}>
          Browse recent lost and found reports
          from your community.
        </Text>
      </View>

      <View style={styles.reportActions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Report Lost Item"
          style={[
            styles.reportButton,
            styles.reportLostButton,
          ]}
          onPress={() => openCreateListing("LOST")}
        >
          <Text style={styles.reportButtonIcon}>+</Text>

          <Text style={styles.reportButtonText}>
            Report Lost Item
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Report Found Item"
          style={[
            styles.reportButton,
            styles.reportFoundButton,
          ]}
          onPress={() => openCreateListing("FOUND")}
        >
          <Text style={styles.reportButtonIcon}>+</Text>

          <Text style={styles.reportButtonText}>
            Report Found Item
          </Text>
        </Pressable>
      </View>

      {loading && (
        <View style={styles.stateContainer}>
          <ActivityIndicator
            size="large"
            color={colors.primary}
            accessibilityLabel="Loading listings"
          />

          <Text style={styles.stateText}>
            Loading listings...
          </Text>
        </View>
      )}

      {!loading && error !== "" && (
        <View style={styles.stateContainer}>
          <Text style={styles.errorText}>
            {error}
          </Text>

          <Pressable
            style={styles.retryButton}
            accessibilityRole="button"
            onPress={() =>
              setRetryCount((value) => value + 1)
            }
          >
            <Text style={styles.retryButtonText}>
              Try Again
            </Text>
          </Pressable>
        </View>
      )}

      {!loading &&
        error === "" &&
        listings.length === 0 && (
          <View style={styles.stateContainer}>
            <Text style={styles.stateText}>
              No listings found.
            </Text>

            <Text style={styles.stateText}>
              Check back later for lost and found items.
            </Text>
          </View>
        )}

      {!loading &&
        error === "" &&
        listings.length > 0 && (
          <View style={globalStyles.cardRow}>
            {listings.map((item) => (
              <Pressable
                key={item.id}
                style={[
                  globalStyles.itemCard,
                  styles.listingCard,
                ]}
                accessibilityRole="button"
                accessibilityLabel={`View ${item.title}`}
                onPress={() =>
                  router.push({
                    pathname: "/item-details",
                    params: {
                      itemId: item.id.toString(),
                    },
                  })
                }
              >
                <View style={styles.imagePlaceholder}>
                  {coverUrls[item.id] ? (
                    <Image
                      source={{ uri: coverUrls[item.id] }}
                      style={styles.coverImage}
                      resizeMode="contain"
                      accessibilityLabel={`Cover photo for ${item.title}`}
                      onError={() => setCoverUrls((current) => {
                        const next = { ...current };
                        delete next[item.id];
                        return next;
                      })}
                    />
                  ) : (
                    <Text style={styles.imageText}>PHOTO UNAVAILABLE</Text>
                  )}
                </View>

                <Text
                  style={[
                    styles.listingType,
                    item.listingType === "LOST"
                      ? styles.lostType
                      : styles.foundType,
                  ]}
                >
                  {item.listingType}
                </Text>

                <Text style={globalStyles.itemText}>
                  {item.title}
                </Text>

                <Text
                  style={styles.description}
                  numberOfLines={3}
                >
                  {item.description}
                </Text>

                <Text style={globalStyles.locationText}>
                  {`Location: ${
                    item.location || "Not specified"
                  }`}
                </Text>

                <Text style={globalStyles.locationText}>
                  {`Category: ${
                    item.category || "Not specified"
                  }`}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

      <View style={styles.accountLink}>
        <Link href="/useraccount">
          <Text style={styles.accountLinkText}>
            Go to your account
          </Text>
        </Link>

        <Pressable
          style={styles.logoutButton}
          accessibilityRole="button"
          onPress={Logout}
        >
          <Text style={styles.logoutButtonText}>
            Logout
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

  container: {
    flexGrow: 1,
    alignItems: "stretch",
    padding: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
  },

  intro: {
    marginBottom: spacing.sm,
  },

  eyebrow: {
    color: colors.primary,
    fontSize: 11,
    letterSpacing: 1.6,
    fontWeight: "800",
    marginBottom: 8,
  },

  introCopy: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: -10,
  },

  reportActions: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },

  reportButton: {
    flex: 1,
    minHeight: 90,
    borderRadius: 18,
    padding: spacing.md,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
  },

  reportLostButton: {
    backgroundColor: colors.primary,
  },

  reportFoundButton: {
    backgroundColor: colors.success,
  },

  reportButtonIcon: {
    color: colors.surface,
    fontSize: 26,
    fontWeight: "700",
  },

  reportButtonText: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
  },

  listingCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: spacing.md,
    shadowColor: colors.text,
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    elevation: 2,
  },

  imagePlaceholder: {
    width: "100%",
    height: 150,
    backgroundColor: colors.surfaceMuted,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },

  coverImage: { width: "100%", height: "100%", borderRadius: 14 },

  imageText: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },

  listingType: {
    alignSelf: "flex-start",
    fontSize: 10,
    letterSpacing: 0.8,
    fontWeight: "800",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 10,
  },

  lostType: {
    backgroundColor: colors.dangerSoft,
    color: colors.danger,
  },

  foundType: {
    backgroundColor: colors.successSoft,
    color: colors.success,
  },

  description: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
    marginTop: 6,
    marginBottom: 6,
  },

  stateContainer: {
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingVertical: 30,
  },

  stateText: {
    color: colors.muted,
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
  },

  errorText: {
    color: colors.danger,
    fontSize: 16,
    textAlign: "center",
  },

  retryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
  },

  retryButtonText: {
    color: colors.surface,
    fontWeight: "700",
  },

  accountLink: {
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 20,
  },

  accountLinkText: {
    color: colors.primary,
    fontWeight: "700",
  },

  logoutButton: {
    backgroundColor: colors.danger,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 14,
    marginTop: 16,
    alignItems: "center",
  },

  logoutButtonText: {
    color: colors.surface,
    fontWeight: "700",
  },
});
