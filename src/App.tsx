import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Bell, User } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { LeadListing } from './components/LeadListing';
import { LeadDetails } from './components/LeadDetails';
import { LeadManagement } from './components/LeadManagement';
import { Sidebar } from './components/Sidebar';
import { Avatar, AvatarFallback, AvatarImage } from './components/ui/avatar';
import { Input } from './components/ui/input';

export type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'New' | 'Contacted' | 'Not Interested' | 'Converted' | 'Nurturing';
  source: string;
  dateAdded: string;
  priority: 'high' | 'normal' | 'low';
  company?: string;
  location?: string;
  interests?: string;
  assignedTo?: string;
  lastActivity?: string;
  notes: string[];
  activities: Array<{
    id: string;
    type: 'call' | 'email' | 'status_change' | 'note';
    description: string;
    timestamp: string;
    user: string;
  }>;
};

export type Page = 'dashboard' | 'listing' | 'details' | 'management' | 'lead-profile';

// Mock data
export const mockLeads: Lead[] = [
  {
    id: '1',
    name: 'Alice Johnson',
    email: 'alice.j@example.com',
    phone: '555-128-4567',
    status: 'New',
    source: 'Website',
    dateAdded: '2024-07-20',
    priority: 'normal',
    company: 'Innovate Solutions',
    location: 'New York, NY',
    interests: 'Luxury Sedans, SUVs',
    assignedTo: 'Sarah Johnson',
    notes: ['Client looking for a premium vehicle with advanced safety features. Priority on comfort and brand reliability.'],
    activities: [
      {
        id: '1',
        type: 'status_change',
        description: 'Lead status changed to New',
        timestamp: '2024-07-20T10:00:00Z',
        user: 'Sarah Johnson'
      }
    ]
  },
  {
    id: '2',
    name: 'Bob Smith',
    email: 'bob@example.com',
    phone: '555-987-6543',
    status: 'Contacted',
    source: 'Referral',
    dateAdded: '2024-07-18',
    priority: 'high',
    company: 'Tech Corp',
    assignedTo: 'Michael Chen',
    notes: ['Follow-up on Beverly inquiry regarding luxury sedans.', 'Client referred by long-time #VIP customer, ensure white-glove service.'],
    activities: [
      {
        id: '2',
        type: 'call',
        description: 'Initial contact call with client',
        timestamp: '2024-07-18T14:30:00Z',
        user: 'Sarah Johnson'
      },
      {
        id: '3',
        type: 'email',
        description: 'Sent follow-up email with product catalog',
        timestamp: '2024-07-19T09:15:00Z',
        user: 'Sarah Johnson'
      }
    ]
  },
  {
    id: '3',
    name: 'Charlie Brown',
    email: 'charlie.b@example.com',
    phone: '555-111-2222',
    status: 'Converted',
    source: 'Event',
    dateAdded: '2024-07-15',
    priority: 'normal',
    company: 'Global Systems',
    assignedTo: 'Jessica Lee',
    notes: [],
    activities: [
      {
        id: '4',
        type: 'status_change',
        description: 'Lead converted to customer',
        timestamp: '2024-07-19T16:00:00Z',
        user: 'Jessica Lee'
      }
    ]
  },
  {
    id: '4',
    name: 'Diana Prince',
    email: 'diana.p@example.com',
    phone: '555-333-4444',
    status: 'Nurturing',
    source: 'Campaign',
    dateAdded: '2024-07-12',
    priority: 'normal',
    company: 'Future Ventures',
    assignedTo: 'Michael Chen',
    notes: [],
    activities: []
  },
  {
    id: '5',
    name: 'Eve Adams',
    email: 'eve.a@example.com',
    phone: '555-555-6666',
    status: 'Converted',
    source: 'Website',
    dateAdded: '2024-07-10',
    priority: 'normal',
    company: 'Pioneer Brands',
    assignedTo: 'Sarah Johnson',
    notes: [],
    activities: []
  },
  {
    id: '6',
    name: 'Frank White',
    email: 'frank.w@example.com',
    phone: '555-777-8888',
    status: 'New',
    source: 'Referral',
    dateAdded: '2024-07-21',
    priority: 'normal',
    assignedTo: 'Jessica Lee',
    notes: [],
    activities: []
  },
  {
    id: '7',
    name: 'Grace Black',
    email: 'grace.b@example.com',
    phone: '555-222-3333',
    status: 'Contacted',
    source: 'Campaign',
    dateAdded: '2024-07-19',
    priority: 'high',
    assignedTo: 'Michael Chen',
    notes: [],
    activities: []
  }
];

export const teamMembers = [
  { id: '1', name: 'Sarah Johnson', avatar: '', initials: 'SJ' },
  { id: '2', name: 'Michael Chen', avatar: '', initials: 'MC' },
  { id: '3', name: 'Jessica Lee', avatar: '', initials: 'JL' },
  { id: '4', name: 'David Wilson', avatar: '', initials: 'DW' }
];

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [leads, setLeads] = useState<Lead[]>(mockLeads);

  const updateLead = (updatedLead: Lead) => {
    setLeads(prevLeads =>
      prevLeads.map(lead =>
        lead.id === updatedLead.id ? updatedLead : lead
      )
    );
    if (selectedLead?.id === updatedLead.id) {
      setSelectedLead(updatedLead);
    }
  };

  const navigateToDetails = (lead: Lead) => {
    setSelectedLead(lead);
    setCurrentPage('details');
  };

  const navigateToPage = (page: Page) => {
    setCurrentPage(page);
    if (page !== 'details' && page !== 'lead-profile') {
      setSelectedLead(null);
    }
    // For standalone lead profile page, select first lead if none selected
    if (page === 'lead-profile' && !selectedLead) {
      setSelectedLead(leads[0]);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <Sidebar currentPage={currentPage} onNavigate={navigateToPage} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="text-blue-600 text-xl font-medium">HSR Motors</div>
              {(currentPage === 'details' || currentPage === 'lead-profile') && selectedLead && (
                <div className="text-gray-600">
                  / {selectedLead.name}
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search leads, customers..."
                  className="pl-10 w-80 bg-gray-50 border-gray-200"
                />
              </div>
              
              <Bell className="w-5 h-5 text-gray-500 cursor-pointer hover:text-gray-700 transition-colors" />
              
              <Avatar className="w-8 h-8">
                <AvatarImage src="" />
                <AvatarFallback className="bg-blue-100 text-blue-600">
                  <User className="w-4 h-4" />
                </AvatarFallback>
              </Avatar>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          <AnimatePresence mode="wait">
            {currentPage === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Dashboard leads={leads} />
              </motion.div>
            )}
            
            {currentPage === 'listing' && (
              <motion.div
                key="listing"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <LeadListing
                  leads={leads}
                  onLeadClick={navigateToDetails}
                  onLeadUpdate={updateLead}
                />
              </motion.div>
            )}
            
            {currentPage === 'details' && selectedLead && (
              <motion.div
                key="details"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <LeadDetails
                  lead={selectedLead}
                  onLeadUpdate={updateLead}
                  onBack={() => navigateToPage('listing')}
                />
              </motion.div>
            )}
            
            {currentPage === 'management' && (
              <motion.div
                key="management"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <LeadManagement
                  leads={leads}
                  onLeadUpdate={updateLead}
                  onLeadClick={navigateToDetails}
                />
              </motion.div>
            )}
            
            {currentPage === 'lead-profile' && selectedLead && (
              <motion.div
                key="lead-profile"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <LeadDetails
                  lead={selectedLead}
                  onLeadUpdate={updateLead}
                  onBack={() => navigateToPage('listing')}
                  leads={leads}
                  onLeadSelect={setSelectedLead}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}