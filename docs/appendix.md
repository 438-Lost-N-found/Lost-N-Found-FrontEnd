
# Appendix: Authentication and OAuth2 Implementation

## 1. Overview

Lost-N-Found uses OAuth2 authentication so users can sign in without creating and managing a separate password for the application. The mobile/web client is built with React Native and Expo, the backend uses Spring Boot with Kotlin, and Supabase is used as the project's database.

The proposed authentication providers are **Google and GitHub**, following the Project 03 OAuth2 appendix. The client handles the sign-in interaction, while the backend verifies the provider's response and issues an application JWT.

> **Implementation status:** This document describes the planned design. Update the status and configuration details as the team implements and tests each part.

## 2. Technology and Responsibilities

| Component | Responsibility |
|---|---|
| React Native / Expo (TypeScript) | Displays the login screen and starts the provider sign-in flow |
| Google / GitHub | Authenticates the user |
| Spring Boot backend (Kotlin) | Verifies provider identity, finds or creates the application account, and issues JWTs |
| Supabase (PostgreSQL) | Stores application user and provider-identity records |
| Application JWT | Authenticates requests to protected API endpoints |

The frontend must not contain OAuth client secrets or the application's JWT signing secret. Secrets belong in backend environment variables.

## 3. Authentication Flow

1. The user selects **Continue with Google** or **Continue with GitHub** in the Lost-N-Found app.
2. The app starts the provider's OAuth2 sign-in flow using Authorization Code with PKCE where supported.
3. The provider authenticates the user and returns an authorization result to the app.
4. The app sends the authorization code and PKCE code verifier to the backend. For native Google sign-in, the app sends the Google ID token instead.
5. The backend verifies the provider identity. For GitHub, it exchanges the code using the GitHub client secret and retrieves the user's verified primary email. For Google, it validates the ID token's signature, issuer, audience, and expiration.
6. The backend finds or creates the Lost-N-Found user account and records the provider identity.
7. The backend issues an application JWT and returns it to the app.
8. The app stores the token using an appropriate storage method and sends it as a Bearer token when calling protected API endpoints.

## 4. API Design

The following endpoints are the planned authentication endpoints. Confirm the final paths with the backend implementation and OpenAPI documentation.

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/auth/github` | Exchanges a GitHub authorization code and returns the application token |
| `POST` | `/auth/google` | Verifies a Google ID token or exchanges a Google authorization code |
| `GET` | `/api/v1/users/me` | Returns the currently authenticated user's information |
| `POST` | `/auth/logout` | Client-side logout by clearing the stored application token, if no server endpoint is implemented |

Protected endpoints require:

```http
Authorization: Bearer <application-jwt>
```

The backend should return `401 Unauthorized` when a request has no valid token. A valid user who lacks the required permission should receive `403 Forbidden`.

## 5. Database Design

The authentication design uses two related tables.

### `users`

| Column | Purpose |
|---|---|
| `id` | Unique application user ID |
| `email` | User's verified email address |
| `display_name` | Name displayed in the application |
| `role` | Application role, such as `USER` or `ADMIN` |
| `created_at` | Account creation timestamp |

### `identities`

| Column | Purpose |
|---|---|
| `id` | Unique identity record ID |
| `user_id` | References the corresponding `users` row |
| `provider` | Authentication provider, such as `GOOGLE` or `GITHUB` |
| `provider_user_id` | Stable user ID supplied by that provider |
| `created_at` | Identity creation timestamp |

The provider's stable user ID—not the email address—is used to identify an existing provider identity. The database should enforce uniqueness for `(provider, provider_user_id)`.

### Account matching rule

The backend should:

1. Look up an existing identity using the provider and provider user ID.
2. If it exists, use the associated application user.
3. If it does not exist, require a verified email address.
4. If no application user has that email, create the user and identity records.
5. If the email already belongs to an account created through another provider, return a clear conflict response (`409 Conflict`) rather than silently merging accounts.

Linking multiple providers to one account can be implemented later as an optional enhancement. It should only be done after the provider identity and email have been verified.

## 6. Security Considerations

- Use Authorization Code with PKCE for supported client sign-in flows.
- Keep Google and GitHub client secrets on the backend. Never commit secrets to the repository or include them in Expo `EXPO_PUBLIC_` variables.
- Keep the JWT signing secret in a backend environment variable.
- Validate Google ID tokens, including signature, issuer, audience, and expiration.
- For GitHub, use the `user:email` scope and accept only a verified primary email.
- Reject unverified email addresses; do not create or link accounts from them.
- Configure CORS to allow the actual web client origin.
- Use HTTPS for deployed application and API traffic.
- Store native-device tokens in secure storage such as Expo SecureStore. Web token storage needs a separate security decision; the Project 03 appendix describes a short-lived local-storage approach as a pragmatic class-project option, with XSS exposure documented.
- Configure JWT expiration and clear the locally stored token on logout.
- Do not expose development-only authentication endpoints in production.

## 7. Environment Configuration

Use local `.env` files or deployment environment settings for secrets. Commit only a `.env.example` containing variable names and non-secret placeholders.

Possible backend variables include:

```env
APP_JWT_ISSUER=
APP_JWT_SECRET_BASE64=
APP_JWT_TTL=PT1H
APP_CORS_ORIGINS=
GOOGLE_WEB_CLIENT_ID=
GOOGLE_WEB_CLIENT_SECRET=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
```

Possible Expo public configuration includes provider client IDs and the API base URL. Only values intended to be public should use the `EXPO_PUBLIC_` prefix. Never put a client secret or JWT signing secret in the Expo app.

Redirect URIs must match the values registered in the Google and GitHub provider consoles exactly. Web development, deployed web, and native development builds can use different redirect URIs. Expo Go is not suitable for this OAuth setup; use an Expo development build for native testing.

## 8. Implementation and Testing Plan

The team can implement authentication in the following order:

1. Create the login screen and provider sign-in buttons.
2. Implement GitHub web sign-in and the backend code exchange.
3. Create the user and identity database tables.
4. Issue an application JWT after successful authentication.
5. Protect an endpoint and verify requests with and without a token.
6. Add Google web sign-in and Google ID-token verification.
7. Configure and test an Android Expo development build.
8. Add logout and account deletion.
9. Add automated tests for successful sign-in, invalid or missing tokens, unverified emails, duplicate emails, and authorization failures.

At minimum, tests should confirm:

- A valid JWT can access a protected endpoint.
- A missing or invalid JWT receives `401 Unauthorized`.
- An authenticated user without the required role receives `403 Forbidden`.
- An unverified provider email is rejected and does not create an account.
- A user who already exists through another provider receives a conflict response unless account linking has been implemented.
- Deleting a user account also deletes its associated identity records.

## 9. References

- Project 03 Guide, **Appendix I: OAuth2 with React Native (Expo) and a Spring Boot Resource Server** (provided course material).
- Expo documentation: Authentication and development builds.
- Spring Security documentation: OAuth2 Resource Server and JWT.
- Google Identity / OpenID Connect documentation.
- GitHub OAuth App documentation.
