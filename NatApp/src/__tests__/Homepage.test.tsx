import React from "react";
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react-native";

import Homepage from "../app/homepage";
import {
  fetchListings,
  fetchListingPhotos,
  type Listing,
} from "../connection/api";

const mockPush = jest.fn();
const mockReplace = jest.fn();

let mockIsFocused = true;

jest.mock("../connection/api", () => ({
  fetchListings: jest.fn(),
  fetchListingPhotos: jest.fn(),
}));

jest.mock("expo-router", () => {
  const React = jest.requireActual("react");
  const { Text } = jest.requireActual("react-native");

  return {
    useRouter: () => ({
      push: mockPush,
      replace: mockReplace,
    }),

    useFocusEffect: (callback: React.EffectCallback) => {
      React.useEffect(() => {
        if (mockIsFocused) {
          return callback();
        }
      }, [callback, mockIsFocused]);
    },

    Link: ({ children }: { children: React.ReactNode }) => (
      <Text>{children}</Text>
    ),
  };
});

const mockFetchListings =
  fetchListings as jest.MockedFunction<typeof fetchListings>;

const mockListings: Listing[] = [
  {
    id: 101,
    userId: 1,
    title: "Lost Backpack",
    description: "Black backpack with a laptop inside.",
    category: "Bags",
    location: "Library",
    listingType: "LOST",
    status: "OPEN",
    createdAt: "2026-12-01T10:00:00Z",
  },
  {
    id: 102,
    userId: 2,
    title: "Found Water Bottle",
    description: "Blue reusable water bottle.",
    category: "Other",
    location: "Student Center",
    listingType: "FOUND",
    status: "OPEN",
    createdAt: "2026-12-01T11:00:00Z",
  },
];

describe("Homepage Listing Tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFetchListings.mockReset();
    jest.mocked(fetchListingPhotos).mockReset().mockResolvedValue([]);
    mockIsFocused = true;
  });

  test("Displays a loading state while retrieving listings", async () => {
    mockFetchListings.mockImplementation(
      () => new Promise<Listing[]>(() => {})
    );

    await render(<Homepage />);

    expect(
      screen.getByText("Loading listings...")
    ).toBeTruthy();

    expect(mockFetchListings).toHaveBeenCalledTimes(1);
  });

  test("Displays lost and found listings returned by the API", async () => {
    mockFetchListings.mockResolvedValue(mockListings);

    await render(<Homepage />);

    await waitFor(() => {
      expect(
        screen.getByText("Lost Backpack")
      ).toBeTruthy();

      expect(
        screen.getByText("Found Water Bottle")
      ).toBeTruthy();

      expect(screen.getByText("LOST")).toBeTruthy();
      expect(screen.getByText("FOUND")).toBeTruthy();
    });
  });

  test("Displays listing descriptions, locations and categories", async () => {
    mockFetchListings.mockResolvedValue(mockListings);

    await render(<Homepage />);

    await waitFor(() => {
      expect(
        screen.getByText(
          "Black backpack with a laptop inside."
        )
      ).toBeTruthy();

      expect(
        screen.getByText("Location: Library")
      ).toBeTruthy();

      expect(
        screen.getByText("Category: Bags")
      ).toBeTruthy();
    });
  });

  test("Displays an empty state when no listings exist", async () => {
    mockFetchListings.mockResolvedValue([]);

    await render(<Homepage />);

    await waitFor(() => {
      expect(
        screen.getByText("No listings found.")
      ).toBeTruthy();
    });
  });

  test("Displays an error when the API request fails", async () => {
    mockFetchListings.mockRejectedValue(
      new Error("Unable to load listings.")
    );

    await render(<Homepage />);

    await waitFor(() => {
      expect(
        screen.getByText("Unable to load listings.")
      ).toBeTruthy();

      expect(
        screen.getByText("Try Again")
      ).toBeTruthy();
    });
  });

  test("Retries the API request after an error", async () => {
    mockFetchListings
      .mockRejectedValueOnce(
        new Error("Unable to load listings.")
      )
      .mockResolvedValueOnce(mockListings);

    await render(<Homepage />);

    await waitFor(() => {
      expect(
        screen.getByText("Try Again")
      ).toBeTruthy();
    });

    await fireEvent.press(
      screen.getByText("Try Again")
    );

    await waitFor(() => {
      expect(
        screen.getByText("Lost Backpack")
      ).toBeTruthy();

      expect(mockFetchListings).toHaveBeenCalledTimes(2);
    });
  });

  test("Navigates to item details using the actual listing ID", async () => {
    mockFetchListings.mockResolvedValue(mockListings);

    await render(<Homepage />);

    await waitFor(() => {
      expect(
        screen.getByLabelText("View Lost Backpack")
      ).toBeTruthy();
    });

    await fireEvent.press(
      screen.getByLabelText("View Lost Backpack")
    );

    expect(mockPush).toHaveBeenCalledWith({
      pathname: "/item-details",
      params: {
        itemId: "101",
      },
    });
  });

  test("Handles missing listing locations and categories", async () => {
    mockFetchListings.mockResolvedValue([
      {
        ...mockListings[0],
        location: null,
        category: null,
      },
    ]);

    await render(<Homepage />);

    await waitFor(() => {
      expect(
        screen.getByText("Location: Not specified")
      ).toBeTruthy();

      expect(
        screen.getByText("Category: Not specified")
      ).toBeTruthy();
    });
  });

  test("Displays both listing creation buttons", async () => {
    mockFetchListings.mockResolvedValue([]);

    await render(<Homepage />);

    expect(
      screen.getByLabelText("Report Lost Item")
    ).toBeTruthy();

    expect(
      screen.getByLabelText("Report Found Item")
    ).toBeTruthy();
  });

  test("Navigates to create a LOST listing", async () => {
    mockFetchListings.mockResolvedValue([]);

    await render(<Homepage />);

    await fireEvent.press(
      screen.getByLabelText("Report Lost Item")
    );

    expect(mockPush).toHaveBeenCalledWith({
      pathname: "/create-listing",
      params: {
        listingType: "LOST",
      },
    });
  });

  test("Navigates to create a FOUND listing", async () => {
    mockFetchListings.mockResolvedValue([]);

    await render(<Homepage />);

    await fireEvent.press(
      screen.getByLabelText("Report Found Item")
    );

    expect(mockPush).toHaveBeenCalledWith({
      pathname: "/create-listing",
      params: {
        listingType: "FOUND",
      },
    });
  });

  test("Allows listing creation when no listings exist", async () => {
    mockFetchListings.mockResolvedValue([]);

    await render(<Homepage />);

    await waitFor(() => {
      expect(
        screen.getByText("No listings found.")
      ).toBeTruthy();
    });

    await fireEvent.press(
      screen.getByLabelText("Report Lost Item")
    );

    expect(mockPush).toHaveBeenCalledWith({
      pathname: "/create-listing",
      params: {
        listingType: "LOST",
      },
    });
  });

  test("Refreshes listings when the homepage regains focus", async () => {
    const newListing: Listing = {
      id: 103,
      userId: 1,
      title: "Newly Found Keys",
      description: "A set of keys.",
      category: "Other",
      location: "Library",
      listingType: "FOUND",
      status: "OPEN",
      createdAt: "2026-12-09T12:00:00Z",
    };

    mockFetchListings
      .mockResolvedValueOnce(mockListings)
      .mockResolvedValueOnce([
        newListing,
        ...mockListings,
      ]);

    const { rerender } = await render(<Homepage />);

    await waitFor(() => {
      expect(
        screen.getByText("Lost Backpack")
      ).toBeTruthy();
    });

    expect(mockFetchListings).toHaveBeenCalledTimes(1);

    mockIsFocused = false;

    await rerender(<Homepage />);

    expect(mockFetchListings).toHaveBeenCalledTimes(1);

    mockIsFocused = true;

    await rerender(<Homepage />);

    await waitFor(() => {
      expect(
        screen.getByText("Newly Found Keys")
      ).toBeTruthy();

      expect(mockFetchListings).toHaveBeenCalledTimes(2);
    });
  });

  test("Displays a stored listing photo", async () => {
    mockFetchListings.mockResolvedValue(mockListings);
    jest.mocked(fetchListingPhotos).mockImplementation(async (id) => id === 101 ? [{
      id: 1, listingId: 101, imageUrl: "https://example.com/photo.jpg",
      contentType: "image/jpeg", fileSize: 100, displayOrder: 0,
      coverPhoto: true, createdAt: null,
    }] : []);
    await render(<Homepage />);
    await waitFor(() => {
      expect(screen.getByLabelText("Cover photo for Lost Backpack")).toBeTruthy();
    });
  });

  test("Preserves listing information when photo retrieval fails", async () => {
    mockFetchListings.mockResolvedValue(mockListings);
    jest.mocked(fetchListingPhotos).mockRejectedValue(new Error("Storage unavailable"));
    await render(<Homepage />);
    await waitFor(() => {
      expect(screen.getByText("Lost Backpack")).toBeTruthy();
      expect(screen.getAllByText("PHOTO UNAVAILABLE").length).toBeGreaterThan(0);
    });
  });
});
