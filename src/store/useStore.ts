import { create } from 'zustand';
import { supabase, hasSupabaseKeys } from '../lib/supabase';

// Helper to check if supabase is configured
const isSupabaseConfigured = () => hasSupabaseKeys;

interface ReminderSettings {
  enabledByDefault: boolean;
  defaultTime: string;
  templates: {
    session: string;
    class: string;
    followUp: string;
  };
}

interface StoreState {
  clients: any[];
  sessions: any[];
  reports: any[];
  followUps: any[];
  classes: any[];
  reminders: any[];
  notifications: any[];
  reminderSettings: ReminderSettings;
  addClient: (client: any) => void;
  updateClient: (id: string, client: any) => void;
  deleteClient: (id: string) => void;
  addSession: (session: any) => void;
  addReport: (report: any) => void;
  addFollowUp: (followUp: any) => void;
  addClass: (cls: any) => void;
  updateClass: (id: string, cls: any) => void;
  deleteClass: (id: string) => void;
  completeClass: (id: string) => void;
  toggleAttendance: (classId: string, clientId: string) => void;
  addReminder: (reminder: any) => void;
  updateReminderSettings: (settings: Partial<ReminderSettings>) => void;
  addNotification: (notification: any) => void;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  isAuthenticated: boolean;
  user: any | null;
  login: (user?: any) => void;
  logout: () => void;
}

export const useStore = create<StoreState>((set) => ({
  clients: [],
  sessions: [],
  reports: [],
  followUps: [],
  classes: [],
  reminders: [],
  notifications: [],
  reminderSettings: {
    enabledByDefault: true,
    defaultTime: "24h",
    templates: {
      session: "Hi ibu 😊 ini reminder sesi CuddleHub anda. Jumpa nanti ya ❤️",
      class: "Hi ibu 😊 ini reminder kelas CuddleHub anda. Jangan lupa bawa barang keperluan ya ❤️",
      followUp: "Hi ibu 😊 macam mana keadaan baby hari ni? Boleh kongsikan perkembangan dengan kami ❤️",
    }
  },
  
  addClient: async (client) => {
    const newClient = { ...client, id: client.id || Date.now().toString() };
    set((state) => ({ clients: [...state.clients, newClient] }));
    
    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from('clients').insert([newClient]);
        if (error) console.error("Supabase Error saving client:", error);
      } catch (err) {
        console.error("Supabase exception:", err);
      }
    }
  },
  
  updateClient: async (id, updatedClient) => {
    set((state) => ({ clients: state.clients.map(c => c.id === id ? { ...c, ...updatedClient } : c) }));
    
    if (isSupabaseConfigured()) {
      try {
        // Only update the properties that were changed
        const { error } = await supabase.from('clients').update(updatedClient).eq('id', id);
        if (error) console.error("Supabase Error updating client:", error);
      } catch (err) {
        console.error("Supabase exception:", err);
      }
    }
  },

  deleteClient: async (id) => {
    set((state) => ({
      clients: state.clients.filter(c => c.id !== id),
      sessions: state.sessions.filter(s => s.client_id !== id),
      reports: state.reports.filter(r => r.client_id !== id),
      followUps: state.followUps.filter(f => f.client_id !== id)
    }));
    
    if (isSupabaseConfigured()) {
      try {
        // Delete related dependent data from Supabase first
        const { error: sessionError } = await supabase.from('sessions').delete().eq('client_id', id);
        if (sessionError) console.error("Supabase Error deleting sessions:", sessionError);

        const { error } = await supabase.from('clients').delete().eq('id', id);
        if (error) console.error("Supabase Error deleting client:", error);
      } catch (err) {
        console.error("Supabase exception:", err);
      }
    }
  },
  addSession: (session) => set((state) => ({ sessions: [...state.sessions, { ...session, id: session.id || Date.now().toString() }] })),
  addReport: (report) => set((state) => ({ reports: [...state.reports, { ...report, id: Date.now().toString() }] })),
  addFollowUp: (followUp) => set((state) => ({ followUps: [...state.followUps, { ...followUp, id: Date.now().toString() }] })),
  addClass: (cls) => set((state) => ({ classes: [...state.classes, { ...cls, id: cls.id || Date.now().toString(), status: 'Active' }] })),
  updateClass: (id, updatedCls) => set((state) => ({ classes: state.classes.map(c => c.id === id ? { ...c, ...updatedCls } : c) })),
  deleteClass: (id) => set((state) => ({ classes: state.classes.filter(c => c.id !== id) })),
  completeClass: (id) => set((state) => ({ classes: state.classes.map(c => c.id === id ? { ...c, status: 'Completed' } : c) })),
  toggleAttendance: (classId, clientId) => set((state) => ({
    classes: state.classes.map(c => {
      if (c.id === classId) {
        return {
          ...c,
          participantList: c.participantList?.map((p: any) => 
            p.clientId === clientId ? { ...p, attended: !p.attended } : p
          ) || []
        };
      }
      return c;
    })
  })),
  addReminder: (reminder) => set((state) => ({ reminders: [...state.reminders, { ...reminder, id: Date.now().toString() }] })),
  updateReminderSettings: (settings) => set((state) => ({ reminderSettings: { ...state.reminderSettings, ...settings } })),
  addNotification: (notification) => set((state) => ({ notifications: [{ ...notification, id: Date.now().toString(), read: false }, ...state.notifications] })),
  markNotificationAsRead: (id) => set((state) => ({ notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n) })),
  markAllNotificationsAsRead: () => set((state) => ({ notifications: state.notifications.map(n => ({ ...n, read: true })) })),
  isAuthenticated: false,
  user: null,
  login: (user) => set({ isAuthenticated: true, user: user || null }),
  logout: () => set({ isAuthenticated: false, user: null }),
}));
