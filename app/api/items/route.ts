import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/supabase"
import { requireStaff } from "@/lib/serverAuth"
import {
  getItemByID,
  ITEM_SELECT,
  mapItem,
  RawItemRow,
} from "@/lib/itemsServer"
import { convertDriveLink } from "@/lib/images"

async function notifyStudentsOfNewItem(input: {
  itemID: number
  name: string
  zoneLabel: string | null
}) {
  try {
    const { data: students, error } = await db
      .from("users")
      .select("userID")
      .eq("role", "STUDENT")

    if (error || !students || students.length === 0) return

    const detail = `New item added: ${input.name}${
      input.zoneLabel ? ` · ${input.zoneLabel}` : ""
    }`

    const { error: notifyError } = await db.from("notifications").insert(
      students.map((student) => ({
        userID: student.userID,
        detail,
        link: `/dashboard?item=${input.itemID}`,
        isRead: false,
      }))
    )

    if (notifyError) {
      console.error("Could not create item notifications:", notifyError)
    }
  } catch (err) {
    console.error("Could not create item notifications:", err)
  }
}

function cleanText(value: unknown): string | null {
  if (value === undefined || value === null) return null
  const text = String(value).trim()
  return text || null
}

function cleanNumber(value: unknown): number | null {
  if (value === undefined || value === null || value === "") return null
  const num = Number(value)
  return Number.isFinite(num) ? num : null
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const claimedBy = searchParams.get("claimedBy")

  const { data, error } = await db
    .from("items")
    .select(ITEM_SELECT)
    .order("dateAdded", { ascending: false })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  let items = ((data ?? []) as unknown as RawItemRow[]).map(mapItem)

  if (claimedBy) {
    const userID = Number(claimedBy)
    items = items.filter((item) =>
      item.claims.some((claim) => claim.userID === userID)
    )
  }

  return NextResponse.json(items)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const actor = await requireStaff(Number(body.actorID))

  if (!actor) {
    return NextResponse.json(
      { error: "Only staff can create items" },
      { status: 403 }
    )
  }

  const name = cleanText(body.name)
  const categoryID = Number(body.categoryID)

  if (!name) {
    return NextResponse.json({ error: "name is required" }, { status: 400 })
  }
  if (!Number.isFinite(categoryID)) {
    return NextResponse.json(
      { error: "categoryID is required" },
      { status: 400 }
    )
  }

  const { data: inserted, error } = await db
    .from("items")
    .insert({
      name,
      categoryID,
      description: cleanText(body.description),
      zoneLabel: cleanText(body.zoneLabel),
      shelf: cleanNumber(body.shelf),
      location: cleanText(body.location),
      loggedBy: actor.userID,
      isClaimed: false,
    })
    .select("itemID")
    .single()

  if (error || !inserted) {
    return NextResponse.json(
      { error: error?.message ?? "Could not create item" },
      { status: 500 }
    )
  }

  const photoUrls: string[] = Array.isArray(body.photoUrls)
    ? body.photoUrls
        .map((url: unknown) => convertDriveLink(String(url).trim()))
        .filter(Boolean)
    : []

  if (photoUrls.length > 0) {
    const { error: photoError } = await db.from("itemsPhotos").insert(
      photoUrls.map((filePath) => ({ itemID: inserted.itemID, filePath }))
    )

    if (photoError) {
      // Keep the item table clean if the photo insert fails.
      await db.from("items").delete().eq("itemID", inserted.itemID)
      return NextResponse.json({ error: photoError.message }, { status: 500 })
    }
  }

  const item = await getItemByID(inserted.itemID)

  await notifyStudentsOfNewItem({
    itemID: inserted.itemID,
    name,
    zoneLabel: cleanText(body.zoneLabel),
  })

  return NextResponse.json(item, { status: 201 })
}
