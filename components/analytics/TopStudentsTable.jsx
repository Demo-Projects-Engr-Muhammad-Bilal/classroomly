import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { LOW_ATTENDANCE_PERCENT } from '@/lib/attendance';
import { cn } from '@/lib/utils';

const TOP_COUNT = 10;

export default function TopStudentsTable({ ranking }) {
  return (
    <section aria-labelledby="ranking-title">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 id="ranking-title" className="text-base font-semibold">
          Top students
        </h2>
        <p className="text-xs text-muted-foreground">
          Top {TOP_COUNT} of {ranking.length}. Ties ordered by student ID. Export CSV for everyone.
        </p>
      </div>
      <div className="overflow-hidden rounded-lg border bg-card">
        <Table className="whitespace-nowrap">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-14">Rank</TableHead>
              <TableHead>Student</TableHead>
              <TableHead className="hidden sm:table-cell">Class</TableHead>
              <TableHead className="text-right">Present</TableHead>
              <TableHead className="text-right">Absent</TableHead>
              <TableHead className="text-right">Rate</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ranking.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                  No active students to rank.
                </TableCell>
              </TableRow>
            )}
            {ranking.slice(0, TOP_COUNT).map((student) => (
              <TableRow key={student.studentId}>
                <TableCell className="tabular-nums text-muted-foreground">{student.rank}</TableCell>
                <TableCell>
                  <p className="font-medium">{student.name}</p>
                  <p className="text-xs tabular-nums text-muted-foreground">{student.studentId}</p>
                </TableCell>
                <TableCell className="hidden sm:table-cell">{student.className}</TableCell>
                <TableCell className="text-right tabular-nums">{student.present}</TableCell>
                <TableCell className="text-right tabular-nums">{student.absent}</TableCell>
                <TableCell
                  className={cn(
                    'text-right font-medium tabular-nums',
                    student.attendancePercent < LOW_ATTENDANCE_PERCENT && 'text-destructive',
                  )}
                >
                  {student.attendancePercent}%
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
