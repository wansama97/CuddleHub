import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { useStore } from '../store/useStore';
import { ArrowLeft, Loader2 } from 'lucide-react';

export function AddClient() {
  const navigate = useNavigate();
  const addClient = useStore((state) => state.addClient);
  const addSession = useStore((state) => state.addSession);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registrationType, setRegistrationType] = useState<'consultation' | 'class'>('consultation');
  
  // State for consultation
  const [formData, setFormData] = useState({
    mother_name: '',
    baby_name: '',
    child_age: '',
    phone: '',
    email: '',
    edd_date: '',
    address: '',
    issue: '',
    service_type: 'Consultation: How to Start Breastfeeding',
    status: 'Active' as const,
    booking_date: '',
    booking_time: '',
  });

  // State for class registration
  const [selectedClassId, setSelectedClassId] = useState('');
  const [classParticipants, setClassParticipants] = useState([
    { id: Date.now().toString(), name: '', email: '', child_age: '', phone: '' }
  ]);

  const [isCreatingClass, setIsCreatingClass] = useState(false);
  const [newClassData, setNewClassData] = useState({
    name: '',
    date: '',
    time: '',
    class_type: 'Online',
    location: '',
  });

  const classes = useStore((state) => state.classes);
  const addClass = useStore((state) => state.addClass);
  const updateClass = useStore((state) => state.updateClass);

  const handleNewClassChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewClassData(prev => ({ ...prev, [name]: value }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleParticipantChange = (id: string, field: string, value: string) => {
    setClassParticipants(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const handleAddParticipantRow = () => {
    setClassParticipants(prev => [
      ...prev,
      { id: Date.now().toString(), name: '', email: '', child_age: '', phone: '' }
    ]);
  };

  const handleRemoveParticipantRow = (id: string) => {
    if (classParticipants.length > 1) {
      setClassParticipants(prev => prev.filter(p => p.id !== id));
    }
  };

  const handleSaveClass = async () => {
    let finalClassId = selectedClassId;

    if (isCreatingClass) {
      if (!newClassData.name || !newClassData.date || !newClassData.time) {
        alert("Please fill in Class Name, Date, and Time.");
        return;
      }
      if (newClassData.class_type === 'Physical' && !newClassData.location) {
        alert("Please fill in Location for Physical class.");
        return;
      }
    } else {
      if (!finalClassId) {
        alert("Please select a class.");
        return;
      }
    }

    const validParticipants = classParticipants.filter(p => p.name && p.email && p.phone && p.child_age);
    if (validParticipants.length === 0) {
      alert("Please fill in at least one participant with Name, Email, Child's Age, and Phone Number.");
      return;
    }

    setIsSubmitting(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 800));

      const newParticipantList: any[] = [];

      validParticipants.forEach(p => {
        const clientId = p.id;
        addClient({
          id: clientId,
          mother_name: p.name,
          email: p.email,
          phone: p.phone,
          child_age: p.child_age,
          status: 'Class Attendee',
        });
        newParticipantList.push({ clientId, attended: false });
      });

      if (isCreatingClass) {
        finalClassId = Date.now().toString() + "_class";
        addClass({
          id: finalClassId,
          name: newClassData.name,
          date: newClassData.date,
          time: newClassData.time,
          class_type: newClassData.class_type,
          location: newClassData.location,
          participants: newParticipantList.length,
          participantList: newParticipantList,
          notes: newClassData.class_type === 'Physical' ? `Location: ${newClassData.location}` : ""
        });
      } else {
        const existingClass = classes.find(c => c.id === finalClassId);
        if (existingClass) {
          updateClass(finalClassId, { 
            participants: (existingClass.participants || 0) + newParticipantList.length,
            participantList: [...(existingClass.participantList || []), ...newParticipantList]
          });
        }
      }

      navigate('/classes');
    } catch (error) {
      console.error("Failed to save class:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (registrationType === 'class') return; // Handled by handleSaveClass

    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const clientId = Date.now().toString();
      
      addClient({
        ...formData,
        id: clientId,
        father_name: '', // Optional field
        baby_dob: '', // Optional field
      });
      
      // Automatically create a session for the registered service
      addSession({
        client_id: clientId,
        date: formData.booking_date || new Date().toISOString().split('T')[0], // Default to today if not provided
        time: formData.booking_time || "10:00", // Default time if not provided
        type: formData.service_type, // Use the selected service type
        status: "Scheduled",
        reminder_enabled: true,
        reminder_date: new Date().toISOString().split('T')[0],
        reminder_time: "08:00",
        reminder_note: "Hi ibu 😊 ini reminder untuk sesi CuddleHub anda. Jumpa nanti ya ❤️",
        reminder_status: "Pending"
      });
      
      // Navigate back to clients list after successful submission
      navigate('/clients');
    } catch (error) {
      console.error("Failed to add client:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigate(-1)}
            className="rounded-full h-10 w-10 bg-white border border-stone-200 hover:bg-stone-100 text-stone-600 shadow-sm"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-stone-800 tracking-tight">Add New Client</h1>
            <p className="text-stone-500 mt-1">Register a new mother or father into CuddleHub.</p>
          </div>
        </div>
        <div className="flex bg-stone-100 p-1 rounded-xl w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setRegistrationType('consultation')}
            className={`flex-1 sm:flex-none px-6 py-2.5 text-sm font-semibold rounded-lg transition-all ${registrationType === 'consultation' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-700'}`}
          >
            Consultation
          </button>
          <button
            type="button"
            onClick={() => setRegistrationType('class')}
            className={`flex-1 sm:flex-none px-6 py-2.5 text-sm font-semibold rounded-lg transition-all ${registrationType === 'class' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-700'}`}
          >
            Class / Event
          </button>
        </div>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="space-y-8">
        {registrationType === 'consultation' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Personal Information */}
            <div className="lg:col-span-5 space-y-8">
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200/60 shadow-sm h-full">
                <h3 className="text-lg font-bold text-stone-800 mb-6 flex items-center gap-3 border-b border-stone-100 pb-4">
                  <span className="bg-rose-100 text-rose-600 p-2 rounded-xl">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  </span>
                  Personal Information
                </h3>
                <div className="space-y-6">
                  <div className="space-y-3">
                    <Label htmlFor="mother_name" className="text-sm font-semibold text-stone-700">Parent Name <span className="text-rose-500">*</span></Label>
                    <Input 
                      id="mother_name" 
                      name="mother_name"
                      placeholder="e.g. Siti Aminah" 
                      required={registrationType === 'consultation'}
                      value={formData.mother_name}
                      onChange={handleInputChange}
                      className="border-stone-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-xl h-12 bg-stone-50/50 focus:bg-white transition-colors"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="baby_name" className="text-sm font-semibold text-stone-700">Baby Name</Label>
                    <Input 
                      id="baby_name" 
                      name="baby_name"
                      placeholder="e.g. Adam" 
                      value={formData.baby_name}
                      onChange={handleInputChange}
                      className="border-stone-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-xl h-12 bg-stone-50/50 focus:bg-white transition-colors"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="phone" className="text-sm font-semibold text-stone-700">Phone Number <span className="text-rose-500">*</span></Label>
                    <Input 
                      id="phone" 
                      name="phone"
                      placeholder="e.g. +60123456789" 
                      required={registrationType === 'consultation'}
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="border-stone-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-xl h-12 bg-stone-50/50 focus:bg-white transition-colors"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="email" className="text-sm font-semibold text-stone-700">Email <span className="text-rose-500">*</span></Label>
                    <Input 
                      id="email" 
                      name="email"
                      type="email"
                      placeholder="e.g. siti@example.com" 
                      required={registrationType === 'consultation'}
                      value={formData.email}
                      onChange={handleInputChange}
                      className="border-stone-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-xl h-12 bg-stone-50/50 focus:bg-white transition-colors"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="edd_date" className="text-sm font-semibold text-stone-700">EDD <span className="text-rose-500">*</span></Label>
                    <Input 
                      id="edd_date" 
                      name="edd_date"
                      type="date"
                      required={registrationType === 'consultation'}
                      value={formData.edd_date}
                      onChange={handleInputChange}
                      className="border-stone-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-xl h-12 bg-stone-50/50 focus:bg-white transition-colors"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Consultation Details & Service Configuration */}
            <div className="lg:col-span-7 space-y-8">
              {/* Consultation Details Section */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200/60 shadow-sm">
                <h3 className="text-lg font-bold text-stone-800 mb-6 flex items-center gap-3 border-b border-stone-100 pb-4">
                  <span className="bg-rose-100 text-rose-600 p-2 rounded-xl">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                  </span>
                  Consultation Details
                </h3>
                <div className="space-y-6">
                  <div className="space-y-3">
                    <Label htmlFor="address" className="text-sm font-semibold text-stone-700">Home Visit Address <span className="text-rose-500">*</span></Label>
                    <Input 
                      id="address" 
                      name="address"
                      placeholder="Full address for home consultation" 
                      required={registrationType === 'consultation'}
                      value={formData.address}
                      onChange={handleInputChange}
                      className="border-stone-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-xl h-12 bg-stone-50/50 focus:bg-white transition-colors"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="issue" className="text-sm font-semibold text-stone-700">Issue / Concern <span className="text-rose-500">*</span></Label>
                    <Textarea 
                      id="issue" 
                      name="issue"
                      placeholder="Describe the main concerns or issues..." 
                      required={registrationType === 'consultation'}
                      value={formData.issue}
                      onChange={handleInputChange}
                      className="border-stone-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-xl min-h-[120px] bg-stone-50/50 focus:bg-white transition-colors resize-y"
                    />
                  </div>
                </div>
              </div>

              {/* Booking Details Section */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200/60 shadow-sm">
                <h3 className="text-lg font-bold text-stone-800 mb-6 flex items-center gap-3 border-b border-stone-100 pb-4">
                  <span className="bg-rose-100 text-rose-600 p-2 rounded-xl">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
                  </span>
                  Booking Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <Label htmlFor="booking_date" className="text-sm font-semibold text-stone-700">Booking Date <span className="text-rose-500">*</span></Label>
                    <Input 
                      id="booking_date" 
                      name="booking_date"
                      type="date"
                      required={registrationType === 'consultation'}
                      value={formData.booking_date}
                      onChange={handleInputChange}
                      className="border-stone-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-xl h-12 bg-stone-50/50 focus:bg-white transition-colors"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="booking_time" className="text-sm font-semibold text-stone-700">Booking Time <span className="text-rose-500">*</span></Label>
                    <Input 
                      id="booking_time" 
                      name="booking_time"
                      type="time"
                      required={registrationType === 'consultation'}
                      value={formData.booking_time}
                      onChange={handleInputChange}
                      className="border-stone-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-xl h-12 bg-stone-50/50 focus:bg-white transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Service Configuration Section */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200/60 shadow-sm">
                <h3 className="text-lg font-bold text-stone-800 mb-6 flex items-center gap-3 border-b border-stone-100 pb-4">
                  <span className="bg-rose-100 text-rose-600 p-2 rounded-xl">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                  </span>
                  Service Configuration
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <Label htmlFor="service_type" className="text-sm font-semibold text-stone-700">Service Type <span className="text-rose-500">*</span></Label>
                    <select
                      id="service_type"
                      name="service_type"
                      value={formData.service_type}
                      onChange={handleInputChange}
                      className="w-full h-12 rounded-xl border border-stone-200 bg-stone-50/50 focus:bg-white px-4 py-2 text-sm focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
                    >
                      <option value="Consultation: How to Start Breastfeeding">Consultation: How to Start Breastfeeding</option>
                      <option value="Consultation: Newborn Crying and Sleep">Consultation: Newborn Crying and Sleep</option>
                      <option value="Consultation: Sleep Training (4 months to 6 years)">Consultation: Sleep Training (4 months to 6 years)</option>
                    </select>
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="status" className="text-sm font-semibold text-stone-700">Status <span className="text-rose-500">*</span></Label>
                    <select
                      id="status"
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="w-full h-12 rounded-xl border border-stone-200 bg-stone-50/50 focus:bg-white px-4 py-2 text-sm focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
                    >
                      <option value="Active">Active</option>
                      <option value="Completed">Completed</option>
                      <option value="On Hold">On Hold</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            {/* Class / Event Registration Section (Top) */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200/60 shadow-sm">
              <div className="flex items-center justify-between border-b border-stone-100 pb-4 mb-6">
                <h3 className="text-lg font-bold text-stone-800 flex items-center gap-3">
                  <span className="bg-rose-100 text-rose-600 p-2 rounded-xl">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                  </span>
                  Class / Event Registration
                </h3>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm"
                  onClick={() => setIsCreatingClass(!isCreatingClass)}
                  className="text-rose-600 border-rose-200 hover:bg-rose-50"
                >
                  {isCreatingClass ? 'Select Existing Class' : 'Create New Class'}
                </Button>
              </div>

              {isCreatingClass ? (
                <div className="space-y-6 animate-in fade-in slide-in-from-top-2">
                  <div className="space-y-3">
                    <Label htmlFor="new_class_name" className="text-sm font-semibold text-stone-700">Class Name <span className="text-rose-500">*</span></Label>
                    <Input 
                      id="new_class_name" 
                      name="name"
                      placeholder="e.g. Newborn Sleep Basics" 
                      required={isCreatingClass && registrationType === 'class'}
                      value={newClassData.name}
                      onChange={handleNewClassChange}
                      className="border-stone-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-xl h-12 bg-stone-50/50 focus:bg-white transition-colors"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div className="space-y-3">
                      <Label htmlFor="new_class_date" className="text-sm font-semibold text-stone-700">Date <span className="text-rose-500">*</span></Label>
                      <Input 
                        id="new_class_date" 
                        name="date"
                        type="date"
                        required={isCreatingClass && registrationType === 'class'}
                        value={newClassData.date}
                        onChange={handleNewClassChange}
                        className="border-stone-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-xl h-12 bg-stone-50/50 focus:bg-white transition-colors"
                      />
                    </div>
                    <div className="space-y-3">
                      <Label htmlFor="new_class_time" className="text-sm font-semibold text-stone-700">Time <span className="text-rose-500">*</span></Label>
                      <Input 
                        id="new_class_time" 
                        name="time"
                        type="time"
                        required={isCreatingClass && registrationType === 'class'}
                        value={newClassData.time}
                        onChange={handleNewClassChange}
                        className="border-stone-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-xl h-12 bg-stone-50/50 focus:bg-white transition-colors"
                      />
                    </div>
                    <div className="space-y-3">
                      <Label htmlFor="new_class_type" className="text-sm font-semibold text-stone-700">Type <span className="text-rose-500">*</span></Label>
                      <select
                        id="new_class_type"
                        name="class_type"
                        value={newClassData.class_type}
                        onChange={handleNewClassChange}
                        className="w-full h-12 rounded-xl border border-stone-200 bg-stone-50/50 focus:bg-white px-4 py-2 text-sm focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-colors"
                      >
                        <option value="Online">Online</option>
                        <option value="In-person">In-person</option>
                        <option value="Physical">Physical</option>
                      </select>
                    </div>
                  </div>
                  {newClassData.class_type === 'Physical' && (
                    <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
                      <Label htmlFor="new_class_location" className="text-sm font-semibold text-stone-700">Location <span className="text-rose-500">*</span></Label>
                      <Input 
                        id="new_class_location" 
                        name="location"
                        placeholder="e.g. CuddleHub Studio, Level 2" 
                        required={isCreatingClass && newClassData.class_type === 'Physical' && registrationType === 'class'}
                        value={newClassData.location}
                        onChange={handleNewClassChange}
                        className="border-stone-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-xl h-12 bg-stone-50/50 focus:bg-white transition-colors"
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
                  <Label htmlFor="selected_class_id" className="text-sm font-semibold text-stone-700">Select Class <span className="text-rose-500">*</span></Label>
                  <select
                    id="selected_class_id"
                    name="selected_class_id"
                    value={selectedClassId}
                    onChange={(e) => setSelectedClassId(e.target.value)}
                    required={!isCreatingClass && registrationType === 'class'}
                    className="w-full h-12 rounded-xl border border-stone-200 bg-stone-50/50 focus:bg-white px-4 py-2 text-sm focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-colors"
                  >
                    <option value="">-- Select a Class --</option>
                    {classes.map(cls => (
                      <option key={cls.id} value={cls.id}>
                        {cls.name} ({cls.date} at {cls.time})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Personal Information Section (Bottom) */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200/60 shadow-sm">
              <h3 className="text-lg font-bold text-stone-800 mb-6 flex items-center gap-3 border-b border-stone-100 pb-4">
                <span className="bg-rose-100 text-rose-600 p-2 rounded-xl">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                </span>
                Personal Information
              </h3>
              
              <div className="space-y-6">
                {classParticipants.map((participant, index) => (
                  <div key={participant.id} className="relative bg-stone-50 p-4 rounded-2xl border border-stone-100">
                    {classParticipants.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveParticipantRow(participant.id)}
                        className="absolute -top-2 -right-2 bg-white border border-stone-200 text-stone-400 hover:text-rose-500 hover:border-rose-200 rounded-full p-1 shadow-sm transition-colors"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                      </button>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold text-stone-700">Name <span className="text-rose-500">*</span></Label>
                        <Input 
                          placeholder="e.g. Siti Aminah" 
                          value={participant.name}
                          onChange={(e) => handleParticipantChange(participant.id, 'name', e.target.value)}
                          className="border-stone-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-xl h-10 bg-white transition-colors text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold text-stone-700">Email <span className="text-rose-500">*</span></Label>
                        <Input 
                          type="email"
                          placeholder="e.g. siti@example.com" 
                          value={participant.email}
                          onChange={(e) => handleParticipantChange(participant.id, 'email', e.target.value)}
                          className="border-stone-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-xl h-10 bg-white transition-colors text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold text-stone-700">Child's Age <span className="text-rose-500">*</span></Label>
                        <Input 
                          placeholder="e.g. 6 months" 
                          value={participant.child_age}
                          onChange={(e) => handleParticipantChange(participant.id, 'child_age', e.target.value)}
                          className="border-stone-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-xl h-10 bg-white transition-colors text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold text-stone-700">Phone Number <span className="text-rose-500">*</span></Label>
                        <Input 
                          placeholder="e.g. +1 234 567 8900" 
                          value={participant.phone}
                          onChange={(e) => handleParticipantChange(participant.id, 'phone', e.target.value)}
                          className="border-stone-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-xl h-10 bg-white transition-colors text-sm"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex justify-start">
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={handleAddParticipantRow} 
                  className="text-rose-600 border-rose-200 hover:bg-rose-50 rounded-xl h-10 px-4 font-medium flex items-center gap-2"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
                  Add Participant
                </Button>
              </div>
            </div>
          </div>
        )}
        
        {/* Actions */}
        {registrationType === 'consultation' ? (
          <div className="flex items-center justify-end gap-4 pt-4">
            <Button 
              type="button" 
              variant="ghost" 
              onClick={() => navigate(-1)}
              className="rounded-xl h-12 px-6 font-semibold text-stone-600 hover:text-stone-900 hover:bg-stone-200/50"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isSubmitting}
              className="bg-rose-500 hover:bg-rose-600 text-white rounded-xl h-12 px-8 shadow-md hover:shadow-lg transition-all font-semibold"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Client"
              )}
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-end gap-4 pt-4">
            <Button 
              type="button" 
              variant="ghost" 
              onClick={() => navigate(-1)}
              className="rounded-xl h-12 px-6 font-semibold text-stone-600 hover:text-stone-900 hover:bg-stone-200/50"
            >
              Cancel
            </Button>
            <Button 
              type="button" 
              onClick={handleSaveClass}
              disabled={isSubmitting}
              className="bg-rose-500 hover:bg-rose-600 text-white rounded-xl h-12 px-8 shadow-md hover:shadow-lg transition-all font-semibold"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Class"
              )}
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}
