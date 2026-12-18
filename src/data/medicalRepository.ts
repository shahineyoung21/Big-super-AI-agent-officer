import type {
  Appointment,
  ChatMessage,
  Doctor,
  Medication,
  VitalLog,
} from "../types/medical";

export const INITIAL_DOCTORS: Doctor[] = [
  {
    id: "1",
    name: "Dr. Sarah Jenkins, M.D.",
    specialty: "Cardiologist",
    rating: 4.9,
    reviewsCount: 128,
    hospital: "City General Hospital",
    experienceYears: 12,
    imageUrl: "/src/assets/images/doctor_sarah_jenkins_1797589227639.jpg",
  },
  {
    id: "2",
    name: "Dr. Michael Chen, Ph.D.",
    specialty: "Neurologist",
    rating: 4.8,
    reviewsCount: 94,
    hospital: "Metro Health Center",
    experienceYears: 15,
    imageUrl: "/src/assets/images/doctor_michael_chen_1797589227576.jpg",
  },
  {
    id: "3",
    name: "Dr. Emily Rodriguez",
    specialty: "Dermatologist",
    rating: 4.7,
    reviewsCount: 110,
    hospital: "Aura Skin & Allergy Clinic",
    experienceYears: 8,
    imageUrl: "/src/assets/images/doctor_emily_rodriguez_1797589227934.jpg",
  },
  {
    id: "4",
    name: "Dr. Robert Vance, M.D.",
    specialty: "Pediatrician",
    rating: 4.9,
    reviewsCount: 215,
    hospital: "Children's Care Hospital",
    experienceYears: 14,
    imageUrl: "/src/assets/images/doctor_robert_vance_1797589228712.jpg",
  },
  {
    id: "5",
    name: "Dr. Lisa Wong",
    specialty: "General Practitioner",
    rating: 4.6,
    reviewsCount: 88,
    hospital: "Wellness Family Practice",
    experienceYears: 10,
    imageUrl: "/src/assets/images/doctor_lisa_wong_1797589228159.jpg",
  },
];

export const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: "1",
    doctorId: "1",
    doctorName: "Dr. Sarah Jenkins, M.D.",
    specialty: "Cardiologist",
    date: "Dec 15, 2026",
    time: "10:30 AM",
    status: "Upcoming",
    type: "In-Person",
  },
  {
    id: "2",
    doctorId: "3",
    doctorName: "Dr. Emily Rodriguez",
    specialty: "Dermatologist",
    date: "Dec 18, 2026",
    time: "02:00 PM",
    status: "Upcoming",
    type: "Video Call",
  },
];

export const INITIAL_VITALS: VitalLog[] = [
  {
    id: "1",
    title: "Blood Pressure",
    value: "120/80",
    unit: "mmHg",
    status: "Normal",
    date: "Today, 08:30 AM",
  },
  {
    id: "2",
    title: "Heart Rate",
    value: "72",
    unit: "bpm",
    status: "Normal",
    date: "Today, 08:30 AM",
  },
  {
    id: "3",
    title: "Blood Glucose",
    value: "98",
    unit: "mg/dL",
    status: "Optimal",
    date: "Yesterday, 07:45 AM",
  },
  {
    id: "4",
    title: "Body Weight",
    value: "68.5",
    unit: "kg",
    status: "Stable",
    date: "3 days ago",
  },
];

export const INITIAL_MEDICATIONS: Medication[] = [
  {
    id: "1",
    name: "Vitamin D3",
    dosage: "1000 IU",
    frequency: "Daily",
    timeOfDay: "Morning",
    active: true,
  },
  {
    id: "2",
    name: "Omega-3 Fish Oil",
    dosage: "500 mg",
    frequency: "Twice Daily",
    timeOfDay: "Morning & Evening",
    active: true,
  },
  {
    id: "3",
    name: "Aspirin",
    dosage: "81 mg",
    frequency: "Daily",
    timeOfDay: "Afternoon",
    active: false,
  },
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: "1",
    sender: "ai",
    text: "Hello! I am your MediCare AI Assistant. How can I help with your health questions or symptoms today?",
    timestamp: Date.now(),
  },
];

export const PATIENT_PROFILE = {
  name: "Alex Johnson",
  email: "alex.johnson@example.com",
  bloodGroup: "O Positive (O+)",
  allergies: "Penicillin, Peanuts",
  emergencyContact: "Jane Johnson (+1 555-0192)",
};
