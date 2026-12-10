import React from "react";
import {
  render,
  screen,
  fireEvent,
} from "@testing-library/react-native";

import UserAccount from "../app/useraccount";

const mockPush = jest.fn();
const mockReplace = jest.fn();
const mockBack = jest.fn();

// Mock Expo Router navigation.
jest.mock("expo-router", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
    back: mockBack,
  }),
}));

describe("User Account Screen Tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("Displays the user account heading", async () => {
    await render(<UserAccount />);

    expect(
      screen.getByText("Your space")
    ).toBeTruthy();
  });

  test("Displays the Report Lost Item action", async () => {
    await render(<UserAccount />);

    expect(
      screen.getByLabelText("Report Lost Item")
    ).toBeTruthy();
  });

  test("Displays the Report Found Item action", async () => {
    await render(<UserAccount />);

    expect(
      screen.getByLabelText("Report Found Item")
    ).toBeTruthy();
  });

  test("Displays the Messages action", async () => {
    await render(<UserAccount />);

    expect(
      screen.getByLabelText("Messages")
    ).toBeTruthy();
  });

  test("Navigates to the LOST listing creation form", async () => {
    await render(<UserAccount />);

    await fireEvent.press(
      screen.getByLabelText("Report Lost Item")
    );

    expect(mockPush).toHaveBeenCalledTimes(1);

    expect(mockPush).toHaveBeenCalledWith({
      pathname: "/create-listing",
      params: {
        listingType: "LOST",
      },
    });
  });

  test("Navigates to the FOUND listing creation form", async () => {
    await render(<UserAccount />);

    await fireEvent.press(
      screen.getByLabelText("Report Found Item")
    );

    expect(mockPush).toHaveBeenCalledTimes(1);

    expect(mockPush).toHaveBeenCalledWith({
      pathname: "/create-listing",
      params: {
        listingType: "FOUND",
      },
    });
  });

  test("Navigates to the existing messages screen", async () => {
    await render(<UserAccount />);

    await fireEvent.press(
      screen.getByLabelText("Messages")
    );

    expect(mockPush).toHaveBeenCalledTimes(1);

    expect(mockPush).toHaveBeenCalledWith(
      "/inbox"
    );
  });

  test("Does not navigate automatically when rendered", async () => {
    await render(<UserAccount />);

    expect(mockPush).not.toHaveBeenCalled();
    expect(mockReplace).not.toHaveBeenCalled();
    expect(mockBack).not.toHaveBeenCalled();
  });

  test("Uses the correct listing type for each report action", async () => {
    await render(<UserAccount />);

    await fireEvent.press(
      screen.getByLabelText("Report Lost Item")
    );

    await fireEvent.press(
      screen.getByLabelText("Report Found Item")
    );

    expect(mockPush).toHaveBeenCalledTimes(2);

    expect(mockPush).toHaveBeenNthCalledWith(
      1,
      {
        pathname: "/create-listing",
        params: {
          listingType: "LOST",
        },
      }
    );

    expect(mockPush).toHaveBeenNthCalledWith(
      2,
      {
        pathname: "/create-listing",
        params: {
          listingType: "FOUND",
        },
      }
    );
  });

  test("Preserves messages navigation alongside listing creation", async () => {
    await render(<UserAccount />);

    await fireEvent.press(
      screen.getByLabelText("Report Lost Item")
    );

    await fireEvent.press(
      screen.getByLabelText("Messages")
    );

    expect(mockPush).toHaveBeenCalledTimes(2);

    expect(mockPush).toHaveBeenNthCalledWith(
      1,
      {
        pathname: "/create-listing",
        params: {
          listingType: "LOST",
        },
      }
    );

    expect(mockPush).toHaveBeenNthCalledWith(
      2,
      "/inbox"
    );
  });
});