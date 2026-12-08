import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/supabase"
import { requireStaff } from "@/lib/serverAuth"
import { getItemByID } from "@/lib/itemsServer"
import { convertDriveLink } from "@/lib/images"

type RouteContext = { params: Promise<{ itemID: string }> }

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

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { itemID: rawItemID } = await context.params
  const itemID = Number(rawItemID)

  if (!Number.isFinite(itemID)) {
    return NextResponse.json({ error: "Invalid item id" }, { status: 400 })
  }

  const body = await request.json()
  const actor = await requireStaff(Number(body.actorID))

  if (!actor) {
    return NextResponse.json(
      { error: "Only staff can update items" },
      { status: 403 }
    )
  }

  const updates: Record<string, unknown> = {}

  if (body.name !== undefined) {
    const name = cleanText(body.name)
    if (!name) {
      return NextResponse.json({ error: "name is required" }, { status: 400 })
    }
    updates.name = name
  }

  if (body.categoryID !== undefined) {
    const categoryID = Number(body.categoryID)
    if (!Number.isFinite(categoryID)) {
      return NextResponse.json(
        { error: "categoryID is required" },
        { status: 400 }
      )
    }
    updates.categoryID = categoryID
  }

  if (body.description !== undefined) {
    updates.description = cleanText(body.description)
  }
  if (body.zoneLabel !== undefined) {
    updates.zoneLabel = cleanText(body.zoneLabel)
  }
  if (body.shelf !== undefined) {
    updates.shelf = cleanNumber(body.shelf)
  }
  if (body.location !== undefined) {
    updates.location = cleanText(body.location)
  }

  if (Object.keys(updates).length > 0) {
    const { error } = await db
      .from("items")
      .update(updates)
      .eq("itemID", itemID)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
  }

  if (Array.isArray(body.photoUrls)) {
    const photoUrls: string[] = body.photoUrls
      .map((url: unknown) => convertDriveLink(String(url).trim()))
      .filter(Boolean)

    const { error: deleteError } = await db
      .from("itemsPhotos")
      .delete()
      .eq("itemID", itemID)

    if (deleteError) {
      return NextResponse.json({ error: deleteError.message }, { status: 500 })
    }

    if (photoUrls.length > 0) {
      const { error: insertError } = await db
        .from("itemsPhotos")
        .insert(photoUrls.map((filePath) => ({ itemID, filePath })))

      if (insertError) {
        return NextResponse.json(
          { error: insertError.message },
          { status: 500 }
        )
      }
    }
  }

  const item = await getItemByID(itemID)
  if (!item) {
    return NextResponse.json({ error: "Item not found" }, { status: 404 })
  }

  return NextResponse.json(item)
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { itemID: rawItemID } = await context.params
  const itemID = Number(rawItemID)

  if (!Number.isFinite(itemID)) {
    return NextResponse.json({ error: "Invalid item id" }, { status: 400 })
  }

  let actorID = Number(new URL(request.url).searchParams.get("actorID"))
  try {
    const body = await request.json()
    if (body?.actorID !== undefined) actorID = Number(body.actorID)
  } catch {
    // DELETE may be called without a body; the query string fallback is fine.
  }

  const actor = await requireStaff(actorID)
  if (!actor) {
    return NextResponse.json(
      { error: "Only staff can delete items" },
      { status: 403 }
    )
  }

  const { error } = await db.from("items").delete().eq("itemID", itemID)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
