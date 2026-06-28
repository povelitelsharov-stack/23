import { validateProfilePayload } from "./lib/validation";
import { updateUserProfile, getUserById } from "./lib/db";

(async () => {
  const payload = { displayName: "New Name", location: "New City", bio: "New bio" };
  const validation = validateProfilePayload(payload);
  console.log("validation", validation);
  if (!validation.isValid) {
    console.error("Validation failed", validation.errors);
    return;
  }

  const updated = await updateUserProfile("user-eva", validation.value!);
  console.log("updated", updated.displayName, updated.location, updated.bio);
  const loaded = await getUserById("user-eva");
  console.log("loaded", loaded?.displayName, loaded?.location, loaded?.bio);
})();