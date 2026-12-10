import { Stack } from "expo-router";
import { colors } from "../constants/styles";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerTitleAlign: "left",

        headerTitleStyle: {
          color: colors.text,
          fontWeight: "700",
          fontSize: 17,
        },

        contentStyle: {
          backgroundColor: colors.background,
        },

        headerStyle: {
          backgroundColor: colors.background,
        },

        headerTintColor: colors.primary,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="CreateAccount"
        options={{
          title: "Create Account",
        }}
      />

      <Stack.Screen
        name="homepage"
        options={{
          title: "Community board",
        }}
      />

      <Stack.Screen
        name="useraccount"
        options={{
          title: "User Account",
        }}
      />

      <Stack.Screen
        name="item-details"
        options={{
          title: "Item Details",
        }}
      />

      <Stack.Screen
        name="create-listing"
        options={{
          title: "Create Listing",
        }}
      />
    </Stack>
  );
}