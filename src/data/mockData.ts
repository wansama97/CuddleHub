export const initialClients = [
  {
    id: "1",
    mother_name: "Sarah Ahmad",
    baby_name: "Aisha",
    baby_age: "3 months",
    phone: "+60123456789",
    email: "sarah@example.com",
    address: "No 12, Jalan Ampang, KL",
    edd_date: "2024-05-20",
    issue: "Frequent night waking",
    service_type: "Konsultasi Tangisan dan tidur bayi newborn",
    status: "Active",
    notes: "Baby wakes up every 2 hours."
  },
  {
    id: "2",
    mother_name: "Nurul Huda",
    baby_name: "Adam",
    baby_age: "1 month",
    phone: "+60198765432",
    email: "nurul@example.com",
    address: "Lot 45, Taman Melawati, Selangor",
    edd_date: "2024-06-15",
    issue: "Latch issues",
    service_type: "Konsultasi Bagaimana Memulakan Penyusuan",
    status: "Active",
    notes: "Pain during latching."
  },
  {
    id: "3",
    mother_name: "Emily Chen",
    baby_name: "Leo",
    baby_age: "6 months",
    phone: "+60112233445",
    email: "emily@example.com",
    address: "A-10-3, Mont Kiara, KL",
    edd_date: "2024-04-10",
    issue: "Short naps",
    service_type: "Konsultasi sleep training 4 bulan ke 6 tahun",
    status: "Completed",
    notes: "Naps are only 30 mins."
  }
];

export const initialSessions = [
  {
    id: "1",
    client_id: "1",
    date: new Date().toISOString().split('T')[0],
    time: "10:00",
    type: "Initial Consultation",
    status: "Scheduled",
    reminder_enabled: true,
    reminder_date: new Date().toISOString().split('T')[0],
    reminder_time: "08:00",
    reminder_note: "Send WhatsApp reminder",
    reminder_status: "Pending"
  },
  {
    id: "2",
    client_id: "2",
    date: new Date().toISOString().split('T')[0],
    time: "14:00",
    type: "Follow-up",
    status: "Completed",
    reminder_enabled: false,
    reminder_date: "",
    reminder_time: "",
    reminder_note: "",
    reminder_status: "Sent"
  }
];

export const initialReports = [
  {
    id: "1",
    client_id: "2",
    date: "2023-10-25",
    summary: "Improved latching technique.",
    recommendation: "Continue laid-back breastfeeding position.",
    progress: "Good",
    consultant_notes: "Mother is more confident."
  }
];

export const initialFollowUps = [
  {
    id: "1",
    client_id: "1",
    session_id: "1",
    followup_date: new Date().toISOString().split('T')[0],
    followup_time: "10:00",
    status: "Pending",
    notes: "Check if night wakings reduced."
  }
];

export const initialClasses = [
  {
    id: "1",
    name: "Newborn Sleep Basics",
    date: "2023-11-05",
    time: "10:00",
    class_type: "Online",
    location: "Zoom Link",
    participants: 1,
    questions: ["Baby's Age", "Main Sleep Issue"],
    participantList: [{ clientId: "1", attended: true, answers: { "Baby's Age": "3 months", "Main Sleep Issue": "Frequent night waking" } }],
    notes: "Zoom link sent."
  },
  {
    id: "2",
    name: "Breastfeeding 101",
    date: "2023-11-12",
    time: "14:00",
    class_type: "Physical",
    location: "CuddleHub Studio, Level 2",
    participants: 2,
    questions: ["Baby's Age", "Current Feeding Method"],
    participantList: [
      { clientId: "1", attended: false, answers: { "Baby's Age": "3 months", "Current Feeding Method": "Mixed" } }, 
      { clientId: "2", attended: false, answers: { "Baby's Age": "1 month", "Current Feeding Method": "Direct Latch" } }
    ],
    notes: "Studio A."
  }
];

export const initialReminders = [
  {
    id: "1",
    client_id: "1",
    session_id: "1",
    reminder_date: new Date().toISOString().split('T')[0],
    reminder_time: "08:00",
    message: "Hi ibu 😊 ini reminder untuk sesi CuddleHub anda. Jumpa nanti ya ❤️",
    status: "Pending"
  }
];
