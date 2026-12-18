export type Screen =
  | "home"
  | "doctors"
  | "book"
  | "appointments"
  | "vitals"
  | "medications"
  | "ai"
  | "profile";

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  reviewsCount: number;
  hospital: string;
  experienceYears: number;
  imageUrl: string;
}

export type AppointmentStatus = "Upcoming" | "Completed" | "Cancelled";
export type ConsultationType = "In-Person" | "Video Call";

export interface Appointment {
  id: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  type: ConsultationType;
}

export interface VitalLog {
  id: string;
  title: string;
  value: string;
  unit: string;
  status: string;
  date: string;
}

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  timeOfDay: string;
  active: boolean;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: number;
}
