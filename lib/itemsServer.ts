import { db } from "@/lib/supabase"
import { Category, Claim, Item, ItemPhoto, ItemWithDetail } from "@/lib/types"

export const ITEM_SELECT = [
  "*",
  "categories!items_categoryID_fkey(categoryID,name)",
  "users!items_loggedBy_fkey(userID,fullName)",
  "itemsPhotos(photoID,itemID,filePath,updatedAt)",
  "claims(claimID,itemID,userID,claimTime,users!claims_userID_fkey(userID,fullName))",
].join(",")

interface RawClaim {
  claimID: number
  itemID: number
  userID: number | null
  claimTime: string | null
  users?: { userID: number; fullName: string | null } | null
}

export interface RawItemRow {
  [key: string]: unknown
  categories?: Category | null
  users?: { userID: number; fullName: string | null } | null
  itemsPhotos?: ItemPhoto[]
  claims?: RawClaim[]
}

export function mapItem(row: RawItemRow): ItemWithDetail {
  const { categories, users, itemsPhotos, claims, ...item } = row

  return {
    ...(item as unknown as Item),
    category: categories ?? null,
    loggedByUser: users ?? null,
    photos: itemsPhotos ?? [],
    claims: (claims ?? []).map(
      (claim): Claim => ({
        claimID: claim.claimID,
        itemID: claim.itemID,
        userID: claim.userID,
        claimTime: claim.claimTime,
        user: claim.users ?? null,
      })
    ),
  }
}

export async function getItemByID(itemID: number): Promise<ItemWithDetail | null> {
  const { data, error } = await db
    .from("items")
    .select(ITEM_SELECT)
    .eq("itemID", itemID)
    .maybeSingle()

  if (error) throw error
  return data ? mapItem(data as unknown as RawItemRow) : null
}
