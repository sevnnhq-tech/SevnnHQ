import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/sign-in')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role, created_at')
    .eq('id', user.id)
    .single()

  return (
    <main className="flex min-h-screen flex-col bg-zinc-950 px-6 py-12">
      <div className="mx-auto w-full max-w-3xl space-y-10">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-zinc-500">SevnnHQ</p>
            <h1 className="mt-1 text-2xl font-semibold text-white">
              {profile?.full_name ? `Hey, ${profile.full_name.split(' ')[0]}` : 'Dashboard'}
            </h1>
          </div>
          <SignOutButton />
        </div>

        {/* Account card */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 space-y-4">
          <h2 className="text-xs uppercase tracking-widest text-zinc-500">Account</h2>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <InfoItem label="Email" value={user.email ?? '—'} />
            <InfoItem label="Role" value={profile?.role ?? 'member'} />
            <InfoItem
              label="Member since"
              value={
                profile?.created_at
                  ? new Date(profile.created_at).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })
                  : '—'
              }
            />
          </dl>
        </div>

        {/* Placeholder workspace */}
        <div className="rounded-xl border border-dashed border-zinc-800 p-10 text-center">
          <p className="text-sm text-zinc-600">Your workspace is ready. More features coming soon.</p>
        </div>
      </div>
    </main>
  )
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <dt className="text-xs text-zinc-500">{label}</dt>
      <dd className="text-sm font-medium text-white truncate">{value}</dd>
    </div>
  )
}

function SignOutButton() {
  return (
    <form action="/auth/sign-out" method="POST">
      <button
        type="submit"
        className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-400 transition hover:border-zinc-700 hover:text-white"
      >
        Sign out
      </button>
    </form>
  )
}
