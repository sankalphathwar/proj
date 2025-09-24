import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Filter, Phone, Mail, Star, Users, ChevronDown } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import type { Lead } from '../App';
import { teamMembers } from '../App';

interface LeadListingProps {
  leads: Lead[];
  onLeadClick: (lead: Lead) => void;
  onLeadUpdate: (lead: Lead) => void;
}

const statusColors = {
  'New': 'bg-green-100 text-green-800 border-green-200',
  'Contacted': 'bg-blue-100 text-blue-800 border-blue-200',
  'Not Interested': 'bg-red-100 text-red-800 border-red-200',
  'Converted': 'bg-purple-100 text-purple-800 border-purple-200',
  'Nurturing': 'bg-orange-100 text-orange-800 border-orange-200'
};

export function LeadListing({ leads, onLeadClick, onLeadUpdate }: LeadListingProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All Statuses');
  const [sourceFilter, setSourceFilter] = useState<string>('All Sources');
  const [selectedLeads, setSelectedLeads] = useState<Set<string>>(new Set());
  const [sortBy, setSortBy] = useState<string>('dateAdded');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Filter and sort leads
  const filteredLeads = useMemo(() => {
    let filtered = leads.filter(lead => {
      const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           lead.phone.includes(searchTerm);
      
      const matchesStatus = statusFilter === 'All Statuses' || lead.status === statusFilter;
      const matchesSource = sourceFilter === 'All Sources' || lead.source === sourceFilter;
      
      return matchesSearch && matchesStatus && matchesSource;
    });

    // Sort leads
    filtered.sort((a, b) => {
      let aValue = a[sortBy as keyof Lead];
      let bValue = b[sortBy as keyof Lead];
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      
      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    return filtered;
  }, [leads, searchTerm, statusFilter, sourceFilter, sortBy, sortOrder]);

  // Get unique sources for filter
  const sources = [...new Set(leads.map(lead => lead.source))];

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedLeads(new Set(filteredLeads.map(lead => lead.id)));
    } else {
      setSelectedLeads(new Set());
    }
  };

  const handleSelectLead = (leadId: string, checked: boolean) => {
    const newSelected = new Set(selectedLeads);
    if (checked) {
      newSelected.add(leadId);
    } else {
      newSelected.delete(leadId);
    }
    setSelectedLeads(newSelected);
  };

  const handleStatusUpdate = (leadId: string, newStatus: Lead['status']) => {
    const lead = leads.find(l => l.id === leadId);
    if (lead) {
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
    }
  };

  const recentAssignments = teamMembers.slice(0, 3);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Lead Listing</h1>
          <p className="text-gray-600 mt-1">Manage and track all your leads in one place</p>
        </div>
        
        <div className="flex items-center space-x-3">
          {recentAssignments.map((member) => (
            <Avatar key={member.id} className="w-8 h-8">
              <AvatarImage src={member.avatar} />
              <AvatarFallback className="text-xs bg-blue-100 text-blue-600">
                {member.initials}
              </AvatarFallback>
            </Avatar>
          ))}
          <span className="text-sm text-gray-600">2 new leads assigned just now</span>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Filter leads..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All Statuses">All Statuses</SelectItem>
              <SelectItem value="New">New</SelectItem>
              <SelectItem value="Contacted">Contacted</SelectItem>
              <SelectItem value="Not Interested">Not Interested</SelectItem>
              <SelectItem value="Converted">Converted</SelectItem>
              <SelectItem value="Nurturing">Nurturing</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={sourceFilter} onValueChange={setSourceFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All Sources">All Sources</SelectItem>
              {sources.map(source => (
                <SelectItem key={source} value={source}>{source}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value="All Time">
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All Time">All Time</SelectItem>
              <SelectItem value="Today">Today</SelectItem>
              <SelectItem value="This Week">This Week</SelectItem>
              <SelectItem value="This Month">This Month</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value="My Leads">
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="My Leads">My Leads</SelectItem>
              <SelectItem value="All Leads">All Leads</SelectItem>
              <SelectItem value="Unassigned">Unassigned</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Bulk Actions */}
      <AnimatePresence>
        {selectedLeads.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-blue-50 border border-blue-200 rounded-lg p-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Checkbox
                  checked={selectedLeads.size === filteredLeads.length}
                  onCheckedChange={handleSelectAll}
                />
                <span className="font-medium text-blue-900">
                  {selectedLeads.size} lead{selectedLeads.size !== 1 ? 's' : ''} selected
                </span>
              </div>
              
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm">
                  <Users className="w-4 h-4 mr-2" />
                  Assign Leads
                </Button>
                <Button variant="outline" size="sm">
                  Bulk Update Status
                </Button>
                <Button variant="destructive" size="sm">
                  Delete Selected
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Leads Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="w-12 px-4 py-3">
                  <Checkbox
                    checked={selectedLeads.size === filteredLeads.length && filteredLeads.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Name</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Contact</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Source</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Date Added</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Priority</th>
                <th className="px-4 py-3 text-center text-sm font-medium text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <AnimatePresence>
                {filteredLeads.map((lead) => (
                  <TooltipProvider key={lead.id}>
                    <motion.tr
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => onLeadClick(lead)}
                    >
                      <td className="px-4 py-3">
                        <Checkbox
                          checked={selectedLeads.has(lead.id)}
                          onCheckedChange={(checked) => handleSelectLead(lead.id, checked as boolean)}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center space-x-3">
                          <div>
                            <div className="font-medium text-gray-900">{lead.name}</div>
                            {lead.company && (
                              <div className="text-sm text-gray-500">{lead.company}</div>
                            )}
                          </div>
                          {lead.priority === 'high' && (
                            <Star className="w-4 h-4 text-yellow-500" />
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-sm">
                          <div className="text-gray-900">{lead.phone}</div>
                          <div className="text-gray-500">{lead.email}</div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Select
                          value={lead.status}
                          onValueChange={(value) => handleStatusUpdate(lead.id, value as Lead['status'])}
                        >
                          <SelectTrigger 
                            className={`w-auto border-0 ${statusColors[lead.status]} hover:opacity-80`}
                            onClick={(e) => e.stopPropagation()}
                          >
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
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{lead.source}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{lead.dateAdded}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center">
                          {lead.priority === 'high' && (
                            <Badge className="bg-red-100 text-red-800">High</Badge>
                          )}
                          {lead.priority === 'normal' && (
                            <Badge variant="secondary">Normal</Badge>
                          )}
                          {lead.priority === 'low' && (
                            <Badge className="bg-green-100 text-green-800">Low</Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center space-x-2">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  window.open(`tel:${lead.phone}`);
                                }}
                                className="h-8 w-8 p-0 hover:bg-green-100 hover:text-green-600"
                              >
                                <Phone className="w-4 h-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Call {lead.name}</TooltipContent>
                          </Tooltip>
                          
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  window.open(`mailto:${lead.email}`);
                                }}
                                className="h-8 w-8 p-0 hover:bg-blue-100 hover:text-blue-600"
                              >
                                <Mail className="w-4 h-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Email {lead.name}</TooltipContent>
                          </Tooltip>
                        </div>
                      </td>
                    </motion.tr>
                  </TooltipProvider>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-gray-200 flex items-center justify-between">
          <div className="text-sm text-gray-500">
            Showing {filteredLeads.length} of {leads.length} leads
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" disabled>
              Previous
            </Button>
            <Button variant="outline" size="sm" className="bg-blue-50 text-blue-600">
              1
            </Button>
            <Button variant="outline" size="sm">
              2
            </Button>
            <Button variant="outline" size="sm">
              3
            </Button>
            <Button variant="outline" size="sm">
              Next
            </Button>
          </div>
        </div>
      </div>

      {/* Real-time Activity Ticker */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-blue-50 border border-blue-200 rounded-lg p-3"
      >
        <div className="flex items-center space-x-2 text-sm">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
          <span className="text-blue-800">2 new leads assigned just now</span>
          <span className="text-blue-600">•</span>
          <span className="text-blue-800">Michael Chen updated 3 lead statuses</span>
          <span className="text-blue-600">•</span>
          <span className="text-blue-800">1 lead converted in the last hour</span>
        </div>
      </motion.div>
    </div>
  );
}