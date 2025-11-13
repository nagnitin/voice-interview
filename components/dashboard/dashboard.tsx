import { getInterviews } from '@/lib/actions/interview-actions'
import { getServerSession } from '@/lib/auth'
import InterviewCard from '@/components/dashboard/interview-card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Plus } from 'lucide-react'

export default async function Dashboard() {
  const session = await getServerSession()
  
  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Please sign in to continue</h1>
          <a href="/auth/signin" className="text-blue-600 hover:underline">
            Go to Sign In
          </a>
        </div>
      </div>
    )
  }

  const [userInterviews, publicInterviews] = await Promise.all([
    getInterviews(session?.id, true),
    getInterviews(undefined, false, 10)
  ])

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">PrepWise</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/interview">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  New Interview
                </Button>
              </Link>
              <Link href="/auth/signout">
                <Button variant="outline">Sign Out</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* My Interviews Section */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">My Interviews</h2>
              <Link href="/interview">
                <Button variant="outline" size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  Create New
                </Button>
              </Link>
            </div>
            {userInterviews.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {userInterviews.map((interview) => (
                  <InterviewCard key={interview.id} interview={interview} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500 mb-4">No interviews yet. Create your first one!</p>
                <Link href="/interview">
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Interview
                  </Button>
                </Link>
              </div>
            )}
          </section>

          {/* Public Interviews Section */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Latest Public Interviews</h2>
            {publicInterviews.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {publicInterviews.map((interview) => (
                  <InterviewCard key={interview.id} interview={interview} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500">No public interviews available.</p>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
