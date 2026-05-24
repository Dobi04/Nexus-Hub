export const MemberRole = {
  OWNER: "OWNER",
  MEMBER: "MEMBER",
} as const

export type MemberRole = typeof MemberRole[keyof typeof MemberRole];