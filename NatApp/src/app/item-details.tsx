import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { colors, globalStyles, spacing } from "../constants/styles";
import ContactOwnerForm from "../components/ContactOwnerForm";
import { fetchListings, fetchListingPhotos, type Listing, type ListingPhoto } from "../connection/api";

export default function ItemDetails() {
  const { itemId } = useLocalSearchParams<{ itemId: string }>();

  const [listing, setListing] = useState<Listing | null>(null);
  const [photos, setPhotos] = useState<ListingPhoto[]>([]);
  const [failedPhotos, setFailedPhotos] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadListing() {
      setLoading(true);
      setError("");
      setListing(null);
      setPhotos([]);
      setFailedPhotos([]);

      try {
        const id = Number(itemId);

        if (
          typeof itemId !== "string" ||
          !/^\d+$/.test(itemId) ||
          !Number.isSafeInteger(id) ||
          id <= 0
        ) {
          throw new Error("Invalid listing ID.");
        }

        const listings = await fetchListings();
        const selectedListing = listings.find(
          (item) => item.id === id
        );

        if (!selectedListing) {
          throw new Error("Listing not found.");
        }

        if (active) {
          setListing(selectedListing);
          void (async () => {
            try {
              const result = await fetchListingPhotos(id);
              if (active) setPhotos(result);
            } catch {
              // Photo retrieval failure must not hide listing details.
            }
          })();
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load listing details."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadListing();

    return () => {
      active = false;
    };
  }, [itemId, retryCount]);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.eyebrow}>LISTING DETAILS</Text>

      {loading && (
        <View style={styles.stateContainer}>
          <ActivityIndicator
            size="large"
            color={colors.primary}
            accessibilityLabel="Loading listing details"
          />
          <Text style={styles.stateText}>
            Loading listing details...
          </Text>
        </View>
      )}

      {!loading && error !== "" && (
        <View style={styles.stateContainer}>
          <Text style={styles.errorText}>{error}</Text>

          <Pressable
            style={styles.retryButton}
            accessibilityRole="button"
            onPress={() => setRetryCount((value) => value + 1)}
          >
            <Text style={styles.retryButtonText}>Try Again</Text>
          </Pressable>
        </View>
      )}

      {!loading && error === "" && listing && (
        <>
          <Text style={globalStyles.detailTitle}>
            {listing.listingType === "LOST"
              ? "Lost item"
              : "Found item"}
          </Text>

          {photos.length === 0 ? (
            <View style={globalStyles.largeImagePlaceholder}>
              <Text style={styles.photoLabel}>PHOTO UNAVAILABLE</Text>
            </View>
          ) : (
            photos.map((photo, index) => (
              <View key={photo.id} style={styles.photoFrame}>
                {failedPhotos.includes(photo.id) ? (
                  <Text style={styles.photoLabel}>PHOTO UNAVAILABLE</Text>
                ) : (
                  <Image
                    source={{ uri: photo.imageUrl }}
                    style={styles.photoImage}
                    resizeMode="contain"
                    accessibilityLabel={`Photo ${index + 1} of ${listing.title}`}
                    onError={() => setFailedPhotos((current) => [...current, photo.id])}
                  />
                )}
              </View>
            ))
          )}

          <View style={styles.infoCard}>
            <Text style={styles.name}>{listing.title}</Text>

            <Text style={styles.description}>
              {listing.description || "No description provided."}
            </Text>

            <View style={styles.divider} />

            <Text style={styles.metaLabel}>LOCATION</Text>
            <Text style={globalStyles.detailText}>
              {listing.location || "Not specified"}
            </Text>

            <Text style={styles.metaLabel}>CATEGORY</Text>
            <Text style={globalStyles.detailText}>
              {listing.category || "Not specified"}
            </Text>

            <Text style={styles.metaLabel}>LISTING TYPE</Text>
            <Text style={globalStyles.detailText}>
              {listing.listingType}
            </Text>

            <Text style={styles.metaLabel}>LISTING NUMBER</Text>
            <Text style={globalStyles.detailText}>
              {listing.id}
            </Text>
          </View>

          <View style={styles.contact}>
            <ContactOwnerForm postId={String(listing.id)} />
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "stretch",
    padding: spacing.md,
    paddingBottom: spacing.xl,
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
    marginBottom: 8,
  },
  photoFrame: {
    width: "100%", height: 250, borderRadius: 18,
    backgroundColor: colors.surfaceMuted, overflow: "hidden",
    alignItems: "center", justifyContent: "center", marginBottom: spacing.sm,
  },
  photoImage: { width: "100%", height: "100%" },
  photoLabel: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },
  infoCard: {
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    marginBottom: spacing.md,
  },
  name: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 8,
  },
  description: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  metaLabel: {
    color: colors.muted,
    fontSize: 10,
    letterSpacing: 1.2,
    fontWeight: "800",
    marginTop: 6,
  },
  contact: {
    marginTop: spacing.sm,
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
});
