export type Role = "OWNER" | "ADMIN" | "MEMBER";

const order: Record<Role, number> = {
  OWNER: 3,
  ADMIN: 2,
  MEMBER: 1,
};

export function roleAtLeast(actual: Role, required: Role) {
  return order[actual] >= order[required];
}