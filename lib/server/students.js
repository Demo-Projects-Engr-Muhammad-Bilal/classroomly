import { databaseErrorMessage } from '@/lib/server/http';

export const STUDENT_FIELDS = ['studentId', 'name', 'email', 'className', 'status'];

export function studentErrorMessage(error) {
  return databaseErrorMessage(error, {
    duplicate: 'That student ID or email is already in use.',
    missingUri: 'Add MONGODB_URI to .env.local to connect the student database.',
    fallback: 'Could not reach the database. Check MONGODB_URI and your Atlas network access.',
  });
}
