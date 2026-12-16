import mongoose from 'mongoose';
import { NextResponse } from 'next/server';

const MONGODB_URI_PATTERN = /mongodb(?:\+srv)?:\/\/[^\s"']+/gi;

export function jsonError(message, status) {
  return NextResponse.json({ error: message }, { status });
}

export function isMissingDatabaseUri(error) {
  return Boolean(error?.message?.startsWith('Missing MONGODB_URI'));
}

export function readErrorStatus(error) {
  return isMissingDatabaseUri(error) ? 503 : 500;
}

export function writeErrorStatus(error) {
  if (error?.status) return error.status;
  if (error instanceof mongoose.Error || error?.code === 11000) return 400;
  return readErrorStatus(error);
}

export function databaseErrorMessage(error, { duplicate, missingUri, fallback }) {
  if (error?.code === 11000) return duplicate;
  if (error?.name === 'ValidationError')
    return Object.values(error.errors)
      .map((item) => item.message)
      .join(' ');
  if (isMissingDatabaseUri(error)) return missingUri;
  return fallback;
}

export function logDatabaseError(scope, error) {
  console.error(`[${scope}]`, {
    name: error?.name,
    code: error?.code,
    codeName: error?.codeName,
    message: String(error?.message || 'Unknown database error').replace(MONGODB_URI_PATTERN, '[MongoDB URI redacted]'),
  });
}

export function withStringId(document) {
  return { ...document, _id: document._id.toString() };
}
