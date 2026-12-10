import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import * as ImagePicker from "expo-image-picker";

import {
  colors,
  globalStyles,
  spacing,
} from "../constants/styles";

import {
  createListing,
  uploadListingPhoto,
  type ListingType,
} from "../connection/api";

const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

interface SelectedImage {
  id: string;
  uri: string;
  fileName: string;
  mimeType: string;
  fileSize: number | null;
  file?: File;
}

function resolveMimeType(
  asset: ImagePicker.ImagePickerAsset
): string | null {
  const providedType =
    asset.mimeType || asset.file?.type;

  if (providedType) {
    return providedType.toLowerCase();
  }

  const fileName = (
    asset.fileName || asset.uri
  )
    .split("?")[0]
    .toLowerCase();

  if (
    fileName.endsWith(".jpg") ||
    fileName.endsWith(".jpeg")
  ) {
    return "image/jpeg";
  }

  if (fileName.endsWith(".png")) {
    return "image/png";
  }

  if (fileName.endsWith(".webp")) {
    return "image/webp";
  }

  return null;
}

function getFileExtension(
  mimeType: string
): string {
  switch (mimeType) {
    case "image/png":
      return "png";

    case "image/webp":
      return "webp";

    default:
      return "jpg";
  }
}

export default function CreateListingScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    listingType?: string;
  }>();

  const [listingType, setListingType] =
    useState<ListingType>(
      params.listingType === "FOUND"
        ? "FOUND"
        : "LOST"
    );

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");

  const [images, setImages] =
    useState<SelectedImage[]>([]);

  const [imageError, setImageError] =
    useState("");

  const [pickingImages, setPickingImages] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState("");

  const [createdListingId, setCreatedListingId] =
    useState<number | null>(null);

  const [uploadedImageIds, setUploadedImageIds] =
    useState<string[]>([]);

  const [uploadProgress, setUploadProgress] =
    useState("");

  const submissionLock = useRef(false);
  const imagePickerLock = useRef(false);
  const nextImageId = useRef(0);

  const createdListingIdRef =
    useRef<number | null>(null);

  const uploadedImageIdsRef =
    useRef<Set<string>>(new Set());

  const itemTypeLabel =
    listingType === "LOST" ? "Lost" : "Found";

  const remainingImageSlots =
    MAX_IMAGES - images.length;

  const formDisabled =
    submitting || pickingImages;

  const listingAlreadyCreated =
    createdListingId !== null;

  const fieldsDisabled =
    formDisabled || listingAlreadyCreated;

  function validateForm(): string | null {
    if (!title.trim()) {
      return "Item title is required.";
    }

    if (title.trim().length > 150) {
      return "Title must be 150 characters or fewer.";
    }

    if (!description.trim()) {
      return "Description is required.";
    }

    if (category.trim().length > 50) {
      return "Category must be 50 characters or fewer.";
    }

    if (location.trim().length > 255) {
      return "Location must be 255 characters or fewer.";
    }

    return null;
  }

  async function handlePickImages() {
    if (
      submissionLock.current ||
      imagePickerLock.current
    ) {
      return;
    }

    setImageError("");

    if (remainingImageSlots <= 0) {
      setImageError(
        `You can select up to ${MAX_IMAGES} images.`
      );

      return;
    }

    imagePickerLock.current = true;
    setPickingImages(true);

    try {
      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsMultipleSelection: true,
          selectionLimit: remainingImageSlots,
          allowsEditing: false,
          quality: 1,
        });

      if (result.canceled) {
        return;
      }

      const acceptedImages: SelectedImage[] = [];
      const rejectedImages: string[] = [];

      const existingUris = new Set(
        images.map((image) => image.uri)
      );

      for (const asset of result.assets) {
        if (
          acceptedImages.length >=
          remainingImageSlots
        ) {
          rejectedImages.push(
            `You can select up to ${MAX_IMAGES} images.`
          );

          break;
        }

        if (!asset.uri) {
          rejectedImages.push(
            "An image could not be read."
          );

          continue;
        }

        const mimeType = resolveMimeType(asset);

        if (
          !mimeType ||
          !ALLOWED_IMAGE_TYPES.includes(mimeType)
        ) {
          rejectedImages.push(
            "Only JPEG, PNG and WebP images are supported."
          );

          continue;
        }

        const fileSize =
          asset.file?.size ??
          asset.fileSize ??
          null;

        if (fileSize === null) {
          rejectedImages.push(
            "An image's file size could not be verified."
          );

          continue;
        }

        if (
          !Number.isFinite(fileSize) ||
          fileSize <= 0
        ) {
          rejectedImages.push(
            "An image is empty or invalid."
          );

          continue;
        }

        if (fileSize > MAX_IMAGE_SIZE) {
          rejectedImages.push(
            "Each image must be 5 MB or smaller."
          );

          continue;
        }

        if (existingUris.has(asset.uri)) {
          rejectedImages.push(
            "This image has already been selected."
          );

          continue;
        }

        nextImageId.current += 1;

        const id =
          `listing-image-${nextImageId.current}`;

        const fileName =
          asset.fileName ||
          asset.file?.name ||
          `${id}.${getFileExtension(mimeType)}`;

        acceptedImages.push({
          id,
          uri: asset.uri,
          fileName,
          mimeType,
          fileSize,
          file: asset.file,
        });

        existingUris.add(asset.uri);
      }

      if (acceptedImages.length > 0) {
        setImages((currentImages) =>
          [
            ...currentImages,
            ...acceptedImages,
          ].slice(0, MAX_IMAGES)
        );
      }

      if (rejectedImages.length > 0) {
        setImageError(
          [...new Set(rejectedImages)].join(" ")
        );
      }
    } catch {
      setImageError(
        "Unable to select images. Please try again."
      );
    } finally {
      imagePickerLock.current = false;
      setPickingImages(false);
    }
  }

  function handleRemoveImage(imageId: string) {
    if (
      submissionLock.current ||
      imagePickerLock.current ||
      uploadedImageIdsRef.current.has(imageId)
    ) {
      return;
    }

    setImages((currentImages) =>
      currentImages.filter(
        (image) => image.id !== imageId
      )
    );

    setImageError("");
    setError("");
  }

  async function handleSubmit() {
    if (
      submissionLock.current ||
      imagePickerLock.current
    ) {
      return;
    }

    setError("");
    setImageError("");

    if (createdListingIdRef.current === null) {
      const validationError = validateForm();

      if (validationError) {
        setError(validationError);
        return;
      }
    }

    submissionLock.current = true;
    setSubmitting(true);

    try {
      let listingId = createdListingIdRef.current;

      // Create the listing only once.
      if (listingId === null) {
        const listing = await createListing({
          title: title.trim(),
          description: description.trim(),
          category: category.trim() || null,
          location: location.trim() || null,
          listingType,
        });

        listingId = listing.id;

        createdListingIdRef.current = listingId;
        setCreatedListingId(listingId);
      }

      // Upload photos sequentially so that the first
      // successful image becomes the cover photo.
      for (let index = 0; index < images.length; index++) {
        const image = images[index];

        // Do not upload previously confirmed photos again.
        if (uploadedImageIdsRef.current.has(image.id)) {
          continue;
        }

        setUploadProgress(
          `Uploading photo ${index + 1} of ${images.length}...`
        );

        await uploadListingPhoto(listingId, {
          uri: image.uri,
          fileName: image.fileName,
          mimeType: image.mimeType,
          fileSize: image.fileSize,
          file: image.file,
        });

        uploadedImageIdsRef.current.add(image.id);

        setUploadedImageIds(
          Array.from(uploadedImageIdsRef.current)
        );
      }

      setUploadProgress("");

      router.replace("/homepage");

    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : "Unable to publish your listing. Please try again.";

      if (createdListingIdRef.current !== null) {
        setError(
          `Your listing was created, but publishing could not finish. ${message} You can retry the remaining photos without creating another listing.`
        );
      } else {
        setError(message);
      }
    } finally {
      submissionLock.current = false;
      setSubmitting(false);
      setUploadProgress("");
    }
  }

  function handleCancel() {
    if (
      submissionLock.current ||
      imagePickerLock.current
    ) {
      return;
    }

    // If the listing already exists, return to the
    // homepage without creating another listing.
    if (createdListingIdRef.current !== null) {
      router.replace("/homepage");
      return;
    }

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/homepage");
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={
        Platform.OS === "ios"
          ? "padding"
          : undefined
      }
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.intro}>
          <Text style={styles.eyebrow}>
            COMMUNITY BOARD
          </Text>

          <Text style={globalStyles.title}>
            Report a {itemTypeLabel.toLowerCase()} item.
          </Text>

          <Text style={styles.introCopy}>
            Help reconnect lost belongings with
            their owners.
          </Text>
        </View>

        <View style={styles.formCard}>
          {listingAlreadyCreated && (
            <View style={styles.previewNotice}>
              <Text style={styles.previewNoticeText}>
                Your listing has been created.
                Remaining photos can still be uploaded.
                Your listing information is saved.
              </Text>
            </View>
          )}

          <Text style={styles.label}>
            Listing type
          </Text>

          <View style={styles.typeRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Lost Item"
              accessibilityState={{
                selected: listingType === "LOST",
                disabled: fieldsDisabled,
              }}
              disabled={fieldsDisabled}
              style={[
                styles.typeButton,
                listingType === "LOST" &&
                  styles.selectedTypeButton,
              ]}
              onPress={() => setListingType("LOST")}
            >
              <Text
                style={[
                  styles.typeButtonText,
                  listingType === "LOST" &&
                    styles.selectedTypeText,
                ]}
              >
                Lost Item
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Found Item"
              accessibilityState={{
                selected: listingType === "FOUND",
                disabled: fieldsDisabled,
              }}
              disabled={fieldsDisabled}
              style={[
                styles.typeButton,
                listingType === "FOUND" &&
                  styles.selectedTypeButton,
              ]}
              onPress={() => setListingType("FOUND")}
            >
              <Text
                style={[
                  styles.typeButtonText,
                  listingType === "FOUND" &&
                    styles.selectedTypeText,
                ]}
              >
                Found Item
              </Text>
            </Pressable>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>
              Item title *
            </Text>

            <TextInput
              accessibilityLabel="Item title"
              style={styles.input}
              placeholder={
                listingType === "LOST"
                  ? "e.g. Lost black backpack"
                  : "e.g. Found water bottle"
              }
              placeholderTextColor={colors.muted}
              value={title}
              onChangeText={setTitle}
              maxLength={150}
              editable={!fieldsDisabled}
            />

            <Text style={styles.characterCount}>
              {title.length}/150
            </Text>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>
              Description *
            </Text>

            <TextInput
              accessibilityLabel="Description"
              style={[
                styles.input,
                styles.descriptionInput,
              ]}
              placeholder="Describe the item, including its color and identifying features."
              placeholderTextColor={colors.muted}
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
              editable={!fieldsDisabled}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>
              Category (optional)
            </Text>

            <TextInput
              accessibilityLabel="Category"
              style={styles.input}
              placeholder="e.g. Electronics, Bags, Clothing"
              placeholderTextColor={colors.muted}
              value={category}
              onChangeText={setCategory}
              maxLength={50}
              editable={!fieldsDisabled}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>
              Location (optional)
            </Text>

            <TextInput
              accessibilityLabel="Location"
              style={styles.input}
              placeholder={
                listingType === "LOST"
                  ? "Where did you lose the item?"
                  : "Where did you find the item?"
              }
              placeholderTextColor={colors.muted}
              value={location}
              onChangeText={setLocation}
              maxLength={255}
              editable={!fieldsDisabled}
            />
          </View>

          {/* Image selection and upload section */}

          <View style={styles.imageSection}>
            <Text style={styles.label}>
              Item photos (optional)
            </Text>

            <Text style={styles.imageDescription}>
              Add clear photos to help others
              identify the item.
            </Text>

            {images.length > 0 && (
              <View style={styles.imageGrid}>
                {images.map((image, index) => {
                  const uploaded =
                    uploadedImageIds.includes(image.id);

                  return (
                    <View
                      key={image.id}
                      style={styles.imageCard}
                    >
                      <Image
                        source={{ uri: image.uri }}
                        style={styles.imagePreview}
                        resizeMode="cover"
                        accessibilityLabel={
                          `Selected photo ${index + 1}`
                        }
                      />

                      {!uploaded && (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={
                            `Remove photo ${index + 1}`
                          }
                          disabled={formDisabled}
                          accessibilityState={{
                            disabled: formDisabled,
                          }}
                          style={[
                            styles.removeImageButton,
                            formDisabled &&
                              styles.disabledButton,
                          ]}
                          onPress={() =>
                            handleRemoveImage(image.id)
                          }
                        >
                          <Text
                            style={styles.removeImageText}
                          >
                            {"\u00D7"}
                          </Text>
                        </Pressable>
                      )}

                      {index === 0 && (
                        <View
                          style={styles.coverImageBadge}
                        >
                          <Text
                            style={styles.coverImageText}
                          >
                            Cover photo
                          </Text>
                        </View>
                      )}

                      {uploaded && (
                        <View
                          style={styles.uploadedImageBadge}
                        >
                          <Text
                            style={styles.uploadedImageText}
                          >
                            Uploaded
                          </Text>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            )}

            {images.length < MAX_IMAGES && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Add Photos"
                accessibilityState={{
                  disabled: formDisabled,
                  busy: pickingImages,
                }}
                disabled={formDisabled}
                style={[
                  styles.addImagesButton,
                  formDisabled &&
                    styles.disabledButton,
                ]}
                onPress={() => {
                  void handlePickImages();
                }}
              >
                {pickingImages ? (
                  <>
                    <ActivityIndicator
                      size="small"
                      color={colors.primary}
                    />

                    <Text
                      style={styles.addImagesText}
                    >
                      Selecting photos...
                    </Text>
                  </>
                ) : (
                  <>
                    <Text
                      style={styles.addImagesIcon}
                    >
                      +
                    </Text>

                    <Text
                      style={styles.addImagesText}
                    >
                      Add Photos
                    </Text>

                    <Text
                      style={styles.imagePickerHint}
                    >
                      Select images from your device
                    </Text>
                  </>
                )}
              </Pressable>
            )}

            <View style={styles.imageMetadata}>
              <Text style={styles.imageCount}>
                {images.length} of {MAX_IMAGES} photos
                selected
              </Text>

              <Text style={styles.imagePickerHint}>
                JPEG, PNG or WebP
                {" \u00B7 "}
                5 MB per image
              </Text>
            </View>

            <Text style={styles.privacyNote}>
              Avoid photos containing faces, student
              ID cards, addresses, location metadata,
              or other private information.
            </Text>

            {images.length > 0 &&
              !listingAlreadyCreated && (
                <View style={styles.previewNotice}>
                  <Text style={styles.previewNoticeText}>
                    Your photos will be uploaded when
                    you publish this listing.
                    The first photo will be used as
                    the cover image.
                  </Text>
                </View>
              )}

            {listingAlreadyCreated &&
              images.length > 0 && (
                <View style={styles.previewNotice}>
                  <Text style={styles.previewNoticeText}>
                    {uploadedImageIds.length} of{" "}
                    {images.length} photos uploaded.
                  </Text>
                </View>
              )}

            {imageError !== "" && (
              <View
                style={styles.errorContainer}
                accessibilityRole="alert"
                accessibilityLiveRegion="polite"
              >
                <Text style={styles.errorText}>
                  {imageError}
                </Text>
              </View>
            )}
          </View>

          <Text style={styles.requiredNote}>
            * Required fields
          </Text>

          <Text style={styles.privacyNote}>
            Avoid including private contact information,
            passwords, or other sensitive details.
          </Text>

          {error !== "" && (
            <View
              style={styles.errorContainer}
              accessibilityRole="alert"
              accessibilityLiveRegion="polite"
            >
              <Text style={styles.errorText}>
                {error}
              </Text>
            </View>
          )}

          {uploadProgress !== "" && (
            <View style={styles.progressContainer}>
              <ActivityIndicator
                size="small"
                color={colors.primary}
              />

              <Text
                style={styles.progressText}
                accessibilityLiveRegion="polite"
              >
                {uploadProgress}
              </Text>
            </View>
          )}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              listingAlreadyCreated && !submitting
                ? "Retry Photo Uploads"
                : `Publish ${itemTypeLabel} Item`
            }
            accessibilityState={{
              disabled: formDisabled,
              busy: submitting,
            }}
            disabled={formDisabled}
            style={[
              styles.submitButton,
              formDisabled &&
                styles.disabledButton,
            ]}
            onPress={() => {
              void handleSubmit();
            }}
          >
            {submitting ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator
                  size="small"
                  color={colors.surface}
                />

                <Text style={styles.submitButtonText}>
                  Publishing...
                </Text>
              </View>
            ) : (
              <Text style={styles.submitButtonText}>
                {listingAlreadyCreated
                  ? "Retry Photo Uploads"
                  : `Publish ${itemTypeLabel} Item`}
              </Text>
            )}
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              listingAlreadyCreated
                ? "Return to Homepage"
                : "Cancel"
            }
            disabled={formDisabled}
            accessibilityState={{
              disabled: formDisabled,
            }}
            style={[
              styles.cancelButton,
              formDisabled &&
                styles.disabledButton,
            ]}
            onPress={handleCancel}
          >
            <Text style={styles.cancelButtonText}>
              {listingAlreadyCreated
                ? "Return to Homepage"
                : "Cancel"}
            </Text>
          </Pressable>

          {listingAlreadyCreated && !submitting && (
            <Text style={styles.privacyNote}>
              Returning to the homepage will keep
              your saved listing and any successfully
              uploaded photos. Remaining photos will
              not be uploaded.
            </Text>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },

  scrollView: {
    flex: 1,
    backgroundColor: colors.background,
  },

  container: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
    padding: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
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

  formCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: spacing.lg,
    gap: spacing.md,
  },

  label: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700",
  },

  typeRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },

  typeButton: {
    flex: 1,
    minHeight: 48,
    backgroundColor: colors.surfaceMuted,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.sm,
  },

  selectedTypeButton: {
    backgroundColor: colors.primary,
  },

  typeButtonText: {
    color: colors.text,
    fontWeight: "700",
    fontSize: 15,
  },

  selectedTypeText: {
    color: colors.surface,
  },

  field: {
    gap: spacing.xs,
  },

  input: {
    minHeight: 48,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.text,
    fontSize: 15,
  },

  descriptionInput: {
    minHeight: 120,
  },

  characterCount: {
    color: colors.muted,
    fontSize: 12,
    textAlign: "right",
  },

  imageSection: {
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },

  imageDescription: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
  },

  imageGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },

  imageCard: {
    width: "47%",
    maxWidth: 200,
    aspectRatio: 1,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    position: "relative",
  },

  imagePreview: {
    width: "100%",
    height: "100%",
  },

  removeImageButton: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primaryDark,
    alignItems: "center",
    justifyContent: "center",
  },

  removeImageText: {
    color: colors.surface,
    fontSize: 25,
    lineHeight: 28,
    fontWeight: "700",
  },

  coverImageBadge: {
    position: "absolute",
    bottom: 8,
    left: 8,
    backgroundColor: colors.primaryDark,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },

  coverImageText: {
    color: colors.surface,
    fontSize: 11,
    fontWeight: "700",
  },

  uploadedImageBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: colors.success,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },

  uploadedImageText: {
    color: colors.surface,
    fontSize: 11,
    fontWeight: "700",
  },

  addImagesButton: {
    minHeight: 135,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.background,
    padding: spacing.lg,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
  },

  addImagesIcon: {
    color: colors.primary,
    fontSize: 34,
    lineHeight: 38,
    fontWeight: "600",
  },

  addImagesText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: "700",
  },

  imagePickerHint: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
  },

  imageMetadata: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: spacing.xs,
  },

  imageCount: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "600",
  },

  previewNotice: {
    backgroundColor: colors.successSoft,
    borderRadius: 12,
    padding: spacing.md,
  },

  previewNoticeText: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 19,
  },

  requiredNote: {
    color: colors.muted,
    fontSize: 12,
  },

  privacyNote: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
  },

  errorContainer: {
    backgroundColor: colors.dangerSoft,
    borderRadius: 12,
    padding: spacing.md,
  },

  errorText: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
  },

  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.successSoft,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.sm,
  },

  progressText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: "600",
  },

  submitButton: {
    backgroundColor: colors.primary,
    minHeight: 50,
    borderRadius: 14,
    padding: spacing.md,
    alignItems: "center",
    justifyContent: "center",
  },

  submitButtonText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: "700",
  },

  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },

  disabledButton: {
    opacity: 0.6,
  },

  cancelButton: {
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.sm,
  },

  cancelButtonText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: "700",
  },
});