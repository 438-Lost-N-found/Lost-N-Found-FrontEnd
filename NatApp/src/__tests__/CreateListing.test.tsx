import React from "react";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from "@testing-library/react-native";

import CreateListingScreen from "../app/create-listing";

import {
  createListing,
  type Listing,
} from "../connection/api";

const mockReplace = jest.fn();
const mockBack = jest.fn();
const mockCanGoBack = jest.fn();

let mockListingType: string | undefined = "LOST";

jest.mock("../connection/api", () => ({
  createListing: jest.fn(),
}));

jest.mock("expo-router", () => ({
  useRouter: () => ({
    replace: mockReplace,
    back: mockBack,
    canGoBack: mockCanGoBack,
  }),

  useLocalSearchParams: () => ({
    listingType: mockListingType,
  }),
}));

const mockCreateListing =
  createListing as jest.MockedFunction<typeof createListing>;

const mockListing: Listing = {
  id: 101,
  userId: 11,
  title: "Test Backpack",
  description: "A black backpack.",
  category: "Bags",
  location: "Library",
  listingType: "LOST",
  status: "OPEN",
  createdAt: "2026-12-09T12:00:00Z",
};

async function fillRequiredFields() {
  await fireEvent.changeText(
    screen.getByLabelText("Item title"),
    "Test Backpack"
  );

  await fireEvent.changeText(
    screen.getByLabelText("Description"),
    "A black backpack."
  );
}

describe("Create Listing Screen Tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockCreateListing.mockReset();
    mockCanGoBack.mockReset();
    mockCanGoBack.mockReturnValue(true);

    mockListingType = "LOST";
  });

  test("Displays all listing form fields", async () => {
    await render(<CreateListingScreen />);

    expect(
      screen.getByLabelText("Item title")
    ).toBeTruthy();

    expect(
      screen.getByLabelText("Description")
    ).toBeTruthy();

    expect(
      screen.getByLabelText("Category")
    ).toBeTruthy();

    expect(
      screen.getByLabelText("Location")
    ).toBeTruthy();

    expect(
      screen.getByLabelText("Publish Lost Item")
    ).toBeTruthy();
  });

  test("Defaults to LOST when no listing type is provided", async () => {
    mockListingType = undefined;

    await render(<CreateListingScreen />);

    expect(
      screen.getByText("Report a lost item.")
    ).toBeTruthy();

    expect(
      screen.getByLabelText("Publish Lost Item")
    ).toBeTruthy();
  });

  test("Selects LOST from navigation parameters", async () => {
    mockListingType = "LOST";

    await render(<CreateListingScreen />);

    expect(
      screen.getByLabelText("Lost Item")
        .props.accessibilityState.selected
    ).toBe(true);
  });

  test("Selects FOUND from navigation parameters", async () => {
    mockListingType = "FOUND";

    await render(<CreateListingScreen />);

    expect(
      screen.getByText("Report a found item.")
    ).toBeTruthy();

    expect(
      screen.getByLabelText("Publish Found Item")
    ).toBeTruthy();

    expect(
      screen.getByLabelText("Found Item")
        .props.accessibilityState.selected
    ).toBe(true);
  });

  test("Allows switching from LOST to FOUND", async () => {
    await render(<CreateListingScreen />);

    await fireEvent.press(
      screen.getByLabelText("Found Item")
    );

    expect(
      screen.getByLabelText("Publish Found Item")
    ).toBeTruthy();

    expect(
      screen.getByText("Report a found item.")
    ).toBeTruthy();
  });

  test("Allows switching from FOUND to LOST", async () => {
    mockListingType = "FOUND";

    await render(<CreateListingScreen />);

    await fireEvent.press(
      screen.getByLabelText("Lost Item")
    );

    expect(
      screen.getByLabelText("Publish Lost Item")
    ).toBeTruthy();
  });

  test("Rejects a missing item title", async () => {
    await render(<CreateListingScreen />);

    await fireEvent.press(
      screen.getByLabelText("Publish Lost Item")
    );

    expect(
      screen.getByText("Item title is required.")
    ).toBeTruthy();

    expect(mockCreateListing).not.toHaveBeenCalled();
  });

  test("Rejects a whitespace-only item title", async () => {
    await render(<CreateListingScreen />);

    await fireEvent.changeText(
      screen.getByLabelText("Item title"),
      "   "
    );

    await fireEvent.changeText(
      screen.getByLabelText("Description"),
      "A black backpack."
    );

    await fireEvent.press(
      screen.getByLabelText("Publish Lost Item")
    );

    expect(
      screen.getByText("Item title is required.")
    ).toBeTruthy();

    expect(mockCreateListing).not.toHaveBeenCalled();
  });

  test("Rejects a missing description", async () => {
    await render(<CreateListingScreen />);

    await fireEvent.changeText(
      screen.getByLabelText("Item title"),
      "Test Backpack"
    );

    await fireEvent.press(
      screen.getByLabelText("Publish Lost Item")
    );

    expect(
      screen.getByText("Description is required.")
    ).toBeTruthy();

    expect(mockCreateListing).not.toHaveBeenCalled();
  });

  test("Rejects a whitespace-only description", async () => {
    await render(<CreateListingScreen />);

    await fireEvent.changeText(
      screen.getByLabelText("Item title"),
      "Test Backpack"
    );

    await fireEvent.changeText(
      screen.getByLabelText("Description"),
      "   "
    );

    await fireEvent.press(
      screen.getByLabelText("Publish Lost Item")
    );

    expect(
      screen.getByText("Description is required.")
    ).toBeTruthy();

    expect(mockCreateListing).not.toHaveBeenCalled();
  });

  test("Submits a valid LOST listing", async () => {
    mockCreateListing.mockResolvedValue(mockListing);

    await render(<CreateListingScreen />);

    await fillRequiredFields();

    await fireEvent.changeText(
      screen.getByLabelText("Category"),
      "Bags"
    );

    await fireEvent.changeText(
      screen.getByLabelText("Location"),
      "Library"
    );

    await fireEvent.press(
      screen.getByLabelText("Publish Lost Item")
    );

    await waitFor(() => {
      expect(mockCreateListing).toHaveBeenCalledWith({
        title: "Test Backpack",
        description: "A black backpack.",
        category: "Bags",
        location: "Library",
        listingType: "LOST",
      });

      expect(mockReplace).toHaveBeenCalledWith(
        "/homepage"
      );
    });
  });

  test("Submits a valid FOUND listing", async () => {
    mockListingType = "FOUND";

    mockCreateListing.mockResolvedValue({
      ...mockListing,
      listingType: "FOUND",
    });

    await render(<CreateListingScreen />);

    await fillRequiredFields();

    await fireEvent.press(
      screen.getByLabelText("Publish Found Item")
    );

    await waitFor(() => {
      expect(mockCreateListing).toHaveBeenCalledWith({
        title: "Test Backpack",
        description: "A black backpack.",
        category: null,
        location: null,
        listingType: "FOUND",
      });

      expect(mockReplace).toHaveBeenCalledWith(
        "/homepage"
      );
    });
  });

  test("Allows submission without optional fields", async () => {
    mockCreateListing.mockResolvedValue({
      ...mockListing,
      category: null,
      location: null,
    });

    await render(<CreateListingScreen />);

    await fillRequiredFields();

    await fireEvent.press(
      screen.getByLabelText("Publish Lost Item")
    );

    await waitFor(() => {
      expect(mockCreateListing).toHaveBeenCalledWith({
        title: "Test Backpack",
        description: "A black backpack.",
        category: null,
        location: null,
        listingType: "LOST",
      });
    });
  });

  test("Trims whitespace from submitted fields", async () => {
    mockCreateListing.mockResolvedValue(mockListing);

    await render(<CreateListingScreen />);

    await fireEvent.changeText(
      screen.getByLabelText("Item title"),
      "  Test Backpack  "
    );

    await fireEvent.changeText(
      screen.getByLabelText("Description"),
      "  A black backpack.  "
    );

    await fireEvent.changeText(
      screen.getByLabelText("Category"),
      "  Bags  "
    );

    await fireEvent.changeText(
      screen.getByLabelText("Location"),
      "  Library  "
    );

    await fireEvent.press(
      screen.getByLabelText("Publish Lost Item")
    );

    await waitFor(() => {
      expect(mockCreateListing).toHaveBeenCalledWith({
        title: "Test Backpack",
        description: "A black backpack.",
        category: "Bags",
        location: "Library",
        listingType: "LOST",
      });
    });
  });

  test("Does not submit a client-provided user ID", async () => {
    mockCreateListing.mockResolvedValue(mockListing);

    await render(<CreateListingScreen />);

    await fillRequiredFields();

    await fireEvent.press(
      screen.getByLabelText("Publish Lost Item")
    );

    await waitFor(() => {
      expect(mockCreateListing).toHaveBeenCalledTimes(1);
    });

    const request =
      mockCreateListing.mock.calls[0][0];

    expect(request).not.toHaveProperty("userId");
  });

  test("Displays a loading state while publishing", async () => {
    let resolveRequest!: (listing: Listing) => void;

    mockCreateListing.mockImplementation(
      () =>
        new Promise<Listing>((resolve) => {
          resolveRequest = resolve;
        })
    );

    await render(<CreateListingScreen />);

    await fillRequiredFields();

    // Start the request using the normal button event.
    // The production event handler returns void.
    await fireEvent.press(
      screen.getByLabelText("Publish Lost Item")
    );

    expect(mockCreateListing).toHaveBeenCalledTimes(1);

    expect(
      screen.getByText("Publishing...")
    ).toBeTruthy();

    expect(
      screen.getByLabelText("Publish Lost Item")
        .props.accessibilityState.disabled
    ).toBe(true);

    expect(
      screen.getByLabelText("Publish Lost Item")
        .props.accessibilityState.busy
    ).toBe(true);

    expect(mockReplace).not.toHaveBeenCalled();

    // Complete the pending API request.
    await act(async () => {
      resolveRequest(mockListing);
    });

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith(
        "/homepage"
      );
    });
  });

  test("Prevents duplicate listing submissions", async () => {
    let resolveRequest!: (listing: Listing) => void;

    mockCreateListing.mockImplementation(
      () =>
        new Promise<Listing>((resolve) => {
          resolveRequest = resolve;
        })
    );

    await render(<CreateListingScreen />);

    await fillRequiredFields();

    // Begin the first submission.
    await fireEvent.press(
      screen.getByLabelText("Publish Lost Item")
    );

    expect(mockCreateListing).toHaveBeenCalledTimes(1);

    expect(
      screen.getByText("Publishing...")
    ).toBeTruthy();

    expect(
      screen.getByLabelText("Publish Lost Item")
        .props.accessibilityState.disabled
    ).toBe(true);

    // Attempt another submission while the request
    // is still pending.
    await fireEvent.press(
      screen.getByLabelText("Publish Lost Item")
    );

    expect(mockCreateListing).toHaveBeenCalledTimes(1);

    expect(mockReplace).not.toHaveBeenCalled();

    // Complete the original request.
    await act(async () => {
      resolveRequest(mockListing);
    });

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledTimes(1);

      expect(mockReplace).toHaveBeenCalledWith(
        "/homepage"
      );
    });

    expect(mockCreateListing).toHaveBeenCalledTimes(1);
  });

  test("Displays an API error without leaving the form", async () => {
    mockCreateListing.mockRejectedValue(
      new Error("Unable to create listing.")
    );

    await render(<CreateListingScreen />);

    await fillRequiredFields();

    await fireEvent.press(
      screen.getByLabelText("Publish Lost Item")
    );

    await waitFor(() => {
      expect(
        screen.getByText("Unable to create listing.")
      ).toBeTruthy();
    });

    expect(mockReplace).not.toHaveBeenCalled();

    expect(
      screen.getByDisplayValue("Test Backpack")
    ).toBeTruthy();
  });

  test("Displays an authentication error", async () => {
    mockCreateListing.mockRejectedValue(
      new Error(
        "Please log in to create a listing."
      )
    );

    await render(<CreateListingScreen />);

    await fillRequiredFields();

    await fireEvent.press(
      screen.getByLabelText("Publish Lost Item")
    );

    await waitFor(() => {
      expect(
        screen.getByText(
          "Please log in to create a listing."
        )
      ).toBeTruthy();
    });

    expect(mockReplace).not.toHaveBeenCalled();
  });

  test("Allows retrying after a failed submission", async () => {
    mockCreateListing
      .mockRejectedValueOnce(
        new Error("Unable to create listing.")
      )
      .mockResolvedValueOnce(mockListing);

    await render(<CreateListingScreen />);

    await fillRequiredFields();

    await fireEvent.press(
      screen.getByLabelText("Publish Lost Item")
    );

    await waitFor(() => {
      expect(
        screen.getByText("Unable to create listing.")
      ).toBeTruthy();
    });

    await fireEvent.press(
      screen.getByLabelText("Publish Lost Item")
    );

    await waitFor(() => {
      expect(mockCreateListing).toHaveBeenCalledTimes(2);

      expect(mockReplace).toHaveBeenCalledWith(
        "/homepage"
      );
    });
  });

  test("Cancels without creating a listing", async () => {
    await render(<CreateListingScreen />);

    await fireEvent.press(
      screen.getByLabelText("Cancel")
    );

    expect(mockBack).toHaveBeenCalledTimes(1);
    expect(mockCreateListing).not.toHaveBeenCalled();
  });

  test("Returns to homepage when there is no previous screen", async () => {
    mockCanGoBack.mockReturnValue(false);

    await render(<CreateListingScreen />);

    await fireEvent.press(
      screen.getByLabelText("Cancel")
    );

    expect(mockReplace).toHaveBeenCalledWith(
      "/homepage"
    );

    expect(mockCreateListing).not.toHaveBeenCalled();
  });
});