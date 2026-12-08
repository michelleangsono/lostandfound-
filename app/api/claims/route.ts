import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/supabase"
import { getUser, requireStaff } from "@/lib/serverAuth"
import { getItemByID } from "@/lib/itemsServer"

export async function POST(request: NextRequest) {
  const body = await request.json()
  const itemID = Number(body.itemID)
  const userID = Number(body.userID)

  if (!Number.isFinite(itemID) || !Number.isFinite(userID)) {
    return NextResponse.json(
      { error: "itemID and userID are required" },
      { status: 400 }
    )
  }

  const user = await getUser(userID)
  if (!user || user.role !== "STUDENT") {
    return NextResponse.json(
      { error: "Only students can claim items" },
      { status: 403 }
    )
  }

  const item = await getItemByID(itemID)
  if (!item) {
    return NextResponse.json({ error: "Item not found" }, { status: 404 })
  }
  if (item.isClaimed) {
    return NextResponse.json(
      { error: "This item has already been claimed" },
      { status: 409 }
    )
  }

  const { data: claim, error } = await db
    .from("claims")
    .insert({ itemID, userID })
    .select("claimID,itemID,userID,claimTime")
    .single()

  if (error || !claim) {
    return NextResponse.json(
      { error: error?.message ?? "Could not claim item" },
      { status: 500 }
    )
  }

  const { error: updateError } = await db
    .from("items")
    .update({ isClaimed: true })
    .eq("itemID", itemID)

  if (updateError) {
    await db.from("claims").delete().eq("claimID", claim.claimID)
    return NextResponse.json({ error: updateError.message }, { status: 500 })
  }

  return NextResponse.json(claim, { status: 201 })
}

export async function DELETE(request: NextRequest) {
  const body = await request.json()
  const itemID = Number(body.itemID)

  if (!Number.isFinite(itemID)) {
    return NextResponse.json({ error: "itemID is required" }, { status: 400 })
  }

  // Staff can release an item from all claims.
  if (body.actorID !== undefined) {
    const actor = await requireStaff(Number(body.actorID))
    if (!actor) {
      return NextResponse.json(
        { error: "Only staff can release claims" },
        { status: 403 }
      )
    }

    const { error } = await db.from("claims").delete().eq("itemID", itemID)
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const { error: updateError } = await db
      .from("items")
      .update({ isClaimed: false })
      .eq("itemID", itemID)

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    return NextResponse.json({ ok: true })
  }

  const userID = Number(body.userID)
  if (!Number.isFinite(userID)) {
    return NextResponse.json({ error: "userID is required" }, { status: 400 })
  }

  const { error } = await db
    .from("claims")
    .delete()
    .eq("itemID", itemID)
    .eq("userID", userID)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const { data: remaining } = await db
    .from("claims")
    .select("claimID")
    .eq("itemID", itemID)

  if ((remaining?.length ?? 0) === 0) {
    await db.from("items").update({ isClaimed: false }).eq("itemID", itemID)
  }

  return NextResponse.json({ ok: true })
}
