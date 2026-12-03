import { useEffect, useState } from "react";
import {
  Text,
  View,
  Pressable,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { Link, useRouter } from "expo-router";
import { globalStyles } from "../constants/styles";
import { fetchListings, type Listing } from "../connection/api";

export default function Homepage() {
  const router = useRouter();

  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // Retrieve listings when the screen opens or the user retries.
  useEffect(() => {
    let active = true;

    async function loadListings() {
      setLoading(true);
      setError("");

      try {
        const data = await fetchListings();

        if (active) {
          setListings(data);
        }
      } catch (error) {
        if (active) {
          setError(
            error instanceof Error
              ? error.message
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
  }, [retryCount]);

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.container}
    >
      <Text style={globalStyles.title}>
        Lost and Found Items
      </Text>

      {/* Loading state */}
      {loading && (
        <View style={styles.stateContainer}>
          <ActivityIndicator
            size="large"
            color="#123B4A"
            accessibilityLabel="Loading listings"
          />

          <Text style={globalStyles.text}>
            Loading listings...
          </Text>
        </View>
      )}

      {/* Error state */}
      {!loading && error !== "" && (
        <View style={styles.stateContainer}>
          <Text style={styles.errorText}>
            {error}
          </Text>

          <Pressable
            style={styles.retryButton}
            accessibilityRole="button"
            onPress={() =>
              setRetryCount((previous) => previous + 1)
            }
          >
            <Text style={styles.retryButtonText}>
              Try Again
            </Text>
          </Pressable>
        </View>
      )}

      {/* Empty state */}
      {!loading && error === "" && listings.length === 0 && (
        <View style={styles.stateContainer}>
          <Text style={globalStyles.text}>
            No listings found.
          </Text>

          <Text style={globalStyles.text}>
            Check back later for lost and found items.
          </Text>
        </View>
      )}

      {/* Listing cards */}
      {!loading && error === "" && listings.length > 0 && (
        <View style={globalStyles.cardRow}>
          {listings.map((item) => (
            <Pressable
              key={item.id}
              style={[globalStyles.itemCard, styles.listingCard]}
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
                <Text style={globalStyles.text}>
                  No image available
                </Text>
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

              <Text style={styles.description} numberOfLines={3}>
                {item.description}
              </Text>

              <Text style={globalStyles.locationText}>
                Location: {item.location || "Not specified"}
              </Text>

              <Text style={globalStyles.locationText}>
                Category: {item.category || "Not specified"}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      <View style={styles.accountLink}>
        <Link href="/useraccount">
          Go to User Account
        </Link>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: "#DFF3FF",
  },

  container: {
    flexGrow: 1,
    alignItems: "center",
    padding: 30,
  },

  listingCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#123B4A",
    borderRadius: 8,
    padding: 12,
  },

  imagePlaceholder: {
    width: "100%",
    height: 130,
    backgroundColor: "#F0F4F7",
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },

  listingType: {
    alignSelf: "flex-start",
    fontSize: 12,
    fontWeight: "bold",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 8,
  },

  lostType: {
    backgroundColor: "#FDE8E8",
    color: "#A61B1B",
  },

  foundType: {
    backgroundColor: "#DDF5E3",
    color: "#176B35",
  },

  description: {
    fontSize: 14,
    color: "#123B4A",
    marginTop: 6,
    marginBottom: 6,
  },

  stateContainer: {
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingVertical: 30,
  },

  errorText: {
    color: "#A61B1B",
    fontSize: 16,
    textAlign: "center",
  },

  retryButton: {
    backgroundColor: "#123B4A",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 6,
  },

  retryButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },

  accountLink: {
    marginTop: 30,
    marginBottom: 20,
  },
});
