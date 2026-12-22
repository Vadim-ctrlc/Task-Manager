import { useEffect, useState, useMemo } from 'react'
import './App.css'

import { cn } from "@/lib/utils"

import { ThemeProvider } from "@/components/theme-provider"
import { AppKanban } from '@/components/kanban'
import type { Task } from '@/components/kanban'
import { DeleteTaskDialog } from '@/components/delete-task-dialog'
import { ModeToggle } from '@/components/mode-toggle'
import { TaskDialog } from '@/components/task-dialog'
import { CategoryDialog } from '@/components/category-dialog'
import { SelectCategoryDialog } from "@/components/select-category-dialog"
import { DeleteCategoryDialog } from '@/components/delete-category-dialog'
import { TaskFiltersPanel, type TaskFilters } from "@/components/task-filters"

import { buttonVariants } from "@/components/ui/button"
import { Button } from '@/components/ui/button'
import { Input } from "@/components/ui/input"
import { Plus } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuContent
} from '@/components/ui/dropdown-menu'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { Toaster } from "@/components/ui/sonner"

import { api } from '@/api/api'
import type { TaskGet, CategoryGet, StatusGet, ReplyGet, TaskCreate, CategoryCreate } from '@/api/api'
import { toast } from 'sonner'

const EMPTY_FILTERS: TaskFilters = {
  categoryId: "all",
  status: "all",
  deadline: "all",
}

type SortOption =
  | "Без сортировки"
  | "Сначала новые"
  | "Сначала старые"

function App() {
  const [serverCategories, setServerCategories] = useState<CategoryGet[]>([])
  const [serverStatuses, setServerStatuses] = useState<StatusGet[]>([])
  const [columns, setColumns] = useState<Record<string, Task[]>>({})
  const [report, setReport] = useState<ReplyGet[]>([])

  const [serverTasks, setServerTasks] = useState<TaskGet[]>([])
  const [selectedTask, setSelectedTask] = useState<TaskGet | null>(null)

  const [taskDialogIsOpen, setTaskDialogIsOpen] = useState(false)
  const [deleteDialogIsOpen, setDeleteDialogIsOpen] = useState(false)
  const [taskToDelete, setTaskToDelete] = useState<TaskGet | null>(null)
  const [categoryDialogIsOpen, setCategoryDialogIsOpen] = useState(false)

  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")

  const [draftFilters, setDraftFilters] = useState<TaskFilters>(EMPTY_FILTERS)
  const [appliedFilters, setAppliedFilters] = useState<TaskFilters>(EMPTY_FILTERS)
  const [filterOpen, setFilterOpen] = useState(false)

  const [sortOption, setSortOption] = useState<SortOption>("Без сортировки")

  const [deleteCategoryDialogIsOpen, setDeleteCategoryDialogIsOpen] = useState(false)
  const [editCategoryDialogIsOpen, setEditCategoryDialogIsOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<CategoryGet | null>(null)

  function mapTasksToColumns(
    tasks: TaskGet[],
    categories: CategoryGet[],
    statuses: StatusGet[],
  ): Record<string, Task[]> {
    // Создаём все колонки, даже если в них пока нет задач
    const columns: Record<string, Task[]> = Object.fromEntries(
      statuses.map((status) => [status.name, []])
    )

    // Распределяем задачи по соответствующим колонкам
    tasks.forEach((task) => {
      const mappedTask: Task = {
        id: String(task.id),
        title: task.name,
        description: task.description,
        category:
          categories.find((category) => category.id === task.category_id)?.name ??
          "Без категории",
        category_id: task.category_id,
        created_at: task.created_at,
        deadline: task.deadline ?? undefined,
      }

        ; (columns[task.status] ??= []).push(mappedTask)
    })

    return columns
  }

  function getLocalDateString(date = new Date()) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const day = String(date.getDate()).padStart(2, "0")

    return `${year}-${month}-${day}`
  }

  const filteredColumns = useMemo(() => {
    const today = getLocalDateString()

    const nextWeekDate = new Date()
    nextWeekDate.setDate(nextWeekDate.getDate() + 7)
    const nextWeek = getLocalDateString(nextWeekDate)

    return Object.fromEntries(
      Object.entries(columns).map(([status, tasks]) => {
        const filteredTasks = tasks.filter((task) => {
          // Фильтр по категории
          const matchesCategory =
            appliedFilters.categoryId === "all" ||
            task.category_id === Number(appliedFilters.categoryId)

          // Фильтр по статусу
          const matchesStatus =
            appliedFilters.status === "all" ||
            status === appliedFilters.status

          // Фильтр по сроку
          const deadline = task.deadline ?? null

          const matchesDeadline = (() => {
            switch (appliedFilters.deadline) {
              case "none":
                return deadline === null

              case "overdue":
                return deadline !== null && deadline < today

              case "today":
                return deadline === today

              case "next7":
                return (
                  deadline !== null &&
                  deadline >= today &&
                  deadline <= nextWeek
                )

              default:
                return true
            }
          })()

          // Поиск по названию и описанию
          const query = debouncedSearch

          const matchesSearch =
            !query ||
            task.title.toLocaleLowerCase().includes(query) ||
            (task.description ?? "").toLocaleLowerCase().includes(query)

          return (
            matchesCategory &&
            matchesStatus &&
            matchesDeadline &&
            matchesSearch
          )
        })

        // Сортировка внутри каждой колонки
        return [status, sortTasks(filteredTasks, sortOption)]
      })
    )
  }, [columns, debouncedSearch, appliedFilters, sortOption])

  function sortTasks(tasks: Task[], sortOption: SortOption): Task[] {
    const result = [...tasks]

    switch (sortOption) {
      case "Сначала новые":
        return result.sort((a, b) =>
          b.created_at.localeCompare(a.created_at)
        )

      case "Сначала старые":
        return result.sort((a, b) =>
          a.created_at.localeCompare(b.created_at)
        )

      case "Без сортировки":
        return result
    }
  }

  async function reloadTasks() {
    const [tasks, categories, statuses] = await Promise.all([
      api.getTasks(),
      api.getCategories(),
      api.getStatuses(),
    ])

    const mapped = mapTasksToColumns(tasks, categories, statuses)

    setServerTasks(tasks)
    setServerCategories(categories)
    setServerStatuses(statuses)
    setColumns(mapped)

    try {
      const reply = await api.getReply()
      setReport(reply)
    } catch (error) {
      console.error("Error loading statistics:", error)
      toast.error("Не удалось получить статистику!")
      setReport([])
    }
  }

  async function handleSaveTask(data: TaskCreate) {
    if (selectedTask) {
      await api.updateTask(selectedTask.id, data)
    } else {
      await api.createTask(data)
    }

    await reloadTasks()
    setSelectedTask(null)
  }

  function handleTaskAction(action: 'edit' | 'delete', task: Task) {
    const serverTask = serverTasks.find(
      (item) => String(item.id) === task.id
    )

    if (!serverTask) return

    if (action === 'edit') {
      setSelectedTask(serverTask)
      setTaskDialogIsOpen(true)
    }

    if (action === 'delete') {
      setTaskToDelete(serverTask)
      setDeleteDialogIsOpen(true)
    }
  }

  async function handleDeleteTask() {
    if (!taskToDelete) return

    try {
      await api.deleteTask(taskToDelete.id)
      await reloadTasks()
      setDeleteDialogIsOpen(false)
      setTaskToDelete(null)
    } catch (error) {
      console.error('Error deleting task:', error)
      toast.error("Не удалось удалить задачу!")
    }
  }

  async function handleTaskMove(task: Task, newStatus: string) {
    try {
      const serverTask = serverTasks.find(
        (item) => String(item.id) === task.id
      )

      if (!serverTask) return

      await api.updateTask(serverTask.id, {
        status: newStatus,
      })

      await reloadTasks()
    } catch (error) {
      console.error("Error while updating task status:", error)
      toast.error("Не удалось обновить статус задачи!")
      await reloadTasks()
    }
  }

  async function handleSaveCategory(
    data: CategoryCreate,
    categoryId: number | null
  ) {
    try {
      if (categoryId !== null) {
        await api.updateCategory(categoryId, data)
      } else {
        await api.createCategory(data)
      }

      await reloadTasks()
    } catch (error) {
      console.error("Error saving category:", error)
      throw error
    }
  }

  function handleFilterOpenChange(open: boolean) {
    if (open) {
      setDraftFilters(appliedFilters)
    } else {
      // Отменяем изменения, которые не были применены
      setDraftFilters(appliedFilters)
    }

    setFilterOpen(open)
  }

  function handleApplyFilters() {
    setAppliedFilters(draftFilters)
    setFilterOpen(false)
  }

  function handleResetFilters() {
    setDraftFilters(EMPTY_FILTERS)
    setAppliedFilters(EMPTY_FILTERS)
  }

  async function handleDeleteCategory(categoryId: number) {
    await api.deleteCategory(categoryId)
    await reloadTasks()
    setSelectedCategory(null)
  }

  useEffect(() => {
    async function loadCategories() {
      try {
        const categories = await api.getCategories()
        setServerCategories(categories)
        await loadTasks(categories)
      } catch (error) {
        console.error("Error while loading categories:", error)
        toast.error("Не удалось загрузить категории!")
      }
    }

    async function loadTasks(categories: CategoryGet[]) {
      try {
        const [tasks, statuses] = await Promise.all([
          api.getTasks(),
          api.getStatuses(),
        ])

        const mapped = mapTasksToColumns(tasks, categories, statuses)

        setServerTasks(tasks)
        setServerStatuses(statuses)
        setColumns(mapped)

        try {
          const reply = await api.getReply()
          setReport(reply)
        } catch (error) {
          console.error("Error loading statistics:", error)
          toast.error("Не удалось получить статистику!")
          setReport([])
        }
      } catch (error) {
        console.error("Error while loading tasks:", error)
        toast.error("Не удалось загрузить задачи!")
      }
    }

    loadCategories()
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim().toLocaleLowerCase())
    }, 300)

    return () => clearTimeout(timer)
  }, [search])

  return (
    <>
      <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
        <Toaster />
        <div className="px-4 ...">
          <div className="pt-4 ...">
            <div className="flex justify-end gap-2">

              <Input
                placeholder="Поиск задач..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />

              <TaskFiltersPanel
                categories={serverCategories}
                statuses={serverStatuses.map((status) => status.name)}
                draftFilters={draftFilters}
                open={filterOpen}
                appliedFilters={appliedFilters}
                onOpenChange={handleFilterOpenChange}
                onFiltersChange={setDraftFilters}
                onApply={handleApplyFilters}
                onReset={handleResetFilters}
              />

              <Select
                value={sortOption}
                onValueChange={(value) => setSortOption(value as SortOption)}
              >
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Сортировка" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Без сортировки">Без сортировки</SelectItem>
                  <SelectItem value="Сначала новые">Сначала новые</SelectItem>
                  <SelectItem value="Сначала старые">Сначала старые</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                size="icon"
                onClick={() => {
                  setSelectedTask(null)
                  setTaskDialogIsOpen(true)
                }}
              >
                <Plus className="size-4" />
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger
                  className={cn(buttonVariants({ variant: "outline" }), "w-auto min-w-[110px]")}
                >
                  Категории
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" className="w-40">
                  <DropdownMenuItem
                    disabled={serverCategories.length === 0}
                    onClick={() => setEditCategoryDialogIsOpen(true)}
                  >
                    Редактировать
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={() => {
                      setSelectedCategory(null)
                      setCategoryDialogIsOpen(true)
                    }}
                  >
                    Создать
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    disabled={serverCategories.length === 0}
                    onClick={() => setDeleteCategoryDialogIsOpen(true)}
                  >
                    Удалить
                  </DropdownMenuItem>

                </DropdownMenuContent>
              </DropdownMenu>

              <ModeToggle />

            </div>
            <div className="pt-4 ...">

              <AppKanban
                data={filteredColumns}
                report={report}
                onTaskAction={handleTaskAction}
                onTaskMove={handleTaskMove}
              />

              <TaskDialog
                isOpen={taskDialogIsOpen}
                onOpenChange={(open) => {
                  setTaskDialogIsOpen(open)
                  if (!open) setSelectedTask(null)
                }}
                categories={serverCategories}
                task={selectedTask}
                onConfirm={handleSaveTask}
              />

              <DeleteTaskDialog
                isOpen={deleteDialogIsOpen}
                onOpenChange={setDeleteDialogIsOpen}
                targetItemName={taskToDelete?.name ?? "эту задачу"}
                onConfirm={handleDeleteTask}
              />

              <CategoryDialog
                isOpen={categoryDialogIsOpen}
                onOpenChange={(open) => {
                  setCategoryDialogIsOpen(open)
                  if (!open) setSelectedCategory(null)
                }}
                category={selectedCategory}
                onConfirm={handleSaveCategory}
              />

              <SelectCategoryDialog
                isOpen={editCategoryDialogIsOpen}
                onOpenChange={setEditCategoryDialogIsOpen}
                categories={serverCategories}
                onSelect={(category) => {
                  setSelectedCategory(category)
                  setEditCategoryDialogIsOpen(false)
                  setCategoryDialogIsOpen(true)
                }}
              />

              <DeleteCategoryDialog
                isOpen={deleteCategoryDialogIsOpen}
                onOpenChange={(open) => {
                  setDeleteCategoryDialogIsOpen(open)
                  if (!open) setSelectedCategory(null)
                }}
                categories={serverCategories}
                onConfirm={handleDeleteCategory}
              />

            </div>
          </div>
        </div>
      </ThemeProvider>
    </>
  )
}

export default App
