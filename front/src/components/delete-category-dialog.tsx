
import { useState } from "react"
import type { CategoryGet } from "@/api/api"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { DeleteTaskDialog } from "@/components/delete-task-dialog"

interface DeleteCategoryDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  categories: CategoryGet[]
  onConfirm: (categoryId: number) => Promise<void>
}

export function DeleteCategoryDialog({
  isOpen,
  onOpenChange,
  categories,
  onConfirm,
}: DeleteCategoryDialogProps) {
  const [categoryId, setCategoryId] = useState("")
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  const selectedCategory = categories.find(
    (category) => String(category.id) === categoryId
  )

  function handleOpenChange(open: boolean) {
    onOpenChange(open)
    if (!open) setCategoryId("")
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Удалить категорию</DialogTitle>
          </DialogHeader>

          <Select
            value={categoryId}
            onValueChange={(value) => setCategoryId(value ?? "")}
          >
            <SelectTrigger className="w-[95%]">
              <SelectValue>
                {selectedCategory?.name ?? "Выберите категорию"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem
                  key={category.id}
                  value={String(category.id)}
                >
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => handleOpenChange(false)}
            >
              Отмена
            </Button>
            <Button
              variant="destructive"
              disabled={!selectedCategory}
              onClick={() => {
                setIsConfirmOpen(true)
                onOpenChange(false)
              }}
            >
              Продолжить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DeleteTaskDialog
        isOpen={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        targetItemName={`категорию «${selectedCategory?.name ?? ""}»`}
        description="Категорию можно удалить только в том случае, если к ней не привязаны задачи."
        onConfirm={async () => {
          if (!categoryId) return
          await onConfirm(Number(categoryId))
          setCategoryId("")
        }}
      />
    </>
  )
}
