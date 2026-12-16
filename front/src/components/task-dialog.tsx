
import { useEffect, useState } from "react"

import type {
  TaskGet,
  TaskCreate,
  CategoryGet,
} from "@/api/api"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"

interface TaskDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  categories: CategoryGet[]
  task: TaskGet | null
  onConfirm: (data: TaskCreate) => Promise<void>
}

export function TaskDialog({
  isOpen,
  onOpenChange,
  categories,
  task,
  onConfirm,
}: TaskDialogProps) {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [categoryId, setCategoryId] = useState<string>("")
  const [deadline, setDeadline] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  const isEditing = task !== null

  useEffect(() => {
    if (!isOpen) return

    setName(task?.name ?? "")
    setDescription(task?.description ?? "")
    setCategoryId(task ? String(task.category_id) : "")
    setDeadline(task?.deadline ?? "")
  }, [isOpen, task])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!categoryId) return

    setIsSaving(true)

    try {
      console.log({
        categoryId,
        payload: {
          name: name.trim(),
          description: description.trim() || null,
          category_id: Number(categoryId),
          deadline: deadline || null,
        },
      })

      await onConfirm({
        name: name.trim(),
        description: description.trim() || null,
        category_id: Number(categoryId),
        deadline: deadline || null,
      })

      onOpenChange(false)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {isEditing ? "Редактирование задачи" : "Создание задачи"}
            </DialogTitle>
            <DialogDescription>
              {isEditing
                ? "Измените необходимые поля задачи."
                : "Заполните информацию о новой задаче."}
            </DialogDescription>
          </DialogHeader>

          <FieldGroup className="py-4">
            <Field>
              <Label htmlFor="task-name">Название</Label>
              <Input
                id="task-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={64}
                required
              />
            </Field>

            <Field>
              <Label htmlFor="task-description">Описание</Label>
              <Textarea
                id="task-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </Field>

            <Field>
              <Label>Категория</Label>
              <Select
                value={categoryId}
                onValueChange={(value) => setCategoryId(value ?? "")}
              >
                <SelectTrigger>
                  <SelectValue>
                    {categories.find(
                      (category) => String(category.id) === categoryId
                    )?.name ?? "Выберите категорию"}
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
            </Field>

            <Field>
              <Label htmlFor="task-deadline">Срок выполнения</Label>
              <Input
                id="task-deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </Field>
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Отмена
            </Button>
            <Button
              type="submit"
              disabled={isSaving || !name.trim() || !categoryId}
            >
              {isSaving ? "Сохранение..." : "Сохранить"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

