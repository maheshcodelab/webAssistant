export type AuthenticatedAgent = {
  id: string;
  businessId: string;
  role: "OWNER" | "AGENT";
};

export type TwilioSendResult = {
  sid: string;
  status: string;
  numSegments?: string;
  price?: string | null;
  priceUnit?: string | null;
};
