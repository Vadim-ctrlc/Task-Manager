
import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { AlertTriangleIcon } from "lucide-react"

interface DeleteDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  targetItemName: string
  onConfirm: () => Promise<void>
  description?: string
}

export function DeleteTaskDialog({
  isOpen,
  onOpenChange,
  targetItemName,
  onConfirm,
  description,
}: DeleteDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleConfirm() {
    setIsDeleting(true)
    setError(null)

    try {
      await onConfirm()
      onOpenChange(false)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось удалить объект"
      )
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!isDeleting) {
          onOpenChange(open)
          if (!open) setError(null)
        }
      }}
    >
      <DialogContent className="w-[calc(100vw-2rem)] max-w-lg">
        <DialogHeader>
          <div className="flex items-start gap-3">
            <div className="bg-destructive/10 text-destructive rounded-full flex size-10 shrink-0 items-center justify-center">
              <AlertTriangleIcon className="size-5" />
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <DialogTitle>Вы уверены?</DialogTitle>
              <DialogDescription className="whitespace-normal [overflow-wrap:anywhere]">
                {description ??
                  `Это действие приведёт к необратимому удалению ${targetItemName}.`}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {error && (
          <p className="text-sm text-destructive">{error}</p>
        )}

        <DialogFooter>
          <DialogClose
            render={<Button variant="outline" disabled={isDeleting} />}
          >
            Отмена
          </DialogClose>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? "Удаление..." : "Удалить"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
