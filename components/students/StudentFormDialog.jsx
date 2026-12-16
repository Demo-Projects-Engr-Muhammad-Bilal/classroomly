import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export const EMPTY_STUDENT_FORM = { studentId: '', name: '', email: '', className: '', status: 'Active', password: '' };

function Field({ id, label, hint, children }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export default function StudentFormDialog({ open, isNew, form, onChange, error, saving, onSubmit, onClose }) {
  const update = (field) => (event) => onChange({ ...form, [field]: event.target.value });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isNew ? 'Add student' : 'Edit student'}</DialogTitle>
          <DialogDescription>
            {isNew ? 'Class details and the password they will sign in with.' : 'Update this student’s class details.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="studentId" label="Student ID">
              <Input
                id="studentId"
                required
                maxLength={32}
                value={form.studentId}
                onChange={update('studentId')}
                placeholder="STU-001"
              />
            </Field>
            <Field id="name" label="Full name">
              <Input id="name" required maxLength={100} value={form.name} onChange={update('name')} />
            </Field>
          </div>
          <Field id="email" label="Email">
            <Input
              id="email"
              type="email"
              required
              maxLength={254}
              value={form.email}
              onChange={update('email')}
              placeholder="student@school.edu"
            />
          </Field>
          {isNew && (
            <Field
              id="password"
              label="Initial password"
              hint="At least 10 characters. Share it with the student so they can sign in."
            >
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={10}
                maxLength={72}
                value={form.password}
                onChange={update('password')}
              />
            </Field>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="className" label="Class">
              <Input
                id="className"
                required
                maxLength={80}
                value={form.className}
                onChange={update('className')}
                placeholder="Year 10A"
              />
            </Field>
            <Field id="status" label="Status">
              <select
                id="status"
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={form.status}
                onChange={update('status')}
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </Field>
          </div>
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <DialogFooter className="mt-2 gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button disabled={saving}>{saving ? 'Saving…' : isNew ? 'Add student' : 'Save changes'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
