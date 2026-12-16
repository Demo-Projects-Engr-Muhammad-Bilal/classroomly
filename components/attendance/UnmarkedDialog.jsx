import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function UnmarkedDialog({ open, onOpenChange, students, onSaveAsIs, onMarkPresentAndSave }) {
  const count = students.length;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {count} {count === 1 ? 'student is' : 'students are'} not marked
          </DialogTitle>
          <DialogDescription>
            Unmarked students are not counted for this date. You can mark them present now, or save and finish the
            register later.
          </DialogDescription>
        </DialogHeader>
        <ul className="max-h-40 overflow-y-auto rounded-md border text-sm">
          {students.map((student) => (
            <li key={student.studentId} className="flex justify-between border-b px-3 py-2 last:border-0">
              <span>{student.name}</span>
              <span className="tabular-nums text-muted-foreground">{student.studentId}</span>
            </li>
          ))}
        </ul>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Go back
          </Button>
          <Button variant="outline" onClick={onSaveAsIs}>
            Save as is
          </Button>
          <Button onClick={onMarkPresentAndSave}>Mark present and save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
