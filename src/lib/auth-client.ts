import { adminClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

/** Browser auth client; same-origin baseURL is inferred automatically. */
export const authClient = createAuthClient({
  plugins: [adminClient()],
});
