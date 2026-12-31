import type { PublicUser, UserPlan, UserRole } from "@/shared/types";

export interface StoredUserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  avatar: string;
  role: UserRole;
  plan: UserPlan;
  totalConversions: number;
  storageUsedBytes: number;
  defaultQuality: number;
  favoriteTools?: string[];
  createdAt: string;
  lastLoginAt?: string;
}

export function toPublicUser(user: StoredUserRecord): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    role: user.role,
    plan: user.plan,
    totalConversions: user.totalConversions || 0,
    storageUsedBytes: user.storageUsedBytes || 0,
    defaultQuality: user.defaultQuality ?? 80,
    favoriteTools: Array.isArray(user.favoriteTools) ? user.favoriteTools : [],
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
  };
}
