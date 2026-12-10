import { NextResponse, type NextRequest } from 'next/server'
import type { EmailOtpType } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'

/** Only allow redirects back into this site (e.g. "/admin"), never to another domain. */
function safeNext(value: string | null) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return '/admin'
  return value
}

/**
 * The sign-in email link lands here. We finish the login on the server
 * (which saves the session cookie) and then send you on to the admin page.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const next = safeNext(searchParams.get('next'))
  const code = searchParams.get('code')
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null

  const supabase = await createClient()
  let ok = false

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    ok = !error
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
    ok = !error
  }

  if (ok) return NextResponse.redirect(new URL(next, origin))

  const failed = new URL('/admin/login', origin)
  failed.searchParams.set('error', 'link')
  failed.searchParams.set('next', next)
  return NextResponse.redirect(failed)
}
