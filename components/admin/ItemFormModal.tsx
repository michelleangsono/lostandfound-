"use client"

import { useState } from "react"
import { Loader2, Plus, Trash2, X } from "lucide-react"
import { Category, ItemInput, ItemWithDetail } from "@/lib/types"

const fieldClass =
  "w-full bg-[#161616] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 outline-none focus:border-[#2563eb] placeholder:text-zinc-600"

const labelClass =
  "text-xs text-zinc-400 font-semibold uppercase tracking-wider block mb-1.5"

export function ItemFormModal({
  item,
  categories,
  onClose,
  onSave,
  onCreateCategory,
}: {
  item: ItemWithDetail | null
  categories: Category[]
  onClose: () => void
  onSave: (input: ItemInput) => Promise<void>
  onCreateCategory: (name: string) => Promise<Category>
}) {
  const [name, setName] = useState(item?.name ?? "")
  const [description, setDescription] = useState(item?.description ?? "")
  const [categoryID, setCategoryID] = useState(
    item
      ? String(item.categoryID)
      : categories[0]
        ? String(categories[0].categoryID)
        : ""
  )
  const [zoneLabel, setZoneLabel] = useState(item?.zoneLabel ?? "")
  const [shelf, setShelf] = useState(
    item?.shelf !== null && item?.shelf !== undefined ? String(item.shelf) : ""
  )
  const [location, setLocation] = useState(item?.location ?? "")
  const [photoUrls, setPhotoUrls] = useState<string[]>(
    item
      ? item.photos.map((photo) => photo.filePath ?? "").filter(Boolean)
      : [""]
  )
  const [newCategory, setNewCategory] = useState("")
  const [addingCategory, setAddingCategory] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const updatePhoto = (index: number, value: string) => {
    setPhotoUrls((prev) =>
      prev.map((url, currentIndex) => (currentIndex === index ? value : url))
    )
  }

  const addPhotoField = () => setPhotoUrls((prev) => [...prev, ""])

  const removePhotoField = (index: number) => {
    setPhotoUrls((prev) =>
      prev.length === 1 ? [""] : prev.filter((_, currentIndex) => currentIndex !== index)
    )
  }

  const handleAddCategory = async () => {
    const value = newCategory.trim()
    if (!value) return

    setAddingCategory(true)
    setError(null)
    try {
      const category = await onCreateCategory(value)
      setCategoryID(String(category.categoryID))
      setNewCategory("")
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not create the category"
      )
    } finally {
      setAddingCategory(false)
    }
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!name.trim()) {
      setError("Item name is required")
      return
    }
    if (!categoryID) {
      setError("Choose a category or add a new one")
      return
    }

    setSaving(true)
    setError(null)
    try {
      await onSave({
        name: name.trim(),
        categoryID: Number(categoryID),
        description: description.trim() || null,
        zoneLabel: zoneLabel.trim() || null,
        shelf: shelf.trim() === "" ? null : Number(shelf),
        location: location.trim() || null,
        photoUrls: photoUrls.map((url) => url.trim()).filter(Boolean),
      })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the item")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#1c1c1e] border border-zinc-800 rounded-2xl shadow-2xl">
        <div className="sticky top-0 bg-[#1c1c1e] border-b border-zinc-800 px-5 py-4 flex items-center justify-between z-10">
          <div>
            <h2 className="text-white font-bold text-lg">
              {item ? "Edit item" : "Add found item"}
            </h2>
            <p className="text-zinc-500 text-xs mt-0.5">
              {item
                ? "Update the details stored for this item."
                : "New items are recorded as added by you."}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-200 text-sm rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <div>
            <label className={labelClass} htmlFor="item-name">
              Item name *
            </label>
            <input
              id="item-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Black umbrella"
              className={fieldClass}
              required
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass} htmlFor="item-category">
                Category *
              </label>
              <select
                id="item-category"
                value={categoryID}
                onChange={(e) => setCategoryID(e.target.value)}
                className={fieldClass}
                required
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category.categoryID} value={category.categoryID}>
                    {category.name}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-2 mt-2">
                <input
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="New category"
                  className={`${fieldClass} flex-1`}
                />
                <button
                  type="button"
                  onClick={handleAddCategory}
                  disabled={addingCategory || !newCategory.trim()}
                  className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl text-xs font-semibold bg-[#0f3d79] text-white hover:bg-[#154fa1] disabled:opacity-50 transition-colors"
                >
                  {addingCategory ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Plus size={14} />
                  )}
                  Add
                </button>
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="item-zone">
                Zone / area
              </label>
              <input
                id="item-zone"
                value={zoneLabel}
                onChange={(e) => setZoneLabel(e.target.value)}
                placeholder="e.g. Library"
                className={fieldClass}
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass} htmlFor="item-shelf">
                Shelf
              </label>
              <input
                id="item-shelf"
                type="number"
                value={shelf}
                onChange={(e) => setShelf(e.target.value)}
                placeholder="e.g. 3"
                className={fieldClass}
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="item-location">
                Location
              </label>
              <input
                id="item-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Reception cupboard"
                className={fieldClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="item-description">
              Description
            </label>
            <textarea
              id="item-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Colour, markings, contents, etc."
              className={`${fieldClass} resize-none`}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className={`${labelClass} mb-0`}>Photo links</label>
              <button
                type="button"
                onClick={addPhotoField}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#3b82f6] hover:text-blue-400 transition-colors"
              >
                <Plus size={14} />
                Add photo
              </button>
            </div>
            <div className="flex flex-col gap-2">
              {photoUrls.map((url, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    value={url}
                    onChange={(e) => updatePhoto(index, e.target.value)}
                    placeholder="Paste a Google Drive share link or image URL"
                    className={`${fieldClass} flex-1`}
                  />
                  <button
                    type="button"
                    onClick={() => removePhotoField(index)}
                    className="p-2.5 rounded-xl text-zinc-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors"
                    aria-label="Remove photo"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-zinc-500 mt-2">
              Google Drive links are converted to a viewable thumbnail.
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-zinc-800 pt-4 mt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold border border-zinc-700 text-zinc-300 hover:bg-zinc-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#0f3d79] text-white hover:bg-[#154fa1] disabled:opacity-60 transition-colors"
            >
              {saving && <Loader2 size={16} className="animate-spin" />}
              {item ? "Save changes" : "Add item"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
