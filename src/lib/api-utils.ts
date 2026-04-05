import { NextResponse } from 'next/server';
import type { ApiError } from '@/types/api';

/**
 * Return a standardised JSON error response.
 */
export function errorResponse(
  errorCode: string,
  message: string,
  status: number,
  details?: unknown,
): NextResponse<ApiError> {
  const body: ApiError = { error: errorCode, message };
  if (process.env.NODE_ENV === 'development' && details) {
    body.details = details;
  }
  return NextResponse.json(body, { status });
}

/**
 * Return a standardised JSON success response.
 */
export function successResponse<T>(data: T, status = 200): NextResponse<T> {
  return NextResponse.json(data, { status });
}
