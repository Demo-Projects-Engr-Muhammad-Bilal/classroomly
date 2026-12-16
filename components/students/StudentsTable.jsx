import { Pencil, Trash2 } from 'lucide-react';
import EmptyState from '@/components/common/EmptyState';
import StatusDot from '@/components/common/StatusDot';
import StudentAvatar from '@/components/common/StudentAvatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

function LoadingRows() {
  return Array.from({ length: 5 }, (_, index) => (
    <TableRow key={index}>
      <TableCell>
        <div className="flex items-center gap-3">
          <Skeleton className="size-8 rounded-full" />
          <Skeleton className="h-3.5 w-32" />
        </div>
      </TableCell>
      <TableCell>
        <Skeleton className="h-3.5 w-16" />
      </TableCell>
      <TableCell className="hidden md:table-cell">
        <Skeleton className="h-3.5 w-40" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-3.5 w-16" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-3.5 w-14" />
      </TableCell>
      <TableCell />
    </TableRow>
  ));
}

export default function StudentsTable({ students, loading, emptyMessage, onEdit, onDelete }) {
  return (
    <div className="overflow-hidden rounded-lg border bg-card">
      <Table className="whitespace-nowrap">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Name</TableHead>
            <TableHead>Student ID</TableHead>
            <TableHead className="hidden md:table-cell">Email</TableHead>
            <TableHead>Class</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-24">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading && <LoadingRows />}
          {!loading && students.length === 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={6}>
                <EmptyState>{emptyMessage}</EmptyState>
              </TableCell>
            </TableRow>
          )}
          {!loading &&
            students.map((student) => (
              <TableRow key={student._id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <StudentAvatar name={student.name} />
                    <span className="font-medium">{student.name}</span>
                  </div>
                </TableCell>
                <TableCell className="tabular-nums text-muted-foreground">{student.studentId}</TableCell>
                <TableCell className="hidden text-muted-foreground md:table-cell">{student.email}</TableCell>
                <TableCell>{student.className}</TableCell>
                <TableCell>
                  <StatusDot tone={student.status === 'Active' ? 'neutral' : 'muted'}>{student.status}</StatusDot>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 text-muted-foreground"
                      aria-label={`Edit ${student.name}`}
                      title="Edit"
                      onClick={() => onEdit(student)}
                    >
                      <Pencil />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 text-muted-foreground hover:text-destructive"
                      aria-label={`Delete ${student.name}`}
                      title="Delete"
                      onClick={() => onDelete(student)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>
    </div>
  );
}
