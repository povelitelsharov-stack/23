export type AuthSession = {
  userId: string;
  displayName: string;
  email?: string;
  roles: string[];
  isAuthenticated: boolean;
};

export const getAuthSession = async (): Promise<AuthSession> => {
  return {
    userId: "anonymous",
    displayName: "Guest",
    roles: ["guest"],
    isAuthenticated: false,
  };
};

export const signIn = async (email: string, password: string) => {
  return {
    success: true,
    message: `Stub sign-in flow for ${email}: replace with real auth provider implementation.`,
    email,
    password,
  };
};

export const signOut = async () => {
  return {
    success: true,
  };
};
