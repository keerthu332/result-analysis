import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import type { Analytics, LearningDomain, SubjectAnalysis, LearningRecommendation } from '@/lib/types';
import { 
  TrendingUp, 
  TrendingDown, 
  BookOpen, 
  Target, 
  Award,
  ExternalLink,
  Code,
  Database,
  Terminal,
  Network,
  Calculator,
  MessageSquare,
  Briefcase,
  Brain
} from 'lucide-react';

interface AnalyticsDashboardProps {
  analytics: Analytics;
}

const domainIcons: Record<LearningDomain, React.ReactNode> = {
  'programming': <Code className="h-4 w-4" />,
  'data-structures': <Brain className="h-4 w-4" />,
  'algorithms': <Target className="h-4 w-4" />,
  'linux-os': <Terminal className="h-4 w-4" />,
  'database': <Database className="h-4 w-4" />,
  'networking': <Network className="h-4 w-4" />,
  'mathematics': <Calculator className="h-4 w-4" />,
  'accounting': <Briefcase className="h-4 w-4" />,
  'communication': <MessageSquare className="h-4 w-4" />,
  'general': <BookOpen className="h-4 w-4" />,
};

const domainLabels: Record<LearningDomain, string> = {
  'programming': 'Programming',
  'data-structures': 'Data Structures',
  'algorithms': 'Algorithms',
  'linux-os': 'Linux/OS',
  'database': 'Database',
  'networking': 'Networking',
  'mathematics': 'Mathematics',
  'accounting': 'Accounting',
  'communication': 'Communication',
  'general': 'General',
};

function GPACard({ gpa }: { gpa: number }) {
  const getGpaColor = () => {
    if (gpa >= 8) return 'text-green-600';
    if (gpa >= 6) return 'text-blue-600';
    if (gpa >= 5) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Award className="h-4 w-4" />
          GPA (10-Point Scale)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className={`text-4xl font-bold ${getGpaColor()}`}>
          {gpa.toFixed(2)}
        </div>
        <Progress value={gpa * 10} className="mt-2" />
        <p className="text-xs text-muted-foreground mt-2">
          Based on grade points
        </p>
      </CardContent>
    </Card>
  );
}

function CreditsCard({ earned, total }: { earned: number; total: number }) {
  const percentage = total > 0 ? (earned / total) * 100 : 0;
  
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Target className="h-4 w-4" />
          Credits Earned
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-4xl font-bold">
          {earned}<span className="text-lg text-muted-foreground">/{total}</span>
        </div>
        <Progress value={percentage} className="mt-2" />
        <p className="text-xs text-muted-foreground mt-2">
          {percentage.toFixed(0)}% completion
        </p>
      </CardContent>
    </Card>
  );
}

function StrengthsCard({ strengths }: { strengths: SubjectAnalysis[] }) {
  if (strengths.length === 0) return null;
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium flex items-center gap-2 text-green-600">
          <TrendingUp className="h-4 w-4" />
          Your Strengths
        </CardTitle>
        <CardDescription>Subjects where you excelled</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {strengths.map((s, i) => (
          <div key={i} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {domainIcons[s.domain]}
              <span className="text-sm font-medium truncate max-w-[150px]" title={s.subjectName}>
                {s.subjectCode}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-green-600">
                {s.percentile.toFixed(0)}%
              </Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function WeaknessesCard({ weaknesses }: { weaknesses: SubjectAnalysis[] }) {
  if (weaknesses.length === 0) return null;
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium flex items-center gap-2 text-orange-600">
          <TrendingDown className="h-4 w-4" />
          Areas for Improvement
        </CardTitle>
        <CardDescription>Focus on these subjects</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {weaknesses.map((s, i) => (
          <div key={i} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {domainIcons[s.domain]}
              <span className="text-sm font-medium truncate max-w-[150px]" title={s.subjectName}>
                {s.subjectCode}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-orange-600">
                {s.percentile.toFixed(0)}%
              </Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function RecommendationCard({ recommendation }: { recommendation: LearningRecommendation }) {
  const priorityColors = {
    high: 'border-red-200 bg-red-50',
    medium: 'border-yellow-200 bg-yellow-50',
    low: 'border-green-200 bg-green-50',
  };
  
  return (
    <Card className={`${priorityColors[recommendation.priority]} border-2`}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            {domainIcons[recommendation.domain]}
            <CardTitle className="text-base">{recommendation.title}</CardTitle>
          </div>
          <Badge variant={recommendation.priority === 'high' ? 'destructive' : 'secondary'}>
            {recommendation.priority}
          </Badge>
        </div>
        <CardDescription>{recommendation.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-xs font-medium text-muted-foreground mb-2">Recommended Resources:</p>
        <div className="space-y-2">
          {recommendation.resources.map((resource, i) => (
            <div key={i} className="flex items-center justify-between p-2 bg-background rounded-md">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs capitalize">
                  {resource.type}
                </Badge>
                <span className="text-sm">{resource.title}</span>
              </div>
              {resource.url && (
                <a 
                  href={resource.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function AnalyticsDashboard({ analytics }: AnalyticsDashboardProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-1">Performance Analytics</h2>
        <p className="text-muted-foreground">
          Insights and recommendations based on your results
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <GPACard gpa={analytics.gpa} />
        <CreditsCard earned={analytics.earnedCredits} total={analytics.totalCredits} />
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <StrengthsCard strengths={analytics.strengths} />
        <WeaknessesCard weaknesses={analytics.weaknesses} />
      </div>

      {/* Learning Recommendations */}
      {analytics.recommendations.length > 0 && (
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Learning Recommendations
            </h3>
            <p className="text-sm text-muted-foreground">
              Personalized paths to improve your skills
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {analytics.recommendations.map((rec, i) => (
              <RecommendationCard key={i} recommendation={rec} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
