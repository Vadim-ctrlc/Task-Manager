import { useState, useEffect } from "react"
import type { ComponentProps } from "react"
import type { KanbanCommitMeta } from "@/components/reui/kanban"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/reui/badge"
import {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnContent,
  KanbanColumnHandle,
  KanbanItem,
  KanbanItemHandle,
  KanbanOverlay,
} from "@/components/reui/kanban"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import {
  EllipsisVertical,
  GripVerticalIcon,
  Pencil,
  Trash2
} from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import type { ReplyGet } from "@/api/api"

export interface Task {
  id: string
  title: string
  description?: string | null
  category: string
  category_id: number
  created_at: string
  deadline?: string | null
}

interface AppKanbanProps {
  data: Record<string, Task[]>
  onTaskAction: (action: 'edit' | 'delete', task: Task) => void
}

const COLUMN_TITLES: Record<string, string> = {
  "Запланировано": "Запланировано",
  "В работе": "В работе",
  "Выполнено": "Выполнено",
}

// --- Компонент Карточки Задачи ---


interface TaskCardProps extends Omit<ComponentProps<typeof KanbanItem>, "value" | "children"> {
  task: Task
  asHandle?: boolean
  isOverlay?: boolean
  onActionClick?: (action: 'edit' | 'delete', task: Task) => void
}

function TaskCard({
  task,
  asHandle,
  isOverlay,
  onActionClick,
  ...props
}: TaskCardProps) {
  const handleMenuAction = (action: 'edit' | 'delete', task: Task) => {
    onActionClick?.(action, task)
  }

  const cardPreview = (
    <Card className="w-full h-full flex flex-col shadow-sm hover:shadow-md transition-shadow duration-200">
      <CardContent className="flex flex-col gap-2.5 p-4 h-full">
        <div className="flex items-start justify-between gap-2">
          <span className="line-clamp-1 text-sm font-medium leading-tight">
            {task.title}
          </span>

          {!isOverlay && (

            <DropdownMenu>
              <DropdownMenuTrigger
                className={cn(
                  buttonVariants({ variant: "ghost", size: "icon" }),
                  "h-6 w-6 shrink-0 -mt-1 -mr-1 opacity-60 hover:opacity-100 transition-opacity"
                )}
              >
                <EllipsisVertical className="size-4" />
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem onClick={() => handleMenuAction('edit', task)}>
                  <Pencil className="mr-2 h-4 w-4" />
                  <span>Редактировать</span>
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => handleMenuAction('delete', task)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  <span>Удалить</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

          )}
        </div>

        {task.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        )}

        <div className="mt-auto pt-2 flex items-center justify-between border-t border-border/50">
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-5 font-normal">
            {task.category}
          </Badge>

          {task.deadline && (
            <time className="text-[10px] whitespace-nowrap tabular-nums text-muted-foreground">
              {task.deadline}
            </time>
          )}
        </div>
      </CardContent>
    </Card>
  )

  const hoverCardContent = (
    <div className="space-y-3">
      <div className="space-y-1 min-w-0 whitespace-normal [overflow-wrap:anywhere] font-medium">
        <h4 className="text-sm font-semibold leading-none">{task.title}</h4>
      </div>

      <div className="text-sm text-muted-foreground space-y-1">
        <p className="font-medium text-foreground mb-1">Описание:</p>
        {task.description ? (
          <p className="whitespace-pre-wrap break-words">{task.description}</p>
        ) : (
          <p className="italic opacity-50">Описание отсутствует</p>
        )}
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-2 pt-2 text-xs border-t border-border/50 mt-2">
        <div className="flex items-center gap-1.5">
          <span className="font-medium text-foreground">Категория:</span>
          <Badge variant="outline" className="text-[10px] h-5">
            {task.category}
          </Badge>
        </div>

        {task.deadline && (
          <div className="flex items-center gap-1.5">
            <span className="font-medium text-foreground">Дедлайн:</span>
            <span>{task.deadline}</span>
          </div>
        )}

        <div className="flex items-center gap-1.5">
          <span className="font-medium text-foreground">Создана:</span>
          <span>{task.created_at}</span>
        </div>
      </div>
    </div>
  )

  if (isOverlay) {
    return (
      <KanbanItem value={task.id} {...props}>
        {cardPreview}
      </KanbanItem>
    )
  }

  return (
    <KanbanItem value={task.id} {...props}>
      {asHandle ? (
        <KanbanItemHandle className="w-full cursor-grab active:cursor-grabbing">
          <HoverCard>
            <HoverCardTrigger>
              <div className="w-full h-full">{cardPreview}</div>
            </HoverCardTrigger>
            <HoverCardContent
              className="w-80 z-50"
              side="right"
              align="start"
              sideOffset={10}
            >
              {hoverCardContent}
            </HoverCardContent>
          </HoverCard>
        </KanbanItemHandle>
      ) : (
        <HoverCard>
          <HoverCardTrigger>
            <div className="w-full h-full">{cardPreview}</div>
          </HoverCardTrigger>
          <HoverCardContent
            className="w-80 z-50"
            side="right"
            align="start"
            sideOffset={10}
          >
            {hoverCardContent}
          </HoverCardContent>
        </HoverCard>
      )}
    </KanbanItem>
  )
}

// --- Компонент колонки ---

interface TaskColumnProps extends Omit<ComponentProps<typeof KanbanColumn>, "children"> {
  tasks: Task[]
  amount: number,
  isOverlay?: boolean
  onActionClick?: (action: 'edit' | 'delete', task: Task) => void
}

function TaskColumn({
  value,
  tasks,
  amount,
  isOverlay,
  onActionClick,
  ...props
}: TaskColumnProps) {
  return (
    <KanbanColumn value={value} {...props}>
      <Card className="mb-2.5 flex flex-col h-full bg-muted/30">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 pt-4 px-4">
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-semibold">
              {COLUMN_TITLES[value] || value}
            </span>
            <Badge variant="outline" className="font-normal bg-background">
              {amount}
            </Badge>
          </div>

          {!isOverlay && (
            <KanbanColumnHandle
              render={(handleProps) => (
                <Button
                  {...handleProps}
                  size="icon-xs"
                  variant="ghost"
                  className="cursor-grab active:cursor-grabbing"
                >
                  <GripVerticalIcon className="size-4" />
                </Button>
              )}
            />
          )}
        </CardHeader>

        <CardContent className="flex-1">
          <KanbanColumnContent
            value={value}
            className="flex flex-col gap-2.5 p-1 min-h-[150px]"
          >
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                asHandle={!isOverlay}
                onActionClick={onActionClick}
              />
            ))}
          </KanbanColumnContent>
        </CardContent>
      </Card>
    </KanbanColumn>
  )
}

// --- Основной компонент доски ---

interface AppKanbanProps {
  data: Record<string, Task[]>
  report: ReplyGet[],
  onTaskAction: (action: 'edit' | 'delete', task: Task) => void
  onTaskMove: (task: Task, newStatus: string) => void
}

export function AppKanban({
  data,
  report,
  onTaskAction,
  onTaskMove,
}: AppKanbanProps) {
  const [columns, setColumns] = useState<Record<string, Task[]>>(data)

  useEffect(() => {
    setColumns(data)
  }, [data])

  const handleTaskAction = (
    action: 'edit' | 'delete',
    task: Task
  ) => {
    onTaskAction(action, task)
  }

  const handleValueChange = (newColumns: Record<string, Task[]>) => {
    setColumns(newColumns)
  }

  const handleValueCommit = (
    newColumns: Record<string, Task[]>,
    meta: KanbanCommitMeta<Task>
  ) => {
    if (meta.kind !== "item") return

    if (meta.activeContainer === meta.overContainer) return

    const task = newColumns[meta.overContainer].find(
      (item) => item.id === String(meta.event.active.id)
    )

    if (task) {
      onTaskMove(task, meta.overContainer)
    }
  }

  return (
    <Kanban
      value={columns}
      onValueChange={handleValueChange}
      onValueCommit={handleValueCommit}
      restoreOnCancel
      getItemValue={(item) => item.id}
    >
      <KanbanBoard className="grid auto-rows-fr grid-cols-1 md:grid-cols-3 gap-4">
        {Object.entries(columns).map(([columnValue, tasks]) => (
          <TaskColumn
            key={columnValue}
            value={columnValue}
            tasks={tasks}
            amount={report.find((item) => item.status_name === columnValue)?.amount ?? 0}
            onActionClick={handleTaskAction}
          />
        ))}
      </KanbanBoard>

      <KanbanOverlay>
        {({ value, variant }) => {
          if (variant === "column") {
            const tasks = columns[value] ?? []
            return (
              <TaskColumn
                value={String(value)}
                tasks={tasks}
                amount={report.find((item) => item.status_name === value)?.amount ?? 0}
                isOverlay
              />
            )
          }

          const task = Object.values(columns)
            .flat()
            .find((item) => item.id === value)

          if (!task) return null

          return <TaskCard task={task} isOverlay />
        }}
      </KanbanOverlay>
    </Kanban>
  )
}
