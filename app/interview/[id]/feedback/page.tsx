'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/components/providers/auth-provider'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, TrendingUp, TrendingDown, CheckCircle, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { useToast } from '@/hooks/use-toast'
import { Feedback, CategoryScore } from '@/lib/types'
import { getScoreColor, formatDate } from '@/lib/utils'

export default function FeedbackPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const { toast } = useToast()
  
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const response = await fetch(`/api/feedback/${params.id}`)
        if (response.ok) {
          const data = await response.json()
          setFeedback(data)
        } else {
          throw new Error('Failed to fetch feedback')
        }
      } catch (error) {
        console.error('Error fetching feedback:', error)
        toast({
          title: "Error",
          description: "Failed to load feedback",
          variant: "destructive",
        })
        router.push('/')
      } finally {
        setLoading(false)
      }
    }

    if (params.id) {
      fetchFeedback()
    }
  }, [params.id, router, toast])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    )
  }

  if (!feedback) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Feedback Not Found</CardTitle>
            <CardDescription>
              The feedback you're looking for doesn't exist or you don't have access to it.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/">
              <Button className="w-full">Back to Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  const getScoreEmoji = (score: number) => {
    if (score >= 80) return '🎉'
    if (score >= 60) return '👍'
    if (score >= 40) return '📈'
    return '💪'
  }

  const getOverallGrade = (score: number) => {
    if (score >= 90) return 'Excellent'
    if (score >= 80) return 'Very Good'
    if (score >= 70) return 'Good'
    if (score >= 60) return 'Satisfactory'
    if (score >= 50) return 'Needs Improvement'
    return 'Requires Attention'
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <h1 className="text-2xl font-bold text-gray-900 ml-4">Interview Feedback</h1>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Overall Score */}
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="text-3xl font-bold">
                {getScoreEmoji(feedback.totalScore)} {feedback.totalScore}/100
              </CardTitle>
              <CardDescription className="text-lg">
                Overall Score: {getOverallGrade(feedback.totalScore)}
              </CardDescription>
              <div className="mt-4">
                <Badge className={getScoreColor(feedback.totalScore)}>
                  {getOverallGrade(feedback.totalScore)}
                </Badge>
              </div>
            </CardHeader>
          </Card>

          {/* Category Scores */}
          <Card>
            <CardHeader>
              <CardTitle>Category Breakdown</CardTitle>
              <CardDescription>
                Detailed scores for different interview aspects
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {feedback.categoryScores.map((category: CategoryScore, index: number) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium">{category.category}</h3>
                      <Badge className={getScoreColor(category.score)}>
                        {category.score}/100
                      </Badge>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                      <div
                        className={`h-2 rounded-full ${
                          category.score >= 80 ? 'bg-green-500' :
                          category.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${category.score}%` }}
                      />
                    </div>
                    <p className="text-sm text-gray-600">{category.feedback}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Strengths */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <CheckCircle className="w-5 h-5 mr-2 text-green-600" />
                Strengths
              </CardTitle>
              <CardDescription>
                Areas where you performed well
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {feedback.strengths.map((strength, index) => (
                  <div key={index} className="flex items-start space-x-2">
                    <TrendingUp className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">{strength}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Areas for Improvement */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <AlertCircle className="w-5 h-5 mr-2 text-yellow-600" />
                Areas for Improvement
              </CardTitle>
              <CardDescription>
                Opportunities to enhance your interview performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {feedback.areasForImprovement.map((area, index) => (
                  <div key={index} className="flex items-start space-x-2">
                    <TrendingDown className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">{area}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Final Assessment */}
          <Card>
            <CardHeader>
              <CardTitle>Final Assessment</CardTitle>
              <CardDescription>
                Overall evaluation and recommendations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 leading-relaxed">
                {feedback.finalAssessment}
              </p>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-center space-x-4">
            <Link href="/interview">
              <Button>
                Create Another Interview
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline">
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
