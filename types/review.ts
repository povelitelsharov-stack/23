export type Review = {
  id: string;
  reviewerId: string;
  reviewedUserId: string;
  reviewerName: string;
  rating: number;
  comment?: string;
  createdAt: string;
};
