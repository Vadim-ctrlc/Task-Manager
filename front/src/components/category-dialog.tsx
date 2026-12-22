import { useEffect, useState } from "react"
import type { CategoryCreate, CategoryGet } from "@/api/api"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"

interface CategoryDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  category: CategoryGet | null
  onConfirm: (data: CategoryCreate, categoryId: number | null) => Promise<void>
}

export function CategoryDialog({
  isOpen,
  onOpenChange,
  category,
  onConfirm,
}: CategoryDialogProps) {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isEditing = category !== null

  useEffect(() => {
    if (isOpen) {
      setName(category?.name ?? "")
      setDescription(category?.description ?? "")
      setError(null)
    }
  }, [isOpen, category])

  function normalizeCategoryName(value: string): string {
    const trimmed = value.trim()
    if (!trimmed) return ""

    return (
      trimmed[0].toLocaleUpperCase() +
      trimmed.slice(1).toLocaleLowerCase()
    )
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const normalizedName = normalizeCategoryName(name)
    if (!normalizedName) return

    setIsSaving(true)
    setError(null)

    try {
      await onConfirm(
        {
          name: normalizedName,
          description: description.trim() || null,
        },
        category?.id ?? null
      )
      onOpenChange(false)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEditing
            ? "Не удалось изменить категорию"
            : "Не удалось создать категорию"
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Редактировать категорию" : "Создать категорию"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="category-name">Название</Label>
            <Input
              id="category-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Например, Работа"
              maxLength={32}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category-description">Описание</Label>
            <Textarea
              id="category-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Необязательное описание"
            />
          </div>

          {error && (
            <p className="text-sm text-destructive">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSaving}
            >
              Отмена
            </Button>

            <Button type="submit" disabled={!name.trim() || isSaving}>
              {isSaving
                ? "Сохранение..."
                : isEditing
                  ? "Сохранить"
                  : "Создать"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
