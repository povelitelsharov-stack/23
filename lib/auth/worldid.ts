export type WorldIdVerificationPayload = {
  signal: string;
  proof: string;
};

export const verifyWorldId = async (payload: WorldIdVerificationPayload) => {
  return {
    success: false,
    message: `World ID verification stub for signal ${payload.signal}: replace with World App identity integration.`,
  };
};
