import React from "react";
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react-native";

import Homepage from "../app/homepage";
import { fetchListings, type Listing } from "../connection/api";

const mockPush = jest.fn();

jest.mock("../connection/api", () => ({
  fetchListings: jest.fn(),
}));

jest.mock("expo-router", () => {
  const { Text } = jest.requireActual("react-native");

  return {
    useRouter: () => ({
      push: mockPush,
    }),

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
      expect(screen.getByText("Lost Backpack")).toBeTruthy();
      expect(screen.getByText("Found Water Bottle")).toBeTruthy();
      expect(screen.getByText("LOST")).toBeTruthy();
      expect(screen.getByText("FOUND")).toBeTruthy();
    });
  });

  test("Displays listing descriptions, locations and categories", async () => {
    mockFetchListings.mockResolvedValue(mockListings);

    await render(<Homepage />);

    await waitFor(() => {
      expect(
        screen.getByText("Black backpack with a laptop inside.")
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

    await fireEvent.press(screen.getByText("Try Again"));

    await waitFor(() => {
      expect(screen.getByText("Lost Backpack")).toBeTruthy();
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
});
