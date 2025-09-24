import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { 
  Plus, Filter, MoreHorizontal, Users, TrendingUp, 
  AlertTriangle, Trophy, Star, Sparkles 
} from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Progress } from './ui/progress';
import type { Lead } from '../App';
import { teamMembers } from '../App';

interface LeadManagementProps {
  leads: Lead[];
  onLeadUpdate: (lead: Lead) => void;
  onLeadClick: (lead: Lead) => void;
}

interface DroppableColumnProps {
  status: Lead['status'];
  leads: Lead[];
  onDrop: (leadId: string, newStatus: Lead['status']) => void;
  onLeadClick: (lead: Lead) => void;
  count: number;
  warningCount?: number;
}

interface DraggableLeadCardProps {
  lead: Lead;
  onLeadClick: (lead: Lead) => void;
}

const statusConfig = {
  'New': { 
    color: 'bg-green-50 border-green-200', 
    textColor: 'text-green-800',
    icon: '🆕',
    bgColor: 'bg-green-100'
  },
  'Contacted': { 
    color: 'bg-blue-50 border-blue-200', 
    textColor: 'text-blue-800',
    icon: '📞',
    bgColor: 'bg-blue-100'
  },
  'Nurturing': { 
    color: 'bg-orange-50 border-orange-200', 
    textColor: 'text-orange-800',
    icon: '🌱',
    bgColor: 'bg-orange-100'
  },
  'Not Interested': { 
    color: 'bg-red-50 border-red-200', 
    textColor: 'text-red-800',
    icon: '❌',
    bgColor: 'bg-red-100'
  }
};

const getAssignedMember = (assignedTo?: string) => {
  return teamMembers.find(member => member.name === assignedTo) || teamMembers[0];
};

function DraggableLeadCard({ lead, onLeadClick }: DraggableLeadCardProps) {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'lead',
    item: { id: lead.id, status: lead.status },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  const member = getAssignedMember(lead.assignedTo);

  return (
    <motion.div
      ref={drag}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: isDragging ? 0.5 : 1, y: 0 }}
      whileHover={{ scale: 1.02, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
      className={`bg-white rounded-lg border border-gray-200 p-4 cursor-pointer transition-all ${
        isDragging ? 'opacity-50' : ''
      }`}
      onClick={() => onLeadClick(lead)}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h4 className="font-medium text-gray-900 truncate">{lead.name}</h4>
          <p className="text-sm text-gray-500 truncate">{lead.company || lead.email}</p>
        </div>
        <div className="flex items-center space-x-1 ml-2">
          {lead.priority === 'high' && (
            <Star className="w-4 h-4 text-yellow-500" />
          )}
          <Avatar className="w-6 h-6">
            <AvatarFallback className="text-xs bg-blue-100 text-blue-600">
              {member.initials}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
      
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Source:</span>
          <span className="text-gray-900">{lead.source}</span>
        </div>
        
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Added:</span>
          <span className="text-gray-900">{new Date(lead.dateAdded).toLocaleDateString()}</span>
        </div>
        
        {lead.notes.length > 0 && (
          <div className="mt-2 p-2 bg-gray-50 rounded text-xs text-gray-600 line-clamp-2">
            {lead.notes[0].substring(0, 100)}...
          </div>
        )}
      </div>
    </motion.div>
  );
}

function DroppableColumn({ status, leads, onDrop, onLeadClick, count, warningCount }: DroppableColumnProps) {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'lead',
    drop: (item: { id: string; status: Lead['status'] }) => {
      if (item.status !== status) {
        onDrop(item.id, status);
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  }));

  const config = statusConfig[status as keyof typeof statusConfig];
  const shouldShowWarning = warningCount && warningCount > 5;

  return (
    <div
      ref={drop}
      className={`flex-1 min-h-[600px] transition-colors ${
        isOver ? 'bg-blue-50 border-blue-200' : 'bg-gray-50'
      } border-2 border-dashed rounded-lg p-4`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <span className="text-lg">{config?.icon}</span>
          <h3 className="font-medium text-gray-900">{status}</h3>
          <Badge variant="secondary" className={config?.bgColor}>
            {count}
          </Badge>
          {shouldShowWarning && (
            <AlertTriangle className="w-4 h-4 text-yellow-500" />
          )}
        </div>
        <Button variant="ghost" size="sm">
          <MoreHorizontal className="w-4 h-4" />
        </Button>
      </div>

      {shouldShowWarning && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg"
        >
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-yellow-600" />
            <span className="text-sm font-medium text-yellow-800">
              High volume alert
            </span>
          </div>
          <p className="text-xs text-yellow-700 mt-1">
            Too many leads in this column may need attention
          </p>
        </motion.div>
      )}

      <div className="space-y-3">
        <AnimatePresence>
          {leads.map((lead) => (
            <DraggableLeadCard
              key={lead.id}
              lead={lead}
              onLeadClick={onLeadClick}
            />
          ))}
        </AnimatePresence>
        
        {status === 'New' && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-gray-400 hover:text-gray-600 transition-colors"
          >
            <Plus className="w-5 h-5 mx-auto mb-1" />
            <span className="text-sm">Add Lead</span>
          </motion.button>
        )}
        
        {status === 'Nurturing' && leads.length > 0 && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full p-3 bg-orange-50 border border-orange-200 rounded-lg text-orange-700 hover:bg-orange-100 transition-colors"
          >
            <span className="text-sm font-medium">Add Lead</span>
          </motion.button>
        )}
      </div>
    </div>
  );
}

export function LeadManagement({ leads, onLeadUpdate, onLeadClick }: LeadManagementProps) {
  const [celebrateConversion, setCelebrateConversion] = useState(false);
  const [lastConvertedLead, setLastConvertedLead] = useState<string>('');

  const handleDrop = (leadId: string, newStatus: Lead['status']) => {
    const lead = leads.find(l => l.id === leadId);
    if (lead && lead.status !== newStatus) {
      const updatedLead = {
        ...lead,
        status: newStatus,
        activities: [
          ...lead.activities,
          {
            id: Date.now().toString(),
            type: 'status_change' as const,
            description: `Status changed from ${lead.status} to ${newStatus}`,
            timestamp: new Date().toISOString(),
            user: 'Current User'
          }
        ]
      };
      
      onLeadUpdate(updatedLead);
      
      // Trigger celebration for conversions
      if (newStatus === 'Converted') {
        setLastConvertedLead(lead.name);
        setCelebrateConversion(true);
        setTimeout(() => setCelebrateConversion(false), 3000);
      }
    }
  };

  // Group leads by status
  const leadsByStatus = leads.reduce((acc, lead) => {
    if (!acc[lead.status]) {
      acc[lead.status] = [];
    }
    acc[lead.status].push(lead);
    return acc;
  }, {} as Record<Lead['status'], Lead[]>);

  // Calculate stats
  const totalLeads = leads.length;
  const newLeads = leadsByStatus['New']?.length || 0;
  const contactedLeads = leadsByStatus['Contacted']?.length || 0;
  const nurturingLeads = leadsByStatus['Nurturing']?.length || 0;
  const convertedLeads = leadsByStatus['Converted']?.length || 0;
  const conversionRate = totalLeads > 0 ? (convertedLeads / totalLeads * 100).toFixed(1) : '0';

  // Team leaderboard
  const teamStats = teamMembers.map(member => {
    const memberLeads = leads.filter(lead => lead.assignedTo === member.name);
    const conversions = memberLeads.filter(lead => lead.status === 'Converted').length;
    return {
      ...member,
      totalLeads: memberLeads.length,
      conversions,
      conversionRate: memberLeads.length > 0 ? (conversions / memberLeads.length * 100).toFixed(1) : '0'
    };
  }).sort((a, b) => b.conversions - a.conversions);

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="p-6 space-y-6">
        {/* Header with Stats */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Lead Management</h1>
            <p className="text-gray-600 mt-1">Manage your sales pipeline with drag-and-drop workflow</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              Add New Lead
            </Button>
            <Button variant="outline">
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
            <Button>
              Batch Actions
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <div>
                  <p className="text-sm text-gray-600">New This Week</p>
                  <p className="text-xl font-semibold">{newLeads}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-600">In Progress</p>
                  <p className="text-xl font-semibold">{contactedLeads + nurturingLeads}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Trophy className="w-5 h-5 text-purple-600" />
                <div>
                  <p className="text-sm text-gray-600">Converted</p>
                  <p className="text-xl font-semibold">{convertedLeads}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div>
                <p className="text-sm text-gray-600">Conversion Rate</p>
                <p className="text-xl font-semibold">{conversionRate}%</p>
                <Progress value={parseFloat(conversionRate)} className="mt-2 h-1" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div>
                <p className="text-sm text-gray-600">Top Performer</p>
                <div className="flex items-center space-x-2 mt-1">
                  <Avatar className="w-6 h-6">
                    <AvatarFallback className="text-xs bg-blue-100 text-blue-600">
                      {teamStats[0]?.initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium">{teamStats[0]?.name.split(' ')[0]}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Kanban Board */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 min-h-[600px]">
          <DroppableColumn
            status="New"
            leads={leadsByStatus['New'] || []}
            onDrop={handleDrop}
            onLeadClick={onLeadClick}
            count={newLeads}
          />
          
          <DroppableColumn
            status="Contacted"
            leads={leadsByStatus['Contacted'] || []}
            onDrop={handleDrop}
            onLeadClick={onLeadClick}
            count={contactedLeads}
            warningCount={contactedLeads}
          />
          
          <DroppableColumn
            status="Nurturing"
            leads={leadsByStatus['Nurturing'] || []}
            onDrop={handleDrop}
            onLeadClick={onLeadClick}
            count={nurturingLeads}
          />
          
          <div className="space-y-4">
            <DroppableColumn
              status="Not Interested"
              leads={leadsByStatus['Not Interested'] || []}
              onDrop={handleDrop}
              onLeadClick={onLeadClick}
              count={leadsByStatus['Not Interested']?.length || 0}
            />
          </div>
        </div>

        {/* Team Leaderboard */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Trophy className="w-5 h-5" />
              <span>Team Leaderboard</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {teamStats.map((member, index) => (
                <motion.div
                  key={member.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-sm font-medium">
                      {index + 1}
                    </div>
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="bg-blue-100 text-blue-600">
                        {member.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-gray-900">{member.name}</p>
                      <p className="text-sm text-gray-500">{member.totalLeads} leads managed</p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="font-medium text-gray-900">{member.conversions} conversions</p>
                    <p className="text-sm text-gray-500">{member.conversionRate}% rate</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Celebration Modal */}
        <AnimatePresence>
          {celebrateConversion && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50"
            >
              <motion.div
                initial={{ y: 50 }}
                animate={{ y: 0 }}
                className="bg-white rounded-lg p-8 text-center max-w-md mx-4 relative overflow-hidden"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: [0, 1.2, 1] }}
                  transition={{ delay: 0.2, duration: 0.6 }}
                >
                  <Sparkles className="w-16 h-16 text-purple-600 mx-auto mb-4" />
                </motion.div>
                
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Congratulations! 🎉
                </h3>
                <p className="text-gray-600 mb-4">
                  <strong>{lastConvertedLead}</strong> has been converted to a customer!
                </p>
                
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 }}
                  className="space-y-2"
                >
                  <p className="text-sm text-gray-500">Great work on closing this lead!</p>
                  <Button
                    onClick={() => setCelebrateConversion(false)}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    Continue
                  </Button>
                </motion.div>

                {/* Confetti animation */}
                <div className="absolute inset-0 pointer-events-none">
                  {[...Array(20)].map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ 
                        y: -10, 
                        x: Math.random() * 300,
                        rotate: 0,
                        opacity: 1
                      }}
                      animate={{ 
                        y: 400, 
                        rotate: 360,
                        opacity: 0
                      }}
                      transition={{ 
                        duration: 2,
                        delay: Math.random() * 0.5,
                        ease: "easeOut"
                      }}
                      className="absolute w-2 h-2 bg-purple-500 rounded"
                      style={{ left: `${Math.random() * 100}%` }}
                    />
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DndProvider>
  );
}