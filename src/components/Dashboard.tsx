import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import {
  TrendingUp, Users, Clock, Target, Trophy, Lightbulb,
  MessageSquare, Settings, Eye, EyeOff, GripVertical,
  Filter, Calendar, ChevronDown, Sparkles, Star,
  ArrowUp, ArrowDown, MoreHorizontal
} from 'lucide-react';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, FunnelChart, Funnel
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { Separator } from './ui/separator';
import { Progress } from './ui/progress';
import type { Lead } from '../App';
import { teamMembers } from '../App';

interface DashboardProps {
  leads: Lead[];
}

interface KPICardProps {
  id: string;
  title: string;
  value: string | number;
  change: number;
  icon: React.ComponentType<any>;
  color: string;
  index: number;
  moveCard: (dragIndex: number, hoverIndex: number) => void;
  isVisible: boolean;
}

interface DraggableKPICardProps extends KPICardProps {}

// Sample data for charts
const weeklyTrendData = [
  { week: 'Week 1', leads: 24, conversions: 4, rate: 16.7 },
  { week: 'Week 2', leads: 28, conversions: 6, rate: 21.4 },
  { week: 'Week 3', leads: 32, conversions: 8, rate: 25.0 },
  { week: 'Week 4', leads: 35, conversions: 12, rate: 34.3 },
];

const monthlyTrendData = [
  { month: 'Jan', leads: 85, conversions: 22 },
  { month: 'Feb', leads: 92, conversions: 28 },
  { month: 'Mar', leads: 108, conversions: 35 },
  { month: 'Apr', leads: 124, conversions: 42 },
  { month: 'May', leads: 139, conversions: 48 },
  { month: 'Jun', leads: 155, conversions: 58 },
];

const funnelData = [
  { name: 'Total Leads', value: 1250, fill: '#3B82F6' },
  { name: 'Contacted', value: 890, fill: '#10B981' },
  { name: 'Qualified', value: 520, fill: '#F59E0B' },
  { name: 'Proposal', value: 280, fill: '#EF4444' },
  { name: 'Converted', value: 125, fill: '#8B5CF6' }
];

function DraggableKPICard({
  id, title, value, change, icon: Icon, color, index, moveCard, isVisible
}: DraggableKPICardProps) {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'kpi-card',
    item: { id, index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  const [, drop] = useDrop(() => ({
    accept: 'kpi-card',
    hover: (item: { id: string; index: number }) => {
      if (item.index !== index) {
        moveCard(item.index, index);
        item.index = index;
      }
    },
  }));

  if (!isVisible) return null;

  return (
    <motion.div
      ref={(node) => drag(drop(node))}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: isDragging ? 0.5 : 1, y: 0 }}
      className={`cursor-move ${isDragging ? 'z-50' : ''}`}
    >
      <Card className="hover:shadow-lg transition-shadow">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg ${color}`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600">{title}</p>
                <p className="text-2xl font-semibold">{value}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <GripVertical className="w-4 h-4 text-gray-400" />
              <div className={`flex items-center space-x-1 ${
                change >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {change >= 0 ? (
                  <ArrowUp className="w-4 h-4" />
                ) : (
                  <ArrowDown className="w-4 h-4" />
                )}
                <span className="text-sm font-medium">{Math.abs(change)}%</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function Dashboard({ leads }: DashboardProps) {
  const [timeRange, setTimeRange] = useState('month');
  const [celebrateMilestone, setCelebrateMilestone] = useState(false);
  const [milestoneMessage, setMilestoneMessage] = useState('');
  const [collaborativeNote, setCollaborativeNote] = useState('');
  const [chartNotes, setChartNotes] = useState<Record<string, string[]>>({});

  // KPI Cards state
  const [kpiCards, setKpiCards] = useState([
    {
      id: 'total-leads',
      title: 'Total Leads This Month',
      value: '1,250',
      change: 15.2,
      icon: Users,
      color: 'bg-blue-600',
      isVisible: true
    },
    {
      id: 'conversion-rate',
      title: 'Overall Conversion Rate',
      value: '18.5%',
      change: 3.2,
      icon: Target,
      color: 'bg-green-600',
      isVisible: true
    },
    {
      id: 'avg-followup',
      title: 'Average Follow-up Time',
      value: '2h 30m',
      change: -8.1,
      icon: Clock,
      color: 'bg-orange-600',
      isVisible: true
    },
    {
      id: 'team-performance',
      title: 'Team Performance Score',
      value: '92/100',
      change: 5.7,
      icon: Trophy,
      color: 'bg-purple-600',
      isVisible: true
    }
  ]);

  // Calculate dashboard metrics
  const totalLeads = leads.length;
  const convertedLeads = leads.filter(lead => lead.status === 'Converted').length;
  const conversionRate = totalLeads > 0 ? (convertedLeads / totalLeads * 100).toFixed(1) : '0';
  
  // Lead source data
  const leadSourceData = useMemo(() => {
    const sources = leads.reduce((acc, lead) => {
      acc[lead.source] = (acc[lead.source] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];
    return Object.entries(sources).map(([source, count], index) => ({
      name: source,
      value: count,
      fill: colors[index % colors.length]
    }));
  }, [leads]);

  // Team performance data
  const teamPerformance = useMemo(() => {
    return teamMembers.map(member => {
      const memberLeads = leads.filter(lead => lead.assignedTo === member.name);
      const conversions = memberLeads.filter(lead => lead.status === 'Converted').length;
      const conversionRate = memberLeads.length > 0 ? (conversions / memberLeads.length * 100) : 0;
      
      return {
        ...member,
        leadsManaged: memberLeads.length,
        conversions,
        conversionRate: parseFloat(conversionRate.toFixed(1))
      };
    }).sort((a, b) => b.conversions - a.conversions);
  }, [leads]);

  const moveKPICard = (dragIndex: number, hoverIndex: number) => {
    const dragCard = kpiCards[dragIndex];
    const newCards = [...kpiCards];
    newCards.splice(dragIndex, 1);
    newCards.splice(hoverIndex, 0, dragCard);
    setKpiCards(newCards);
  };

  const toggleKPIVisibility = (id: string) => {
    setKpiCards(cards =>
      cards.map(card =>
        card.id === id ? { ...card, isVisible: !card.isVisible } : card
      )
    );
  };

  const addChartNote = (chartId: string) => {
    if (collaborativeNote.trim()) {
      setChartNotes(prev => ({
        ...prev,
        [chartId]: [...(prev[chartId] || []), collaborativeNote.trim()]
      }));
      setCollaborativeNote('');
    }
  };

  // Check for milestones
  const checkMilestones = () => {
    if (convertedLeads >= 100 && !celebrateMilestone) {
      setMilestoneMessage('🎉 Milestone Achieved: 100+ Leads Converted!');
      setCelebrateMilestone(true);
      setTimeout(() => setCelebrateMilestone(false), 4000);
    }
  };

  // Trigger milestone check
  useState(() => {
    checkMilestones();
  });

  const smartInsights = [
    {
      icon: TrendingUp,
      title: 'Performance Trending Up',
      description: 'Leads from events have the highest conversion rate at 28%. Consider increasing event marketing budget.',
      type: 'success'
    },
    {
      icon: Clock,
      title: 'Follow-up Optimization',
      description: 'Leads contacted within 1 hour have 3x higher conversion rates. Implement auto-assignment for faster response.',
      type: 'warning'
    },
    {
      icon: Users,
      title: 'Team Insight',
      description: 'Sarah Johnson leads in conversions this month. Consider sharing her best practices with the team.',
      type: 'info'
    }
  ];

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Dashboard Overview</h1>
            <p className="text-gray-600 mt-1">Real-time insights and performance analytics</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="quarter">This Quarter</SelectItem>
                <SelectItem value="year">This Year</SelectItem>
              </SelectContent>
            </Select>
            
            <Button variant="outline">
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
            
            <Button variant="outline">
              <Settings className="w-4 h-4 mr-2" />
              Customize
            </Button>
          </div>
        </div>

        {/* Milestone Achievement Banner */}
        <AnimatePresence>
          {celebrateMilestone && (
            <motion.div
              initial={{ opacity: 0, y: -50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -50, scale: 0.95 }}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6 rounded-lg relative overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Sparkles className="w-8 h-8" />
                  <div>
                    <p className="font-semibold text-lg">{milestoneMessage}</p>
                    <p className="text-purple-100">Celebrate with the team!</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  className="text-white hover:bg-white/20"
                  onClick={() => setCelebrateMilestone(false)}
                >
                  ×
                </Button>
              </div>
              
              {/* Confetti Animation */}
              <div className="absolute inset-0 pointer-events-none">
                {[...Array(15)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ y: -10, x: Math.random() * 100 + '%', rotate: 0 }}
                    animate={{ y: 200, rotate: 360 }}
                    transition={{ duration: 3, delay: Math.random() * 1 }}
                    className="absolute w-2 h-2 bg-yellow-300 rounded"
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Draggable KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {kpiCards.map((card, index) => (
            <DraggableKPICard
              key={card.id}
              {...card}
              index={index}
              moveCard={moveKPICard}
            />
          ))}
        </div>

        {/* KPI Visibility Controls */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="w-5 h-5" />
              <span>Customize KPI Cards</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {kpiCards.map(card => (
                <Button
                  key={card.id}
                  variant={card.isVisible ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleKPIVisibility(card.id)}
                  className="flex items-center space-x-2"
                >
                  {card.isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  <span>{card.title}</span>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Sales Funnel */}
          <div className="xl:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Lead Funnel Stages</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => addChartNote('funnel')}
                  >
                    <MessageSquare className="w-4 h-4" />
                  </Button>
                </CardTitle>
                <p className="text-sm text-gray-600">Visualizing lead progression through sales stages</p>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={funnelData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fontSize: 12 }}
                      tickLine={{ stroke: '#d1d5db' }}
                      axisLine={{ stroke: '#d1d5db' }}
                    />
                    <YAxis 
                      tick={{ fontSize: 12 }}
                      tickLine={{ stroke: '#d1d5db' }}
                      axisLine={{ stroke: '#d1d5db' }}
                    />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                      }}
                    />
                    <Bar 
                      dataKey="value" 
                      fill="#3B82F6" 
                      radius={[4, 4, 0, 0]}
                      stroke="#2563EB"
                      strokeWidth={1}
                    />
                  </BarChart>
                </ResponsiveContainer>
                
                {chartNotes.funnel && chartNotes.funnel.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {chartNotes.funnel.map((note, index) => (
                      <div key={index} className="p-2 bg-blue-50 rounded text-sm text-blue-800">
                        💬 {note}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Trend Analysis */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Weekly Lead Conversion Trend</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => addChartNote('trend')}
                  >
                    <MessageSquare className="w-4 h-4" />
                  </Button>
                </CardTitle>
                <p className="text-sm text-gray-600">Conversion rates over the past month</p>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={weeklyTrendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="rate"
                      stroke="#10B981"
                      fill="url(#colorRate)"
                      strokeWidth={2}
                    />
                    <defs>
                      <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                  </AreaChart>
                </ResponsiveContainer>
                
                {chartNotes.trend && chartNotes.trend.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {chartNotes.trend.map((note, index) => (
                      <div key={index} className="p-2 bg-green-50 rounded text-sm text-green-800">
                        💬 {note}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Lead Sources */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Leads by Source</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => addChartNote('sources')}
                  >
                    <MessageSquare className="w-4 h-4" />
                  </Button>
                </CardTitle>
                <p className="text-sm text-gray-600">Distribution of leads by their originating channel</p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={leadSourceData}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {leadSourceData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  
                  <div className="space-y-3">
                    {leadSourceData.map((source, index) => (
                      <div key={source.name} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: source.fill }}
                          />
                          <span className="text-sm font-medium">{source.name}</span>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-semibold">{source.value}</div>
                          <div className="text-xs text-gray-500">
                            {((source.value / totalLeads) * 100).toFixed(1)}%
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                {chartNotes.sources && chartNotes.sources.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {chartNotes.sources.map((note, index) => (
                      <div key={index} className="p-2 bg-purple-50 rounded text-sm text-purple-800">
                        💬 {note}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Team Leaderboard */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Trophy className="w-5 h-5" />
                  <span>Team Performance Leaderboard</span>
                </CardTitle>
                <p className="text-sm text-gray-600">Top sales representatives by conversion metrics</p>
              </CardHeader>
              <CardContent className="space-y-4">
                {teamPerformance.map((member, index) => (
                  <motion.div
                    key={member.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`flex items-center justify-center w-6 h-6 rounded-full text-sm font-medium ${
                        index === 0 ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {index + 1}
                      </div>
                      <Avatar className="w-8 h-8">
                        <AvatarFallback className="bg-blue-100 text-blue-600">
                          {member.initials}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">{member.name}</p>
                        <p className="text-xs text-gray-500">{member.leadsManaged} leads</p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="flex items-center space-x-1">
                        <span className="font-semibold text-sm">{member.conversions}</span>
                        {index === 0 && <Star className="w-3 h-3 text-yellow-500" />}
                      </div>
                      <div className="text-xs text-gray-500">{member.conversionRate}%</div>
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            </Card>

            {/* Smart Insights */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Lightbulb className="w-5 h-5" />
                  <span>Smart Assistant</span>
                </CardTitle>
                <p className="text-sm text-gray-600">AI-driven recommendations for sales strategy</p>
              </CardHeader>
              <CardContent className="space-y-4">
                {smartInsights.map((insight, index) => {
                  const Icon = insight.icon;
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.2 }}
                      className={`p-4 rounded-lg border-l-4 ${
                        insight.type === 'success' ? 'bg-green-50 border-green-400' :
                        insight.type === 'warning' ? 'bg-yellow-50 border-yellow-400' :
                        'bg-blue-50 border-blue-400'
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <Icon className={`w-5 h-5 mt-0.5 ${
                          insight.type === 'success' ? 'text-green-600' :
                          insight.type === 'warning' ? 'text-yellow-600' :
                          'text-blue-600'
                        }`} />
                        <div>
                          <p className="font-medium text-sm mb-1">{insight.title}</p>
                          <p className="text-xs text-gray-600">{insight.description}</p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
                
                <Button className="w-full" variant="outline">
                  <Lightbulb className="w-4 h-4 mr-2" />
                  Get More Insights
                </Button>
              </CardContent>
            </Card>

            {/* Collaborative Notes */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MessageSquare className="w-5 h-5" />
                  <span>Collaborative Notes</span>
                </CardTitle>
                <p className="text-sm text-gray-600">Share insights and observations on charts</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Textarea
                    placeholder="Add a note about chart data or insights..."
                    value={collaborativeNote}
                    onChange={(e) => setCollaborativeNote(e.target.value)}
                    className="min-h-[80px]"
                  />
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      onClick={() => addChartNote('funnel')}
                      disabled={!collaborativeNote.trim()}
                    >
                      Note on Funnel
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => addChartNote('trend')}
                      disabled={!collaborativeNote.trim()}
                    >
                      Note on Trend
                    </Button>
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-2">
                  <p className="text-sm font-medium">Recent Team Notes:</p>
                  <div className="space-y-2">
                    <div className="p-2 bg-gray-50 rounded text-xs">
                      <div className="flex items-center space-x-2 mb-1">
                        <Avatar className="w-4 h-4">
                          <AvatarFallback className="text-xs">MC</AvatarFallback>
                        </Avatar>
                        <span className="font-medium">Michael Chen</span>
                        <span className="text-gray-500">2h ago</span>
                      </div>
                      <p>Team performance is up 5% this quarter. Consider marketing campaign adjustment.</p>
                    </div>
                    
                    <div className="p-2 bg-gray-50 rounded text-xs">
                      <div className="flex items-center space-x-2 mb-1">
                        <Avatar className="w-4 h-4">
                          <AvatarFallback className="text-xs">SJ</AvatarFallback>
                        </Avatar>
                        <span className="font-medium">Sarah Johnson</span>
                        <span className="text-gray-500">1d ago</span>
                      </div>
                      <p>Need to follow up on Events lead source - conversion is slipping.</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DndProvider>
  );
}