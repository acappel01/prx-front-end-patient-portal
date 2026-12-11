import { NextResponse } from 'next/server';

import { adminFetch } from '@/lib/adminApi';
import { isUuid } from '@/lib/ids';
import { sessionToken } from '@/lib/session';

/**
 * Opens one of the patient's documents (PRX-6d).
 *
 * The admin asks the provider for a signed link that lasts five minutes, for
 * the session's own chart only (another patient's id is a 404 there). The
 * link is fetched at the moment of the tap and the browser is sent to it, so a
 * link is never written into a page where it could be copied or cached.
 */
export const dynamic = 'force-dynamic';

export async function GET(request, context) {
  const { id } = await context.params;

  if (!isUuid(id)) return NextResponse.json({ message: 'Not found.' }, { status: 404 });
  if (!(await sessionToken())) return NextResponse.redirect(new URL('/login', request.url));

  const result = await adminFetch(`/patient/documents/${id}/download`).catch(() => null);
  const url = result?.ok ? result.data?.download_url : null;

  if (typeof url !== 'string' || !/^https:\/\//.test(url)) {
    return NextResponse.json({ message: 'That document is not available right now.' }, { status: result?.status === 404 ? 404 : 502 });
  }

  const response = NextResponse.redirect(url, 303);
  response.headers.set('Cache-Control', 'no-store, private');
  response.headers.set('Referrer-Policy', 'no-referrer');

  return response;
}
