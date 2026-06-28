export type ReportTargetType = "listing" | "user" | "message";

export type Report = {
  id: string;
  reporterId: string;
  targetType: ReportTargetType;
  targetId: string;
  reason: string;
  details?: string;
  status: "pending" | "dismissed" | "actioned";
  createdAt: string;
};

export type ModerationAction = {
  id: string;
  moderatorId: string;
  targetType: ReportTargetType;
  targetId: string;
  action: string;
  reason: string;
  createdAt: string;
};
