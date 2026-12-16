import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { Button } from "@/components/ui/button"
import { ListFilter } from "lucide-react"
import type { CategoryGet } from "@/api/api"

export interface TaskFilters {
  categoryId: string
  status: string
  deadline: string
}

interface TaskFiltersProps {
  categories: CategoryGet[]
  statuses: string[]
  draftFilters: TaskFilters
  open: boolean
  appliedFilters: TaskFilters
  onOpenChange: (open: boolean) => void
  onFiltersChange: (filters: TaskFilters) => void
  onApply: () => void
  onReset: () => void
}

export function TaskFiltersPanel({
  categories,
  statuses,
  draftFilters,
  open,
  appliedFilters,
  onOpenChange,
  onFiltersChange,
  onApply,
  onReset,
}: TaskFiltersProps) {

  function updateFilter(key: keyof TaskFilters, value: string | null) {
    onFiltersChange({
      ...draftFilters,
      [key]: value ?? "all",
    })
  }

  const hasActiveFilters = Object.values(appliedFilters).some(
    (value) => value !== "all"
  )

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            className="relative"
            aria-label="Фильтры"
          >
            <ListFilter />

            {hasActiveFilters && (
              <span className="absolute right-1 top-1 size-2 rounded-full bg-primary" />
            )}
          </Button>
        }
      />
      <PopoverContent align="end" className="w-80">
        <div className="flex flex-col gap-4">
          <h3 className="font-medium">Фильтры задач</h3>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Категория</label>
            <Select
              value={draftFilters.categoryId}
              onValueChange={(value) => updateFilter("categoryId", value)}
            >
              <SelectTrigger className="w-full">
                <SelectValue>
                  {draftFilters.categoryId === "all"
                    ? "Все категории"
                    : categories.find(
                      (category) => String(category.id) === draftFilters.categoryId
                    )?.name ?? "Все категории"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все категории</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={String(category.id)}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Статус</label>
            <Select
              value={draftFilters.status}
              onValueChange={(value) => updateFilter("status", value)}
            >
              <SelectTrigger className="w-full">
                <SelectValue>
                  {draftFilters.status === "all"
                    ? "Все статусы"
                    : draftFilters.status}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все статусы</SelectItem>
                {statuses.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Срок выполнения</label>
            <Select
              value={draftFilters.deadline}
              onValueChange={(value) => updateFilter("deadline", value)}
            >
              <SelectTrigger className="w-full">
                <SelectValue>
                  {{
                    all: "Любой срок",
                    none: "Без срока",
                    overdue: "Просроченные",
                    today: "На сегодня",
                    next7: "Ближайшие 7 дней",
                  }[draftFilters.deadline] ?? "Любой срок"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Любой срок</SelectItem>
                <SelectItem value="none">Без срока</SelectItem>
                <SelectItem value="overdue">Просроченные</SelectItem>
                <SelectItem value="today">На сегодня</SelectItem>
                <SelectItem value="next7">Ближайшие 7 дней</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-between gap-2">
            <Button type="button" variant="ghost" onClick={onReset}>
              Сбросить
            </Button>
            <Button type="button" onClick={onApply}>
              Применить
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

