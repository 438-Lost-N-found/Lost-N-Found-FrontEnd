import React from "react";
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react-native";

import { useLocalSearchParams } from "expo-router";
import ItemDetails from "../app/item-details";
import { fetchListings, fetchListingPhotos, type Listing } from "../connection/api";

jest.mock("expo-router", () => ({
  useLocalSearchParams: jest.fn(),
}));

jest.mock("../connection/api", () => ({
  fetchListings: jest.fn(),
  fetchListingPhotos: jest.fn(),
}));

jest.mock("../components/ContactOwnerForm", () => {
  const { Text } = jest.requireActual("react-native");

  return {
    __esModule: true,
    default: ({ postId }: { postId: string }) => (
      <Text>{`Contact owner for listing ${postId}`}</Text>
    ),
  };
});

const mockFetchListings =
  fetchListings as jest.MockedFunction<typeof fetchListings>;

const mockUseLocalSearchParams =
  useLocalSearchParams as jest.Mock;

const lostListing: Listing = {
  id: 2,
  userId: 2,
  title: "Lost Phone",
  description: "Black phone missing near the library.",
  category: "Electronics",
  location: "Library",
  listingType: "LOST",
  status: "OPEN",
  createdAt: "2026-12-04T07:30:31.724391Z",
};

const foundListing: Listing = {
  id: 3,
  userId: 4,
  title: "Found Backpack",
  description: "Blue backpack found near the student center.",
  category: "Accessories",
  location: "Student Center",
  listingType: "FOUND",
  status: "OPEN",
  createdAt: "2026-12-04T08:00:00Z",
};

describe("ItemDetails Listing Tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockFetchListings.mockReset();
    jest.mocked(fetchListingPhotos).mockReset().mockResolvedValue([]);
    mockUseLocalSearchParams.mockReset();

    mockUseLocalSearchParams.mockReturnValue({
      itemId: "2",
    });

    mockFetchListings.mockResolvedValue([
      lostListing,
      foundListing,
    ]);
  });

  test("Displays a loading state while retrieving listings", async () => {
    mockFetchListings.mockImplementation(
      () => new Promise<Listing[]>(() => {})
    );

    await render(<ItemDetails />);

    expect(
      screen.getByText("Loading listing details...")
    ).toBeTruthy();

    expect(mockFetchListings).toHaveBeenCalledTimes(1);
  });

  test("Displays the actual selected listing information", async () => {
    await render(<ItemDetails />);

    await waitFor(() => {
      expect(
        screen.getByText("Lost Phone")
      ).toBeTruthy();

      expect(
        screen.getByText(
          "Black phone missing near the library."
        )
      ).toBeTruthy();

      expect(screen.getByText("Library")).toBeTruthy();
      expect(screen.getByText("Electronics")).toBeTruthy();
      expect(screen.getByText("LOST")).toBeTruthy();
      expect(screen.getByText("Lost item")).toBeTruthy();
      expect(screen.getByText("2")).toBeTruthy();

      expect(mockFetchListings).toHaveBeenCalledTimes(1);
    });
  });

  test("Displays the correct found listing based on its ID", async () => {
    mockUseLocalSearchParams.mockReturnValue({
      itemId: "3",
    });

    await render(<ItemDetails />);

    await waitFor(() => {
      expect(
        screen.getByText("Found Backpack")
      ).toBeTruthy();

      expect(
        screen.getByText(
          "Blue backpack found near the student center."
        )
      ).toBeTruthy();

      expect(screen.getByText("Found item")).toBeTruthy();
      expect(screen.getByText("FOUND")).toBeTruthy();
      expect(screen.getByText("Student Center")).toBeTruthy();
      expect(screen.getByText("Accessories")).toBeTruthy();
      expect(screen.getByText("3")).toBeTruthy();

      expect(
        screen.queryByText("Lost Phone")
      ).toBeNull();
    });
  });

  test("Passes the correct listing ID to ContactOwnerForm", async () => {
    await render(<ItemDetails />);

    await waitFor(() => {
      expect(
        screen.getByText("Contact owner for listing 2")
      ).toBeTruthy();
    });
  });

  test("Displays an error when the listing does not exist", async () => {
    mockUseLocalSearchParams.mockReturnValue({
      itemId: "999",
    });

    await render(<ItemDetails />);

    await waitFor(() => {
      expect(
        screen.getByText("Listing not found.")
      ).toBeTruthy();

      expect(
        screen.getByText("Try Again")
      ).toBeTruthy();

      expect(
        screen.queryByText("Lost Phone")
      ).toBeNull();
    });
  });

  test("Rejects an invalid listing ID without calling the API", async () => {
    mockUseLocalSearchParams.mockReturnValue({
      itemId: "invalid",
    });

    await render(<ItemDetails />);

    await waitFor(() => {
      expect(
        screen.getByText("Invalid listing ID.")
      ).toBeTruthy();
    });

    expect(mockFetchListings).not.toHaveBeenCalled();
  });

  test("Rejects a missing listing ID", async () => {
    mockUseLocalSearchParams.mockReturnValue({});

    await render(<ItemDetails />);

    await waitFor(() => {
      expect(
        screen.getByText("Invalid listing ID.")
      ).toBeTruthy();
    });

    expect(mockFetchListings).not.toHaveBeenCalled();
  });

  test("Displays an error when the API request fails", async () => {
    mockFetchListings.mockRejectedValue(
      new Error("Unable to load listings.")
    );

    await render(<ItemDetails />);

    await waitFor(() => {
      expect(
        screen.getByText("Unable to load listings.")
      ).toBeTruthy();

      expect(
        screen.getByText("Try Again")
      ).toBeTruthy();
    });
  });

  test("Successfully reloads the listing after retrying", async () => {
    mockFetchListings
      .mockRejectedValueOnce(
        new Error("Unable to load listings.")
      )
      .mockResolvedValueOnce([lostListing]);

    await render(<ItemDetails />);

    await waitFor(() => {
      expect(
        screen.getByText("Unable to load listings.")
      ).toBeTruthy();

      expect(
        screen.getByText("Try Again")
      ).toBeTruthy();
    });

    await fireEvent.press(
      screen.getByText("Try Again")
    );

    await waitFor(() => {
      expect(
        screen.getByText("Lost Phone")
      ).toBeTruthy();

      expect(mockFetchListings).toHaveBeenCalledTimes(2);

      expect(
        screen.queryByText("Unable to load listings.")
      ).toBeNull();
    });
  });

  test("Displays fallback text when optional information is missing", async () => {
    mockFetchListings.mockResolvedValue([
      {
        ...lostListing,
        description: "",
        category: null,
        location: null,
      },
    ]);

    await render(<ItemDetails />);

    await waitFor(() => {
      expect(
        screen.getByText("Lost Phone")
      ).toBeTruthy();

      expect(
        screen.getByText("No description provided.")
      ).toBeTruthy();

      expect(
        screen.getAllByText("Not specified")
      ).toHaveLength(2);
    });
  });

  test("Displays a stored listing photo", async () => {
    jest.mocked(fetchListingPhotos).mockImplementation(async (id) => id === 2 ? [{
      id: 1, listingId: 2, imageUrl: "https://example.com/photo.jpg",
      contentType: "image/jpeg", fileSize: 100, displayOrder: 0,
      coverPhoto: true, createdAt: null,
    }] : []);
    await render(<ItemDetails />);
    await waitFor(() => {
      expect(screen.getByLabelText("Photo 1 of Lost Phone")).toBeTruthy();
    });
  });

  test("Preserves listing information when photo retrieval fails", async () => {
    jest.mocked(fetchListingPhotos).mockRejectedValue(new Error("Storage unavailable"));
    await render(<ItemDetails />);
    await waitFor(() => {
      expect(screen.getByText("Lost Phone")).toBeTruthy();
      expect(screen.getAllByText("PHOTO UNAVAILABLE").length).toBeGreaterThan(0);
    });
  });
});
