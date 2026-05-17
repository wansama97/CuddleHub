import { useParams, useNavigate } from "react-router-dom";
import React, { useState, useEffect } from "react";
import { useStore } from "../store/useStore";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "../components/ui/dialog";
import { ArrowLeft, MessageCircle, Plus, Calendar, FileText, Clock, Bell, Edit, Trash2, X, Check, AlertTriangle } from "lucide-react";

export function ClientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { clients, sessions, reports, followUps, reminders, updateClient, deleteClient, addSession } = useStore();
  
  const [activeTab, setActiveTab] = useState("sessions");
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<any>({});
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isAddSessionOpen, setIsAddSessionOpen] = useState(false);
  const [newSessionData, setNewSessionData] = useState({
    type: "",
    date: "",
    time: "",
    notes: ""
  });

  const client = clients.find(c => c.id === id);
  const clientSessions = sessions.filter(s => s.client_id === id);
  const clientReports = reports.filter(r => r.client_id === id);
  const clientFollowUps = followUps.filter(f => f.client_id === id);
  const clientReminders = reminders.filter(r => r.client_id === id);

  useEffect(() => {
    if (client) {
      setEditData({ ...client });
    }
  }, [client]);

  if (!client) {
    return <div className="p-8 text-center text-stone-500">Client not found.</div>;
  }

  const handleWhatsApp = () => {
    window.open(`https://wa.me/${client.phone.replace(/[^0-9]/g, '')}`, '_blank');
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setEditData((prev: any) => ({ ...prev, [name]: value }));
  };

  const handleSaveEdit = () => {
    if (id) {
      updateClient(id, editData);
      setIsEditing(false);
    }
  };

  const handleCancelEdit = () => {
    setEditData({ ...client });
    setIsEditing(false);
  };

  const handleDeleteClient = () => {
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteClient = () => {
    if (id) {
      deleteClient(id);
      navigate("/clients");
    }
  };

  const handleAddSession = () => {
    if (id && newSessionData.type && newSessionData.date && newSessionData.time) {
      addSession({
        client_id: id,
        type: newSessionData.type,
        date: newSessionData.date,
        time: newSessionData.time,
        notes: newSessionData.notes,
        status: "Upcoming",
        reminder_enabled: true,
        reminder_status: "Pending"
      });
      setIsAddSessionOpen(false);
      setNewSessionData({ type: "", date: "", time: "", notes: "" });
    }
  };

  return (
    <div className="space-y-8 max-w-full">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/clients")} className="rounded-full hover:bg-stone-200">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">{client.parent_name || client.mother_name} & Baby {client.baby_name}</h1>
          <p className="text-stone-500 mt-1">Client Profile</p>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <Button variant="outline" className="gap-2 border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800" onClick={handleWhatsApp}>
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-1 border-stone-100 shadow-sm bg-white">
          <CardHeader className="pb-4 flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Profile Details</CardTitle>
            {!isEditing && (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={() => setIsEditing(true)} className="h-8 w-8 text-stone-500 hover:text-stone-900">
                  <Edit className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={handleDeleteClient} className="h-8 w-8 text-stone-500 hover:text-rose-600 hover:bg-rose-50">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            )}
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-2xl bg-rose-100 flex items-center justify-center text-rose-600 text-xl font-bold">
                {(client.parent_name || client.mother_name || " ").charAt(0)}{client.baby_name?.charAt(0) || ""}
              </div>
              <div>
                <h3 className="font-semibold text-stone-900">{client.parent_name || client.mother_name}</h3>
                <Badge variant={client.status === "Active" ? "success" : "default"} className="mt-1">
                  {client.status}
                </Badge>
              </div>
            </div>
            
            {isEditing ? (
              <div className="space-y-4 text-sm">
                <div className="space-y-2">
                  <Label>Parent Name</Label>
                  <Input name="mother_name" value={editData.mother_name || editData.parent_name || ''} onChange={handleEditChange} />
                </div>
                <div className="space-y-2">
                  <Label>Baby Name</Label>
                  <Input name="baby_name" value={editData.baby_name || ''} onChange={handleEditChange} />
                </div>
                <div className="space-y-2">
                  <Label>Baby Age</Label>
                  <Input name="baby_age" value={editData.baby_age || editData.child_age || ''} onChange={handleEditChange} />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input name="phone" value={editData.phone || ''} onChange={handleEditChange} />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input name="email" value={editData.email || ''} onChange={handleEditChange} />
                </div>
                <div className="space-y-2">
                  <Label>Address</Label>
                  <Input name="address" value={editData.address || ''} onChange={handleEditChange} />
                </div>
                <div className="space-y-2">
                  <Label>EDD</Label>
                  <Input name="edd" type="date" value={editData.edd || editData.edd_date || ''} onChange={handleEditChange} />
                </div>
                <div className="space-y-2">
                  <Label>Service</Label>
                  <Input name="service_type" value={editData.service_type || ''} onChange={handleEditChange} />
                </div>
                <div className="space-y-2">
                  <Label>Issue</Label>
                  <Textarea name="issue" value={editData.issue || ''} onChange={handleEditChange} />
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <select
                    name="status"
                    value={editData.status || 'Active'}
                    onChange={handleEditChange}
                    className="w-full h-10 rounded-md border border-stone-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                    <option value="On Hold">On Hold</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Textarea name="notes" value={editData.notes || ''} onChange={handleEditChange} />
                </div>
                <div className="flex items-center gap-2 pt-4">
                  <Button variant="outline" className="flex-1" onClick={handleCancelEdit}>
                    <X className="mr-2 h-4 w-4" /> Cancel
                  </Button>
                  <Button className="flex-1 bg-rose-500 hover:bg-rose-600 text-white" onClick={handleSaveEdit}>
                    <Check className="mr-2 h-4 w-4" /> Save
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid gap-4 text-sm">
                <div className="grid grid-cols-3 gap-2 border-b border-stone-50 pb-3">
                  <span className="text-stone-500">Baby Name</span>
                  <span className="col-span-2 font-medium text-stone-900">{client.baby_name || '-'}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 border-b border-stone-50 pb-3">
                  <span className="text-stone-500">Baby Age</span>
                  <span className="col-span-2 font-medium text-stone-900">{client.baby_age || client.child_age || '-'}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 border-b border-stone-50 pb-3">
                  <span className="text-stone-500">Phone</span>
                  <span className="col-span-2 font-medium text-stone-900">{client.phone || '-'}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 border-b border-stone-50 pb-3">
                  <span className="text-stone-500">Email</span>
                  <span className="col-span-2 font-medium text-stone-900">{client.email || '-'}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 border-b border-stone-50 pb-3">
                  <span className="text-stone-500">Address</span>
                  <span className="col-span-2 font-medium text-stone-900">{client.address || '-'}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 border-b border-stone-50 pb-3">
                  <span className="text-stone-500">EDD</span>
                  <span className="col-span-2 font-medium text-stone-900">{client.edd || client.edd_date || '-'}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 border-b border-stone-50 pb-3">
                  <span className="text-stone-500">Service</span>
                  <span className="col-span-2 font-medium text-stone-900">{client.service_type || '-'}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <span className="text-stone-500">Issue</span>
                  <span className="col-span-2 font-medium text-stone-900">{client.issue || '-'}</span>
                </div>
              </div>
            )}

            {!isEditing && client.notes && (
              <div className="rounded-xl bg-stone-50 p-4 border border-stone-100">
                <h4 className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2">Notes</h4>
                <p className="text-sm text-stone-700">{client.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="md:col-span-2 space-y-6">
          <Tabs className="w-full">
            <TabsList className="w-full justify-start bg-transparent p-0 border-b border-stone-200 rounded-none h-auto">
              <TabsTrigger 
                active={activeTab === "sessions"} 
                onClick={() => setActiveTab("sessions")}
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-rose-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-6 py-3"
              >
                <Calendar className="mr-2 h-4 w-4" /> Sessions ({clientSessions.length})
              </TabsTrigger>
              <TabsTrigger 
                active={activeTab === "reports"} 
                onClick={() => setActiveTab("reports")}
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-rose-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-6 py-3"
              >
                <FileText className="mr-2 h-4 w-4" /> Reports ({clientReports.length})
              </TabsTrigger>
            </TabsList>

            <div className="mt-6">
              <TabsContent active={activeTab === "sessions"}>
                <Card className="border-stone-100 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-lg">Session History</CardTitle>
                    <Button variant="outline" size="sm" className="gap-2" onClick={() => setIsAddSessionOpen(true)}>
                      <Plus className="h-4 w-4" /> Add Session
                    </Button>
                  </CardHeader>
                  <CardContent>
                    {clientSessions.length === 0 ? (
                      <div className="text-center py-8 text-stone-500 bg-stone-50 rounded-xl border border-dashed border-stone-200">No sessions recorded.</div>
                    ) : (
                      <div className="space-y-4">
                        {clientSessions.map(session => (
                          <div key={session.id} className="flex items-center justify-between p-4 rounded-xl border border-stone-100 bg-white hover:bg-stone-50 transition-colors">
                            <div className="flex items-center gap-4">
                              <div className="h-12 w-12 rounded-full bg-stone-100 flex items-center justify-center text-stone-600 font-medium">
                                {session.time}
                              </div>
                              <div>
                                <p className="font-medium text-stone-900">{session.date}</p>
                                <p className="text-sm text-stone-500">{session.type}</p>
                              </div>
                            </div>
                            <Badge variant={session.status === "Completed" ? "success" : "default"}>
                              {session.status}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent active={activeTab === "reports"}>
                <Card className="border-stone-100 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-lg">Consultation Reports</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {clientReports.length === 0 ? (
                      <div className="text-center py-8 text-stone-500 bg-stone-50 rounded-xl border border-dashed border-stone-200">No reports available.</div>
                    ) : (
                      <div className="space-y-4">
                        {clientReports.map(report => (
                          <div key={report.id} className="p-5 rounded-xl border border-stone-100 bg-white hover:bg-stone-50 transition-colors space-y-3">
                            <div className="flex items-center justify-between">
                              <p className="font-medium text-stone-900">{report.date}</p>
                              <Badge variant="secondary">{report.progress} Progress</Badge>
                            </div>
                            <div className="space-y-2 text-sm">
                              <div>
                                <span className="font-medium text-stone-700">Summary: </span>
                                <span className="text-stone-600">{report.summary}</span>
                              </div>
                              <div>
                                <span className="font-medium text-stone-700">Recommendation: </span>
                                <span className="text-stone-600">{report.recommendation}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="p-8 flex flex-col items-center justify-center text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 ring-8 ring-rose-50">
            <AlertTriangle className="h-8 w-8 text-rose-600" />
          </div>
          <h2 className="text-xl font-bold text-stone-900 mb-2 w-full text-center">Delete Client Profile</h2>
          <p className="text-stone-500 text-sm mb-8 w-full text-center">
            Are you sure you want to delete <strong>{client.parent_name || client.mother_name}</strong>? <br/>
            This action cannot be undone and will permanently remove all associated records.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 w-full">
            <Button variant="outline" className="w-full sm:w-32" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" className="w-full sm:w-32 bg-rose-600 hover:bg-rose-700 text-white" onClick={confirmDeleteClient}>
              Yes, Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddSessionOpen} onOpenChange={setIsAddSessionOpen}>
        <DialogContent className="sm:max-w-[550px] p-6">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-xl">Add New Session</DialogTitle>
            <DialogDescription className="text-stone-500 mt-1.5">
              Schedule the next session for <span className="font-medium text-stone-900">{client.parent_name || client.mother_name} & Baby {client.baby_name}</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-5">
            <div className="space-y-2">
              <Label className="text-stone-700">Session No.</Label>
              <div>
                <Badge variant="secondary" className="text-sm px-3 py-1 bg-stone-100 text-stone-700">
                  Session {clientSessions.length + 1}
                </Badge>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="type" className="text-stone-700">Session Name</Label>
              <Input 
                id="type" 
                placeholder="e.g. Follow-up Consultation" 
                className="w-full" 
                value={newSessionData.type}
                onChange={(e) => setNewSessionData({...newSessionData, type: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date" className="text-stone-700">Date</Label>
                <Input 
                  id="date" 
                  type="date" 
                  className="w-full" 
                  value={newSessionData.date}
                  onChange={(e) => setNewSessionData({...newSessionData, date: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="time" className="text-stone-700">Time</Label>
                <Input 
                  id="time" 
                  type="time" 
                  className="w-full" 
                  value={newSessionData.time}
                  onChange={(e) => setNewSessionData({...newSessionData, time: e.target.value})}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes" className="text-stone-700">Notes (Optional)</Label>
              <Textarea 
                id="notes" 
                placeholder="Add any specific notes or requirements for this session..." 
                className="w-full min-h-[100px] resize-none" 
                value={newSessionData.notes}
                onChange={(e) => setNewSessionData({...newSessionData, notes: e.target.value})}
              />
            </div>
          </div>
          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => setIsAddSessionOpen(false)}>Cancel</Button>
            <Button onClick={handleAddSession} className="bg-rose-500 hover:bg-rose-600 text-white">Save Session</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
