import StatusDot from '@/components/common/StatusDot';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

function formatClassDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function RecentClassesTable({ records }) {
  return (
    <section aria-labelledby="history-heading">
      <h2 id="history-heading" className="mb-3 text-base font-semibold">
        Recent classes
      </h2>
      <div className="overflow-hidden rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={2} className="h-28 text-center text-muted-foreground">
                  No attendance recorded yet.
                </TableCell>
              </TableRow>
            )}
            {records.map((record) => (
              <TableRow key={record.date}>
                <TableCell>{formatClassDate(record.date)}</TableCell>
                <TableCell className="text-right">
                  <StatusDot tone={record.status === 'Present' ? 'success' : 'destructive'} className="font-medium">
                    {record.status}
                  </StatusDot>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
