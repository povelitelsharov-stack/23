export type AuthorizationRule = {
  resource: string;
  action: string;
  roles: string[];
};

export const authorizationRules: AuthorizationRule[] = [
  {
    resource: "listing",
    action: "create",
    roles: ["user", "seller", "admin"],
  },
  {
    resource: "listing",
    action: "update",
    roles: ["user", "seller", "admin"],
  },
  {
    resource: "listing",
    action: "delete",
    roles: ["user", "seller", "admin"],
  },
  {
    resource: "listing",
    action: "view",
    roles: ["guest", "user", "seller", "admin"],
  },
  {
    resource: "profile",
    action: "update",
    roles: ["user", "seller", "moderator", "admin"],
  },
  {
    resource: "message",
    action: "create",
    roles: ["user", "seller", "moderator", "admin"],
  },
  {
    resource: "report",
    action: "create",
    roles: ["user", "seller", "moderator", "admin"],
  },
];

export const authorize = (role: string, resource: string, action: string) => {
  const rule = authorizationRules.find(
    (item) => item.resource === resource && item.action === action
  );

  return rule?.roles.includes(role) ?? false;
};

export const canPerformAction = (role: string, resource: string, action: string) => authorize(role, resource, action);
