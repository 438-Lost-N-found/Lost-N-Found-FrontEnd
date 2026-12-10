import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { supabase } from "../connection/supabase";

import {
  createListing,
  fetchListings,
  type CreateListingRequest,
  type Listing,
  type ListingType,
} from "../connection/api";

// Mock Supabase authentication.
jest.mock("../connection/supabase", () => ({
  supabase: {
    auth: {
      getSession: jest.fn(),
    },
  },
}));

// Mock native secure token storage.
jest.mock("expo-secure-store", () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

const mockGetSession =
  supabase.auth.getSession as jest.Mock;

const mockSecureGetItem =
  SecureStore.getItemAsync as jest.Mock;

const mockAsyncGetItem =
  AsyncStorage.getItem as jest.Mock;

const mockFetch = jest.fn();

const originalFetch = global.fetch;
const originalPlatform = Platform.OS;

const API_URL = "http://localhost:8080/api/v1/items";

const MOCK_SESSION_TOKEN = "mock-supabase-token";
const MOCK_WEB_TOKEN = "mock-web-token";
const MOCK_NATIVE_TOKEN = "mock-native-token";

const validRequest: CreateListingRequest = {
  title: "Test Backpack",
  description: "A black backpack.",
  category: "Bags",
  location: "Library",
  listingType: "LOST",
};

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

function setPlatform(platform: typeof Platform.OS) {
  Object.defineProperty(Platform, "OS", {
    configurable: true,
    writable: true,
    value: platform,
  });
}

function mockSession(token: string | null) {
  mockGetSession.mockResolvedValue({
    data: {
      session: token
        ? {
            access_token: token,
          }
        : null,
    },
    error: null,
  });
}

function mockResponse(
  body: unknown,
  status: number = 201
) {
  mockFetch.mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: jest.fn().mockResolvedValue(body),
    text: jest.fn().mockResolvedValue(
      typeof body === "string"
        ? body
        : JSON.stringify(body)
    ),
  });
}

function getRequestBody() {
  const requestOptions = mockFetch.mock.calls[0][1];

  return JSON.parse(requestOptions.body);
}

beforeAll(() => {
  global.fetch = mockFetch as typeof fetch;
});

beforeEach(() => {
  jest.clearAllMocks();

  mockFetch.mockReset();
  mockGetSession.mockReset();
  mockSecureGetItem.mockReset();
  mockAsyncGetItem.mockReset();

  setPlatform("web");

  mockSession(MOCK_SESSION_TOKEN);

  mockSecureGetItem.mockResolvedValue(null);
  mockAsyncGetItem.mockResolvedValue(null);

  mockResponse(mockListing);
});

afterEach(() => {
  setPlatform(originalPlatform);
});

afterAll(() => {
  global.fetch = originalFetch;
  setPlatform(originalPlatform);
});

describe("Listing API - Create Listing Requests", () => {
  test("Creates a LOST listing using the correct endpoint", async () => {
    const result = await createListing(validRequest);

    expect(mockFetch).toHaveBeenCalledTimes(1);

    expect(mockFetch).toHaveBeenCalledWith(
      API_URL,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${MOCK_SESSION_TOKEN}`,
        },
        body: JSON.stringify(validRequest),
      }
    );

    expect(result).toEqual(mockListing);
  });

  test("Creates a FOUND listing using the correct endpoint", async () => {
    const foundRequest: CreateListingRequest = {
      title: "Found Water Bottle",
      description: "A blue reusable water bottle.",
      category: "Other",
      location: "Student Center",
      listingType: "FOUND",
    };

    const foundListing: Listing = {
      ...mockListing,
      ...foundRequest,
      id: 102,
      category: "Other",
      location: "Student Center",
    };

    mockResponse(foundListing);

    const result = await createListing(foundRequest);

    expect(mockFetch).toHaveBeenCalledWith(
      API_URL,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${MOCK_SESSION_TOKEN}`,
        },
        body: JSON.stringify(foundRequest),
      }
    );

    expect(result.listingType).toBe("FOUND");
    expect(result).toEqual(foundListing);
  });

  test("Returns the listing ID and owner assigned by the backend", async () => {
    const result = await createListing(validRequest);

    expect(result.id).toBe(101);
    expect(result.userId).toBe(11);
    expect(result.status).toBe("OPEN");

    expect(result.createdAt).toBe(
      "2026-12-09T12:00:00Z"
    );
  });

  test("Does not send a client-provided user ID", async () => {
    const request = {
      ...validRequest,
      userId: 999,
    };

    await createListing(request);

    const body = getRequestBody();

    expect(body).not.toHaveProperty("userId");
    expect(body).toEqual(validRequest);
  });

  test("Does not send client-provided ID, status or timestamp", async () => {
    const request = {
      ...validRequest,
      id: 999,
      status: "RESOLVED",
      createdAt: "2020-01-01T00:00:00Z",
    };

    await createListing(request);

    const body = getRequestBody();

    expect(body).not.toHaveProperty("id");
    expect(body).not.toHaveProperty("status");
    expect(body).not.toHaveProperty("createdAt");

    expect(body).toEqual(validRequest);
  });

  test("Trims whitespace from all text fields", async () => {
    await createListing({
      title: "  Test Backpack  ",
      description: "  A black backpack.  ",
      category: "  Bags  ",
      location: "  Library  ",
      listingType: "LOST",
    });

    expect(getRequestBody()).toEqual(validRequest);
  });

  test("Converts omitted optional fields to null", async () => {
    await createListing({
      title: "Test Backpack",
      description: "A black backpack.",
      listingType: "LOST",
    });

    expect(getRequestBody()).toEqual({
      title: "Test Backpack",
      description: "A black backpack.",
      category: null,
      location: null,
      listingType: "LOST",
    });
  });

  test("Converts empty optional fields to null", async () => {
    await createListing({
      ...validRequest,
      category: "",
      location: "",
    });

    expect(getRequestBody()).toEqual({
      ...validRequest,
      category: null,
      location: null,
    });
  });

  test("Converts whitespace-only optional fields to null", async () => {
    await createListing({
      ...validRequest,
      category: "   ",
      location: "   ",
    });

    expect(getRequestBody()).toEqual({
      ...validRequest,
      category: null,
      location: null,
    });
  });

  test("Accepts explicitly null optional fields", async () => {
    await createListing({
      ...validRequest,
      category: null,
      location: null,
    });

    expect(getRequestBody()).toEqual({
      ...validRequest,
      category: null,
      location: null,
    });
  });
});

describe("Listing API - Authentication", () => {
  test("Uses the Supabase session access token", async () => {
    await createListing(validRequest);

    expect(mockGetSession).toHaveBeenCalledTimes(1);

    expect(mockFetch).toHaveBeenCalledWith(
      API_URL,
      expect.objectContaining({
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${MOCK_SESSION_TOKEN}`,
        },
      })
    );
  });

  test("Prioritizes the Supabase token over stored tokens", async () => {
    mockAsyncGetItem.mockResolvedValue(MOCK_WEB_TOKEN);

    mockSecureGetItem.mockResolvedValue(
      MOCK_NATIVE_TOKEN
    );

    await createListing(validRequest);

    expect(mockAsyncGetItem).not.toHaveBeenCalled();

    expect(mockSecureGetItem).not.toHaveBeenCalled();

    expect(mockFetch).toHaveBeenCalledWith(
      API_URL,
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: `Bearer ${MOCK_SESSION_TOKEN}`,
        }),
      })
    );
  });

  test("Uses AsyncStorage when no Supabase session exists on web", async () => {
    setPlatform("web");
    mockSession(null);

    mockAsyncGetItem.mockResolvedValue(MOCK_WEB_TOKEN);

    await createListing(validRequest);

    expect(mockAsyncGetItem).toHaveBeenCalledWith(
      "access_token"
    );

    expect(mockSecureGetItem).not.toHaveBeenCalled();

    expect(mockFetch).toHaveBeenCalledWith(
      API_URL,
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: `Bearer ${MOCK_WEB_TOKEN}`,
        }),
      })
    );
  });

  test("Uses SecureStore when no Supabase session exists on Android", async () => {
    setPlatform("android");
    mockSession(null);

    mockSecureGetItem.mockResolvedValue(
      MOCK_NATIVE_TOKEN
    );

    await createListing(validRequest);

    expect(mockSecureGetItem).toHaveBeenCalledWith(
      "access_token"
    );

    expect(mockAsyncGetItem).not.toHaveBeenCalled();

    expect(mockFetch).toHaveBeenCalledWith(
      API_URL,
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: `Bearer ${MOCK_NATIVE_TOKEN}`,
        }),
      })
    );
  });

  test("Uses SecureStore when no Supabase session exists on iOS", async () => {
    setPlatform("ios");
    mockSession(null);

    mockSecureGetItem.mockResolvedValue(
      MOCK_NATIVE_TOKEN
    );

    await createListing(validRequest);

    expect(mockSecureGetItem).toHaveBeenCalledWith(
      "access_token"
    );

    expect(mockAsyncGetItem).not.toHaveBeenCalled();

    expect(mockFetch).toHaveBeenCalledWith(
      API_URL,
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: `Bearer ${MOCK_NATIVE_TOKEN}`,
        }),
      })
    );
  });

  test("Rejects unauthenticated listing creation on web", async () => {
    setPlatform("web");
    mockSession(null);

    mockAsyncGetItem.mockResolvedValue(null);

    await expect(
      createListing(validRequest)
    ).rejects.toThrow(
      "Please log in to create a listing."
    );

    expect(mockFetch).not.toHaveBeenCalled();
  });

  test("Rejects unauthenticated listing creation on native", async () => {
    setPlatform("android");
    mockSession(null);

    mockSecureGetItem.mockResolvedValue(null);

    await expect(
      createListing(validRequest)
    ).rejects.toThrow(
      "Please log in to create a listing."
    );

    expect(mockFetch).not.toHaveBeenCalled();
  });

  test("Rejects an empty stored access token", async () => {
    mockSession(null);
    mockAsyncGetItem.mockResolvedValue("");

    await expect(
      createListing(validRequest)
    ).rejects.toThrow(
      "Please log in to create a listing."
    );

    expect(mockFetch).not.toHaveBeenCalled();
  });
});

describe("Listing API - Input Validation", () => {
  test("Rejects an empty title", async () => {
    await expect(
      createListing({
        ...validRequest,
        title: "",
      })
    ).rejects.toThrow("Title is required.");

    expect(mockFetch).not.toHaveBeenCalled();
  });

  test("Rejects a whitespace-only title", async () => {
    await expect(
      createListing({
        ...validRequest,
        title: "   ",
      })
    ).rejects.toThrow("Title is required.");

    expect(mockFetch).not.toHaveBeenCalled();
  });

  test("Rejects a title longer than 150 characters", async () => {
    await expect(
      createListing({
        ...validRequest,
        title: "A".repeat(151),
      })
    ).rejects.toThrow(
      "Title must be 150 characters or fewer."
    );

    expect(mockFetch).not.toHaveBeenCalled();
  });

  test("Accepts a title containing exactly 150 characters", async () => {
    const title = "A".repeat(150);

    await createListing({
      ...validRequest,
      title,
    });

    expect(getRequestBody().title).toBe(title);
  });

  test("Rejects an empty description", async () => {
    await expect(
      createListing({
        ...validRequest,
        description: "",
      })
    ).rejects.toThrow("Description is required.");

    expect(mockFetch).not.toHaveBeenCalled();
  });

  test("Rejects a whitespace-only description", async () => {
    await expect(
      createListing({
        ...validRequest,
        description: "   ",
      })
    ).rejects.toThrow("Description is required.");

    expect(mockFetch).not.toHaveBeenCalled();
  });

  test("Rejects a category longer than 50 characters", async () => {
    await expect(
      createListing({
        ...validRequest,
        category: "A".repeat(51),
      })
    ).rejects.toThrow(
      "Category must be 50 characters or fewer."
    );

    expect(mockFetch).not.toHaveBeenCalled();
  });

  test("Accepts a category containing exactly 50 characters", async () => {
    const category = "A".repeat(50);

    await createListing({
      ...validRequest,
      category,
    });

    expect(getRequestBody().category).toBe(category);
  });

  test("Rejects a location longer than 255 characters", async () => {
    await expect(
      createListing({
        ...validRequest,
        location: "A".repeat(256),
      })
    ).rejects.toThrow(
      "Location must be 255 characters or fewer."
    );

    expect(mockFetch).not.toHaveBeenCalled();
  });

  test("Accepts a location containing exactly 255 characters", async () => {
    const location = "A".repeat(255);

    await createListing({
      ...validRequest,
      location,
    });

    expect(getRequestBody().location).toBe(location);
  });

  test("Rejects an unsupported listing type", async () => {
    await expect(
      createListing({
        ...validRequest,
        listingType: "INVALID" as ListingType,
      })
    ).rejects.toThrow(
      "Listing type must be LOST or FOUND."
    );

    expect(mockFetch).not.toHaveBeenCalled();
  });

  test("Rejects a lowercase listing type", async () => {
    await expect(
      createListing({
        ...validRequest,
        listingType: "lost" as ListingType,
      })
    ).rejects.toThrow(
      "Listing type must be LOST or FOUND."
    );

    expect(mockFetch).not.toHaveBeenCalled();
  });

  test("Rejects an empty listing type", async () => {
    await expect(
      createListing({
        ...validRequest,
        listingType: "" as ListingType,
      })
    ).rejects.toThrow(
      "Listing type must be LOST or FOUND."
    );

    expect(mockFetch).not.toHaveBeenCalled();
  });
});

describe("Listing API - HTTP Error Handling", () => {
  test("Handles HTTP 400 Bad Request", async () => {
    mockResponse(
      {
        message: "Invalid listing information",
      },
      400
    );

    await expect(
      createListing(validRequest)
    ).rejects.toThrow(
      "Invalid listing information. Please check your entries."
    );
  });

  test("Handles HTTP 401 Unauthorized", async () => {
    mockResponse(
      {
        message: "Unauthorized",
      },
      401
    );

    await expect(
      createListing(validRequest)
    ).rejects.toThrow(
      "Your session has expired or is invalid. Please log in again."
    );
  });

  test("Handles HTTP 403 Forbidden", async () => {
    mockResponse(
      {
        message: "Forbidden",
      },
      403
    );

    await expect(
      createListing(validRequest)
    ).rejects.toThrow(
      "You do not have permission to create a listing."
    );
  });

  test("Handles HTTP 404 Not Found", async () => {
    mockResponse(
      {
        message: "Not Found",
      },
      404
    );

    await expect(
      createListing(validRequest)
    ).rejects.toThrow(
      "Unable to create listing. Status: 404."
    );
  });

  test("Handles HTTP 500 Internal Server Error", async () => {
    mockResponse(
      {
        message: "Internal Server Error",
      },
      500
    );

    await expect(
      createListing(validRequest)
    ).rejects.toThrow(
      "Unable to create listing. Status: 500."
    );
  });

  test("Handles HTTP 503 Service Unavailable", async () => {
    mockResponse(
      {
        message: "Service Unavailable",
      },
      503
    );

    await expect(
      createListing(validRequest)
    ).rejects.toThrow(
      "Unable to create listing. Status: 503."
    );
  });

  test("Propagates a network connection error", async () => {
    mockFetch.mockRejectedValue(
      new Error("Network request failed")
    );

    await expect(
      createListing(validRequest)
    ).rejects.toThrow("Network request failed");
  });
});

describe("Listing API - Response Validation", () => {
  test("Rejects a null response", async () => {
    mockResponse(null);

    await expect(
      createListing(validRequest)
    ).rejects.toThrow(
      "Invalid listing creation response."
    );
  });

  test("Rejects a response without a listing ID", async () => {
    mockResponse({
      ...mockListing,
      id: undefined,
    });

    await expect(
      createListing(validRequest)
    ).rejects.toThrow(
      "Invalid listing creation response."
    );
  });

  test("Rejects a nonnumeric listing ID", async () => {
    mockResponse({
      ...mockListing,
      id: "101",
    });

    await expect(
      createListing(validRequest)
    ).rejects.toThrow(
      "Invalid listing creation response."
    );
  });

  test("Rejects a response without an owner ID", async () => {
    mockResponse({
      ...mockListing,
      userId: undefined,
    });

    await expect(
      createListing(validRequest)
    ).rejects.toThrow(
      "Invalid listing creation response."
    );
  });

  test("Rejects a nonnumeric owner ID", async () => {
    mockResponse({
      ...mockListing,
      userId: "11",
    });

    await expect(
      createListing(validRequest)
    ).rejects.toThrow(
      "Invalid listing creation response."
    );
  });

  test("Rejects a response without a valid title", async () => {
    mockResponse({
      ...mockListing,
      title: null,
    });

    await expect(
      createListing(validRequest)
    ).rejects.toThrow(
      "Invalid listing creation response."
    );
  });

  test("Rejects a response without a valid description", async () => {
    mockResponse({
      ...mockListing,
      description: null,
    });

    await expect(
      createListing(validRequest)
    ).rejects.toThrow(
      "Invalid listing creation response."
    );
  });

  test("Rejects a response with a mismatched listing type", async () => {
    mockResponse({
      ...mockListing,
      listingType: "FOUND",
    });

    await expect(
      createListing(validRequest)
    ).rejects.toThrow(
      "Invalid listing creation response."
    );
  });

  test("Rejects a response containing an array instead of a listing", async () => {
    mockResponse([mockListing]);

    await expect(
      createListing(validRequest)
    ).rejects.toThrow(
      "Invalid listing creation response."
    );
  });

  test("Propagates an invalid JSON response error", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 201,
      json: jest.fn().mockRejectedValue(
        new SyntaxError("Invalid JSON")
      ),
    });

    await expect(
      createListing(validRequest)
    ).rejects.toThrow("Invalid JSON");
  });
});

describe("Listing API - Fetch Listings Regression Tests", () => {
  const foundListing: Listing = {
    ...mockListing,
    id: 102,
    title: "Found Water Bottle",
    description: "A blue reusable water bottle.",
    category: "Other",
    location: "Student Center",
    listingType: "FOUND",
  };

  const mockListings: Listing[] = [
    mockListing,
    foundListing,
  ];

  test("Retrieves LOST and FOUND listings using GET", async () => {
    mockResponse(mockListings, 200);

    const result = await fetchListings();

    expect(mockFetch).toHaveBeenCalledWith(
      API_URL,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${MOCK_SESSION_TOKEN}`,
        },
      }
    );

    expect(result).toEqual(mockListings);
  });

  test("Accepts a response containing a value array", async () => {
    mockResponse(
      {
        value: mockListings,
      },
      200
    );

    const result = await fetchListings();

    expect(result).toEqual(mockListings);
  });

  test("Returns an empty array when no listings exist", async () => {
    mockResponse([], 200);

    const result = await fetchListings();

    expect(result).toEqual([]);
  });

  test("Uses stored web authentication for listing retrieval", async () => {
    setPlatform("web");
    mockSession(null);

    mockAsyncGetItem.mockResolvedValue(MOCK_WEB_TOKEN);

    mockResponse(mockListings, 200);

    const result = await fetchListings();

    expect(mockAsyncGetItem).toHaveBeenCalledWith(
      "access_token"
    );

    expect(mockFetch).toHaveBeenCalledWith(
      API_URL,
      expect.objectContaining({
        method: "GET",
        headers: expect.objectContaining({
          Authorization: `Bearer ${MOCK_WEB_TOKEN}`,
        }),
      })
    );

    expect(result).toEqual(mockListings);
  });

  test("Uses stored native authentication for listing retrieval", async () => {
    setPlatform("android");
    mockSession(null);

    mockSecureGetItem.mockResolvedValue(
      MOCK_NATIVE_TOKEN
    );

    mockResponse(mockListings, 200);

    const result = await fetchListings();

    expect(mockSecureGetItem).toHaveBeenCalledWith(
      "access_token"
    );

    expect(mockFetch).toHaveBeenCalledWith(
      API_URL,
      expect.objectContaining({
        method: "GET",
        headers: expect.objectContaining({
          Authorization: `Bearer ${MOCK_NATIVE_TOKEN}`,
        }),
      })
    );

    expect(result).toEqual(mockListings);
  });

  test("Rejects listing retrieval without authentication", async () => {
    mockSession(null);
    mockAsyncGetItem.mockResolvedValue(null);

    await expect(
      fetchListings()
    ).rejects.toThrow(
      "Please Login to view Lost and Found items."
    );

    expect(mockFetch).not.toHaveBeenCalled();
  });

  test("Handles an unsuccessful listing retrieval response", async () => {
    mockResponse("Forbidden", 403);

    await expect(
      fetchListings()
    ).rejects.toThrow(
      "Unable to load listings. Status: 403. Response: Forbidden"
    );
  });

  test("Rejects an invalid listing collection response", async () => {
    mockResponse(
      {
        message: "Invalid response",
      },
      200
    );

    await expect(
      fetchListings()
    ).rejects.toThrow("Invalid listing response.");
  });

  test("Propagates a listing retrieval network error", async () => {
    mockFetch.mockRejectedValue(
      new Error("Network request failed")
    );

    await expect(
      fetchListings()
    ).rejects.toThrow("Network request failed");
  });
});