import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowLeft, Phone, Mail, Upload, MessageSquare, Calendar, 
  Star, MapPin, Building, Clock, User, Edit3, Send, ChevronDown
} from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Textarea } from './ui/textarea';
import { Progress } from './ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Separator } from './ui/separator';
import type { Lead } from '../App';
import { teamMembers } from '../App';

interface LeadDetailsProps {
  lead: Lead;
  onLeadUpdate: (lead: Lead) => void;
  onBack: () => void;
  leads?: Lead[];
  onLeadSelect?: (lead: Lead) => void;
}

const statusColors = {
  'New': 'bg-green-100 text-green-800 border-green-200',
  'Contacted': 'bg-blue-100 text-blue-800 border-blue-200',
  'Not Interested': 'bg-red-100 text-red-800 border-red-200',
  'Converted': 'bg-purple-100 text-purple-800 border-purple-200',
  'Nurturing': 'bg-orange-100 text-orange-800 border-orange-200'
};

const getEngagementProgress = (status: Lead['status']) => {
  switch (status) {
    case 'New': return 20;
    case 'Contacted': return 40;
    case 'Nurturing': return 70;
    case 'Converted': return 100;
    case 'Not Interested': return 10;
    default: return 0;
  }
};

export function LeadDetails({ lead, onLeadUpdate, onBack, leads, onLeadSelect }: LeadDetailsProps) {
  const [newNote, setNewNote] = useState('');
  const [newComment, setNewComment] = useState('');
  const [showComments, setShowComments] = useState(false);

  const handleStatusUpdate = (newStatus: Lead['status']) => {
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
  };

  const addNote = () => {
    if (newNote.trim()) {
      const updatedLead = {
        ...lead,
        notes: [...lead.notes, newNote.trim()],
        activities: [
          ...lead.activities,
          {
            id: Date.now().toString(),
            type: 'note' as const,
            description: `Added note: ${newNote.trim()}`,
            timestamp: new Date().toISOString(),
            user: 'Current User'
          }
        ]
      };
      onLeadUpdate(updatedLead);
      setNewNote('');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'call': return <Phone className="w-4 h-4 text-green-600" />;
      case 'email': return <Mail className="w-4 h-4 text-blue-600" />;
      case 'status_change': return <Edit3 className="w-4 h-4 text-orange-600" />;
      case 'note': return <MessageSquare className="w-4 h-4 text-purple-600" />;
      default: return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const engagementProgress = getEngagementProgress(lead.status);

  const mockComments = [
    {
      id: '1',
      user: 'Michael Chen',
      message: 'Lead seems very engaged. Good potential for conversion.',
      timestamp: '2 hours ago',
      avatar: 'MC'
    },
    {
      id: '2',
      user: 'Jessica Lee',
      message: 'Sent demo email with product catalog.',
      timestamp: '1 day ago',
      avatar: 'JL'
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-6 max-w-6xl mx-auto space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={onBack} className="hover:bg-gray-100">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Lead Listing
          </Button>
          
          {leads && onLeadSelect && (
            <Select value={lead.id} onValueChange={(leadId) => {
              const selectedLead = leads.find(l => l.id === leadId);
              if (selectedLead) onLeadSelect(selectedLead);
            }}>
              <SelectTrigger className="w-64">
                <SelectValue>
                  <div className="flex items-center space-x-2">
                    <span>{lead.name}</span>
                    <Badge className={statusColors[lead.status]} variant="secondary">
                      {lead.status}
                    </Badge>
                  </div>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {leads.map((leadOption) => (
                  <SelectItem key={leadOption.id} value={leadOption.id}>
                    <div className="flex items-center justify-between w-full">
                      <div>
                        <div className="font-medium">{leadOption.name}</div>
                        <div className="text-sm text-gray-500">{leadOption.company}</div>
                      </div>
                      <Badge className={statusColors[leadOption.status]} variant="secondary">
                        {leadOption.status}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          
          {!leads && (
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">{lead.name}</h1>
              <p className="text-gray-600">{lead.company}</p>
              <Badge className={statusColors[lead.status]}>
                {lead.status}
              </Badge>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-3">
          <Button variant="outline">
            <Phone className="w-4 h-4 mr-2" />
            Call
          </Button>
          <Button variant="outline">
            <Mail className="w-4 h-4 mr-2" />
            Email
          </Button>
          <Button variant="outline">
            <Upload className="w-4 h-4 mr-2" />
            Upload Document
          </Button>
          <Select value={lead.status} onValueChange={handleStatusUpdate}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="New">New</SelectItem>
              <SelectItem value="Contacted">Contacted</SelectItem>
              <SelectItem value="Not Interested">Not Interested</SelectItem>
              <SelectItem value="Converted">Converted</SelectItem>
              <SelectItem value="Nurturing">Nurturing</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={() => setShowComments(!showComments)}>
            Team Notes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Lead Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="w-5 h-5" />
                <span>Lead Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Contact Email</label>
                  <p className="text-gray-900">{lead.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Phone Number</label>
                  <p className="text-gray-900">{lead.phone}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Location</label>
                  <p className="text-gray-900 flex items-center">
                    <MapPin className="w-4 h-4 mr-1 text-gray-500" />
                    {lead.location || 'Not specified'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Shared Interests</label>
                  <p className="text-gray-900">{lead.interests || 'Not specified'}</p>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Initial Notes</label>
                <p className="text-gray-900 mt-1">
                  {lead.notes[0] || 'No initial notes available.'}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Activity Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="w-5 h-5" />
                <span>Activity Timeline</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {lead.activities.length > 0 ? (
                  lead.activities.map((activity) => (
                    <motion.div
                      key={activity.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-start space-x-3 pb-4 border-b border-gray-100 last:border-b-0"
                    >
                      <div className="mt-1">
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1">
                        <p className="text-gray-900">{activity.description}</p>
                        <p className="text-sm text-gray-500 mt-1">
                          by {activity.user} • {formatDate(activity.timestamp)}
                        </p>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-8">No activity recorded yet.</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Inline Notes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MessageSquare className="w-5 h-5" />
                <span>Inline Notes</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {lead.notes.map((note, index) => (
                <div key={index} className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-gray-900">{note}</p>
                  <div className="flex items-center mt-2 text-sm text-gray-500">
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs mr-2">
                      #priority
                    </span>
                    <span>Added by Sarah Johnson</span>
                  </div>
                </div>
              ))}
              
              <div className="space-y-3">
                <Textarea
                  placeholder="Add a new note with #tags..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  className="min-h-[80px]"
                />
                <Button onClick={addNote} disabled={!newNote.trim()}>
                  <Send className="w-4 h-4 mr-2" />
                  Add Note
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Smart Suggestions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Star className="w-5 h-5" />
                <span>Smart Suggestions</span>
              </CardTitle>
              <p className="text-sm text-gray-600">Based on recent lead activity</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
                <Phone className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="font-medium text-blue-900">Consider a follow-up call about SUV pricing</p>
                  <p className="text-sm text-blue-700">Based on customer interest patterns</p>
                </div>
              </div>
              <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
                <Calendar className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium text-green-900">Schedule a test drive for the new Accord model</p>
                  <p className="text-sm text-green-700">High conversion probability</p>
                </div>
              </div>
              <div className="flex items-start space-x-3 p-3 bg-purple-50 rounded-lg">
                <MessageSquare className="w-5 h-5 text-purple-600 mt-0.5" />
                <div>
                  <p className="font-medium text-purple-900">Share customer testimonials on premium models</p>
                  <p className="text-sm text-purple-700">Builds trust for luxury vehicle purchases</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Document Upload Area */}
          <Card>
            <CardContent className="pt-6">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-900 font-medium">Drag and drop documents here or click to upload</p>
                <p className="text-gray-500 text-sm mt-1">Max file size: 15MB</p>
                <Button variant="outline" className="mt-4">
                  Browse Files
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Engagement Progress */}
          <Card>
            <CardHeader>
              <CardTitle>Engagement Level Towards Conversion</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span className="font-medium">{engagementProgress}%</span>
                </div>
                <Progress value={engagementProgress} className="h-2" />
                <p className="text-sm text-gray-600">
                  Last updated by {lead.assignedTo || 'Sarah Johnson'}, 63%
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Next Action</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <Calendar className="w-4 h-4 text-yellow-600" />
                  <span className="font-medium text-yellow-900">Follow-up Reminder</span>
                </div>
                <p className="text-sm text-yellow-800">
                  Schedule follow-up call within 2 days based on interest level
                </p>
              </div>
              
              <Button className="w-full">
                <Calendar className="w-4 h-4 mr-2" />
                Set Reminder
              </Button>
            </CardContent>
          </Card>

          {/* Team Comments */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Collaborator Comments</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowComments(!showComments)}
                >
                  {showComments ? 'Hide' : 'Show'}
                </Button>
              </CardTitle>
            </CardHeader>
            {showComments && (
              <CardContent className="space-y-4">
                {mockComments.map((comment) => (
                  <div key={comment.id} className="flex space-x-3">
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="text-xs bg-blue-100 text-blue-600">
                        {comment.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-sm">{comment.user}</span>
                        <span className="text-xs text-gray-500">{comment.timestamp}</span>
                      </div>
                      <p className="text-sm text-gray-700 mt-1">{comment.message}</p>
                    </div>
                  </div>
                ))}
                
                <Separator />
                
                <div className="space-y-2">
                  <Textarea
                    placeholder="Add a quick note..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="min-h-[60px]"
                  />
                  <Button size="sm" disabled={!newComment.trim()}>
                    <Send className="w-3 h-3 mr-1" />
                    Send
                  </Button>
                </div>
              </CardContent>
            )}
          </Card>

          {/* Last Updated */}
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <Clock className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Last Updated</p>
                <p className="font-medium">2 hours ago</p>
                <p className="text-sm text-gray-500">by {lead.assignedTo || 'Sarah Johnson'}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </motion.div>
  );
}