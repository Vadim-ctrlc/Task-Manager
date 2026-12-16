import type { CategoryGet } from "@/api/api"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface SelectCategoryDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  categories: CategoryGet[]
  onSelect: (category: CategoryGet) => void
}

export function SelectCategoryDialog({
  isOpen,
  onOpenChange,
  categories,
  onSelect,
}: SelectCategoryDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Выберите категорию</DialogTitle>
        </DialogHeader>

        <Select
          onValueChange={(value) => {
            const category = categories.find(
              (item) => String(item.id) === value
            )

            if (category) {
              onSelect(category)
              onOpenChange(false)
            }
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Выберите категорию" />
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
      </DialogContent>
    </Dialog>
  )
}
