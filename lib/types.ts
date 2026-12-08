export type Role = "STUDENT" | "STAFF"

export interface User {
  userID: number
  email: string
  fullName: string | null
  password: string | null
  role: Role | null
}

/** The user object stored in sessionStorage. Never store the password. */
export type AuthUser = Omit<User, "password">

export interface Category {
  categoryID: number
  name: string
}

export interface Item {
  itemID: number
  categoryID: number
  loggedBy: number | null
  name: string | null
  description: string | null
  zoneLabel: string | null
  shelf: number | null
  location: string | null
  isClaimed: boolean | null
  dateAdded: string | null
}

export interface ItemPhoto {
  photoID: number
  itemID: number
  filePath: string | null
  updatedAt: string | null
}

export interface Claim {
  claimID: number
  itemID: number
  userID: number | null
  claimTime: string | null
  user: { userID: number; fullName: string | null } | null
}

export interface ItemWithDetail extends Item {
  category: Category | null
  loggedByUser: { userID: number; fullName: string | null } | null
  photos: ItemPhoto[]
  claims: Claim[]
}

export interface ItemInput {
  name: string
  categoryID: number
  description?: string | null
  zoneLabel?: string | null
  shelf?: number | null
  location?: string | null
  photoUrls?: string[]
}

export interface Report {
  reportID: number
  itemID: number
  userID: number | null
  reportType: string | null
  description: string | null
  status: string | null
  createdAt: string | null
  resolveBy: number | null
  item: { itemID: number; name: string | null } | null
  user: ReporterSummary | null
  resolver: { userID: number; fullName: string | null } | null
}

export interface ReporterSummary {
  userID: number
  fullName: string | null
  email: string | null
  role: Role | null
}

export interface AppNotification {
  id: number
  createdAt: string | null
  detail: string | null
  link: string | null
  userID: number | null
  isRead: boolean | null
}
