import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DSATopicCard, DSATopicData } from './DSATopicCard';
import { DSAChallengeModal } from './DSAChallengeModal';
import { 
  Gamepad2, 
  Trophy, 
  Flame,
  Star,
  Layers,
  Type,
  Link2,
  Layers3,
  ListOrdered,
  GitBranch,
  Network,
  ArrowUpDown,
  Search,
  Repeat,
  Hash,
  Sparkles
} from 'lucide-react';
import type { Analytics } from '@/lib/types';

interface DSADashboardProps {
  analytics: Analytics;
  weakDomains: string[];
}

const topicIcons: Record<string, React.ReactNode> = {
  'arrays': <Layers className="h-5 w-5 text-primary" />,
  'strings': <Type className="h-5 w-5 text-primary" />,
  'linked-lists': <Link2 className="h-5 w-5 text-primary" />,
  'stacks': <Layers3 className="h-5 w-5 text-primary" />,
  'queues': <ListOrdered className="h-5 w-5 text-primary" />,
  'trees': <GitBranch className="h-5 w-5 text-primary" />,
  'graphs': <Network className="h-5 w-5 text-primary" />,
  'sorting': <ArrowUpDown className="h-5 w-5 text-primary" />,
  'searching': <Search className="h-5 w-5 text-primary" />,
  'dynamic-programming': <Sparkles className="h-5 w-5 text-primary" />,
  'recursion': <Repeat className="h-5 w-5 text-primary" />,
  'hashing': <Hash className="h-5 w-5 text-primary" />,
};

const topicDescriptions: Record<string, string> = {
  'arrays': 'Master array manipulation, traversal, and common patterns like sliding window and two pointers.',
  'strings': 'Learn string algorithms including pattern matching, palindromes, and character manipulation.',
  'linked-lists': 'Understand single, double, and circular linked lists with insertion, deletion, and reversal.',
  'stacks': 'Explore stack operations, balanced parentheses, and expression evaluation.',
  'queues': 'Learn queue implementations, BFS traversal, and priority queue applications.',
  'trees': 'Master binary trees, BST operations, tree traversals, and balanced trees.',
  'graphs': 'Understand graph representations, DFS, BFS, shortest paths, and cycle detection.',
  'sorting': 'Compare sorting algorithms: bubble, merge, quick, heap sort and their complexities.',
  'searching': 'Learn binary search, interpolation search, and search in rotated arrays.',
  'dynamic-programming': 'Master memoization, tabulation, and classic DP problems.',
  'recursion': 'Understand recursive thinking, base cases, and converting to iterative solutions.',
  'hashing': 'Learn hash functions, collision handling, and hash map applications.',
};

// Generate initial topics based on weak areas
function generateTopics(weakDomains: string[]): DSATopicData[] {
  const allTopics = [
    'arrays', 'strings', 'linked-lists', 'stacks', 'queues', 
    'trees', 'graphs', 'sorting', 'searching', 'dynamic-programming',
    'recursion', 'hashing'
  ];

  // Map weak domains to relevant DSA topics
  const domainToTopics: Record<string, string[]> = {
    'programming': ['arrays', 'strings', 'recursion'],
    'data-structures': ['linked-lists', 'stacks', 'queues', 'trees', 'graphs', 'hashing'],
    'algorithms': ['sorting', 'searching', 'dynamic-programming'],
  };

  const recommendedTopics = new Set<string>();
  weakDomains.forEach(domain => {
    domainToTopics[domain]?.forEach(topic => recommendedTopics.add(topic));
  });

  return allTopics.map((topic, index) => ({
    id: topic,
    topic: topic,
    displayName: topic.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
    description: topicDescriptions[topic],
    icon: topicIcons[topic],
    level: index < 4 ? 'beginner' : index < 8 ? 'intermediate' : 'advanced',
    xpEarned: 0,
    xpRequired: 100 + (index * 50),
    challengesCompleted: 0,
    totalChallenges: 5 + Math.floor(index / 2),
    unlocked: index < 3, // First 3 topics unlocked by default
    completed: false,
    recommended: recommendedTopics.has(topic),
  }));
}

export function DSADashboard({ analytics, weakDomains }: DSADashboardProps) {
  const [topics] = useState<DSATopicData[]>(() => generateTopics(weakDomains));
  const [selectedTopic, setSelectedTopic] = useState<DSATopicData | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const totalXP = topics.reduce((sum, t) => sum + t.xpEarned, 0);
  const completedTopics = topics.filter(t => t.completed).length;
  const recommendedTopics = topics.filter(t => t.recommended);

  const handleStartTopic = (topicId: string) => {
    const topic = topics.find(t => t.id === topicId);
    if (topic) {
      setSelectedTopic(topic);
      setModalOpen(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Gamepad2 className="h-6 w-6 text-primary" />
            DSA Learning Path
          </h2>
          <p className="text-muted-foreground">
            Master data structures and algorithms through interactive challenges
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500" />
              <div>
                <p className="text-2xl font-bold">{totalXP}</p>
                <p className="text-xs text-muted-foreground">Total XP</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-500" />
              <div>
                <p className="text-2xl font-bold">{completedTopics}/{topics.length}</p>
                <p className="text-xs text-muted-foreground">Topics Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-orange-500" />
              <div>
                <p className="text-2xl font-bold">0</p>
                <p className="text-xs text-muted-foreground">Day Streak</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-2xl font-bold">{recommendedTopics.length}</p>
                <p className="text-xs text-muted-foreground">Recommended</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Overall Progress */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Overall Progress</CardTitle>
          <CardDescription>
            Complete topics to unlock more advanced challenges
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Progress 
            value={(completedTopics / topics.length) * 100} 
            className="h-3"
          />
          <p className="text-sm text-muted-foreground mt-2">
            {Math.round((completedTopics / topics.length) * 100)}% complete
          </p>
        </CardContent>
      </Card>

      {/* Topics Grid */}
      <Tabs defaultValue="recommended" className="space-y-4">
        <TabsList>
          <TabsTrigger value="recommended">
            Recommended
            {recommendedTopics.length > 0 && (
              <Badge variant="secondary" className="ml-2">{recommendedTopics.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="all">All Topics</TabsTrigger>
          <TabsTrigger value="beginner">Beginner</TabsTrigger>
          <TabsTrigger value="intermediate">Intermediate</TabsTrigger>
          <TabsTrigger value="advanced">Advanced</TabsTrigger>
        </TabsList>

        <TabsContent value="recommended" className="space-y-4">
          {recommendedTopics.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recommendedTopics.map(topic => (
                <DSATopicCard key={topic.id} topic={topic} onStart={handleStartTopic} />
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">
                No specific recommendations yet. Start with the beginner topics!
              </p>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="all" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {topics.map(topic => (
              <DSATopicCard key={topic.id} topic={topic} onStart={handleStartTopic} />
            ))}
          </div>
        </TabsContent>

        {['beginner', 'intermediate', 'advanced'].map(level => (
          <TabsContent key={level} value={level} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {topics.filter(t => t.level === level).map(topic => (
                <DSATopicCard key={topic.id} topic={topic} onStart={handleStartTopic} />
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {/* Challenge Modal */}
      <DSAChallengeModal 
        open={modalOpen} 
        onOpenChange={setModalOpen}
        topic={selectedTopic}
      />
    </div>
  );
}
