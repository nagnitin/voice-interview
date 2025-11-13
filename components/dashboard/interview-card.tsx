'use client'

import { Interview } from '@/lib/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatDate, getTechIcon, getDifficultyColor } from '@/lib/utils'
import Link from 'next/link'
import { Clock, User, BarChart3 } from 'lucide-react'

interface InterviewCardProps {
  interview: Interview
}

export default function InterviewCard({ interview }: InterviewCardProps) {
  const hasFeedback = false // This would be determined by checking if feedback exists

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{interview.title}</CardTitle>
            <p className="text-sm text-gray-600 mt-1">{interview.role}</p>
          </div>
          <Badge variant="outline" className={getDifficultyColor(interview.level)}>
            {interview.level}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Interview Type */}
          <div className="flex items-center space-x-2">
            <Badge variant="secondary">{interview.type}</Badge>
          </div>

          {/* Tech Stack */}
          {interview.techStack.length > 0 && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Tech Stack</p>
              <div className="flex flex-wrap gap-1">
                {interview.techStack.slice(0, 3).map((tech) => (
                  <Badge key={tech} variant="outline" className="text-xs">
                    {tech}
                  </Badge>
                ))}
                {interview.techStack.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{interview.techStack.length - 3} more
                  </Badge>
                )}
              </div>
            </div>
          )}

          {/* Questions Count */}
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <BarChart3 className="w-4 h-4" />
            <span>{interview.questions.length} questions</span>
          </div>

          {/* Created Date */}
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Clock className="w-4 h-4" />
            <span>Created {formatDate(interview.createdAt)}</span>
          </div>

          {/* Action Button */}
          <div className="pt-2">
            {hasFeedback ? (
              <Link href={`/interview/${interview.id}/feedback`}>
                <Button variant="outline" className="w-full">
                  Check Feedback
                </Button>
              </Link>
            ) : (
              <Link href={`/interview/${interview.id}/session`}>
                <Button className="w-full">
                  Start Interview
                </Button>
              </Link>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
