import { updateUserProfile, getUserById } from "./lib/db";

(async () => {
  try {
    const updated = await updateUserProfile("user-eva", { displayName: "Eva Test", bio: "Hello" });
    console.log("updated", updated);
    const loaded = await getUserById("user-eva");
    console.log("loaded", loaded?.displayName, loaded?.bio);
  } catch (error) {
    console.error("error", error);
  }
})();