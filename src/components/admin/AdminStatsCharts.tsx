import { AdminStats } from '@/hooks/useAdmin';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Users, Crown, Zap, Rocket, BarChart3, Sparkles } from 'lucide-react';
import { format, parseISO } from 'date-fns';

interface AdminStatsChartsProps {
  stats: AdminStats;
}

const COLORS = ['hsl(var(--primary))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))'];

const StatCard = ({ label, value, icon: Icon, color, subValue, trend }: { 
  label: string; 
  value: number | string; 
  icon: any; 
  color: string;
  subValue?: string;
  trend?: 'up' | 'down' | 'neutral';
}) => (
  <Card className="border-border/50">
    <CardContent className="p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-lg ${color}`}>
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-display font-bold text-foreground">{value}</p>
            {subValue && (
              <div className="flex items-center gap-1 text-sm">
                {trend === 'up' && <TrendingUp className="w-4 h-4 text-green-500" />}
                {trend === 'down' && <TrendingDown className="w-4 h-4 text-red-500" />}
                <span className={
                  trend === 'up' ? 'text-green-500' : 
                  trend === 'down' ? 'text-red-500' : 'text-muted-foreground'
                }>{subValue}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </CardContent>
  </Card>
);

export const AdminStatsCharts = ({ stats }: AdminStatsChartsProps) => {
  // Prepare pie chart data for user distribution
  const userDistribution = [
    { name: 'Pro', value: stats.proUsers, color: 'hsl(var(--primary))' },
    { name: 'Enterprise', value: stats.enterpriseUsers, color: 'hsl(var(--chart-2))' },
    { name: 'Free', value: stats.freeUsers, color: 'hsl(var(--muted-foreground))' },
  ].filter(d => d.value > 0);

  // Format date for charts - show only last 14 days for cleaner view
  const last14Days = stats.usersByDate?.slice(-14) || [];
  const presentationsLast14 = stats.presentationsByDate?.slice(-14) || [];

  const formattedUserData = last14Days.map(d => ({
    ...d,
    formattedDate: format(parseISO(d.date), 'MMM d'),
  }));

  const formattedPresentationData = presentationsLast14.map(d => ({
    ...d,
    formattedDate: format(parseISO(d.date), 'MMM d'),
  }));

  const growthTrend = stats.userGrowthPercent > 0 ? 'up' : stats.userGrowthPercent < 0 ? 'down' : 'neutral';

  return (
    <div className="space-y-6">
      {/* Key Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard 
          label="Total Users" 
          value={stats.totalUsers} 
          icon={Users} 
          color="bg-primary/10 text-primary"
          subValue={`+${stats.newUsersThisMonth} this month`}
          trend={stats.newUsersThisMonth > 0 ? 'up' : 'neutral'}
        />
        <StatCard 
          label="Pro Users" 
          value={stats.proUsers} 
          icon={Crown} 
          color="bg-yellow-500/10 text-yellow-500" 
        />
        <StatCard 
          label="Enterprise" 
          value={stats.enterpriseUsers} 
          icon={Rocket} 
          color="bg-purple-500/10 text-purple-500" 
        />
        <StatCard 
          label="Free Users" 
          value={stats.freeUsers} 
          icon={Zap} 
          color="bg-muted text-muted-foreground" 
        />
        <StatCard 
          label="Est. MRR" 
          value={`$${stats.estimatedMonthlyRevenue}`} 
          icon={DollarSign} 
          color="bg-green-500/10 text-green-500"
          subValue={`${stats.userGrowthPercent}% growth`}
          trend={growthTrend}
        />
        <StatCard 
          label="Presentations" 
          value={stats.totalPresentations} 
          icon={BarChart3} 
          color="bg-blue-500/10 text-blue-500" 
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Growth Chart */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg font-display">
              <TrendingUp className="w-5 h-5 text-primary" />
              User Signups (Last 14 Days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={formattedUserData}>
                  <defs>
                    <linearGradient id="userGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                  <XAxis 
                    dataKey="formattedDate" 
                    tick={{ fontSize: 12 }}
                    className="text-muted-foreground"
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }}
                    allowDecimals={false}
                    className="text-muted-foreground"
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    labelStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="count" 
                    stroke="hsl(var(--primary))" 
                    fillOpacity={1}
                    fill="url(#userGradient)"
                    strokeWidth={2}
                    name="New Users"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Presentations Chart */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg font-display">
              <BarChart3 className="w-5 h-5 text-blue-500" />
              Presentations Created (Last 14 Days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={formattedPresentationData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                  <XAxis 
                    dataKey="formattedDate" 
                    tick={{ fontSize: 12 }}
                    className="text-muted-foreground"
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }}
                    allowDecimals={false}
                    className="text-muted-foreground"
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    labelStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Bar 
                    dataKey="count" 
                    fill="hsl(var(--chart-1))"
                    radius={[4, 4, 0, 0]}
                    name="Presentations"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row - Pie Chart and Additional Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Distribution Pie */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg font-display">
              <Users className="w-5 h-5 text-primary" />
              User Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              {userDistribution.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={userDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {userDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  No user data available
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Growth Stats */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg font-display">
              <TrendingUp className="w-5 h-5 text-green-500" />
              Growth Metrics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
              <span className="text-sm text-muted-foreground">New Users This Month</span>
              <span className="font-bold text-foreground">{stats.newUsersThisMonth}</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
              <span className="text-sm text-muted-foreground">Last Month</span>
              <span className="font-bold text-foreground">{stats.newUsersLastMonth}</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
              <span className="text-sm text-muted-foreground">Month over Month Growth</span>
              <span className={`font-bold flex items-center gap-1 ${
                stats.userGrowthPercent > 0 ? 'text-green-500' : 
                stats.userGrowthPercent < 0 ? 'text-red-500' : 'text-foreground'
              }`}>
                {stats.userGrowthPercent > 0 && <TrendingUp className="w-4 h-4" />}
                {stats.userGrowthPercent < 0 && <TrendingDown className="w-4 h-4" />}
                {stats.userGrowthPercent}%
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Usage Stats */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg font-display">
              <Sparkles className="w-5 h-5 text-cyan-500" />
              Usage Statistics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
              <span className="text-sm text-muted-foreground">Total Credits Used</span>
              <span className="font-bold text-foreground">{stats.totalCreditsUsed}</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
              <span className="text-sm text-muted-foreground">Avg Credits/User</span>
              <span className="font-bold text-foreground">
                {stats.totalUsers > 0 ? (stats.totalCreditsUsed / stats.totalUsers).toFixed(1) : 0}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
              <span className="text-sm text-muted-foreground">Avg Presentations/User</span>
              <span className="font-bold text-foreground">
                {stats.totalUsers > 0 ? (stats.totalPresentations / stats.totalUsers).toFixed(1) : 0}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
