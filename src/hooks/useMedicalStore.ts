import { useCallback, useEffect, useState } from "react";
import {
  INITIAL_APPOINTMENTS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_DOCTORS,
  INITIAL_MEDICATIONS,
  INITIAL_VITALS,
} from "../data/medicalRepository";
import type {
  Appointment,
  ChatMessage,
  ConsultationType,
  Doctor,
  Medication,
  Screen,
  VitalLog,
} from "../types/medical";

const STORAGE_KEYS = {
  appointments: "medicare_appointments_v1",
  vitals: "medicare_vitals_v1",
  medications: "medicare_medications_v1",
  chatMessages: "medicare_chat_v1",
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID().slice(0, 8);
  }
  return Math.random().toString(36).slice(2, 10);
}

function buildAiResponse(prompt: string): string {
  const normalized = prompt.toLowerCase();
  if (normalized.includes("headache")) {
    return "For headaches, ensure you are well-hydrated, resting in a quiet room, and avoiding screen strain. If severe or persistent, please consult our neurologists like Dr. Michael Chen.";
  }
  if (normalized.includes("fever")) {
    return "A fever is the body's natural defense against infection. Rest, stay hydrated with electrolytes, and monitor your temperature. Consult a general practitioner if it exceeds 103°F.";
  }
  if (normalized.includes("heart") || normalized.includes("chest")) {
    return "Chest discomfort should always be evaluated promptly. Please consider booking an appointment with our cardiologist, Dr. Sarah Jenkins, or seek urgent care if accompanied by shortness of breath.";
  }
  return "Thank you for sharing. Based on your symptoms, I recommend maintaining a symptom log in your Vitals tracker and consulting one of our specialist doctors for personalized medical advice.";
}

export function useMedicalStore() {
  const [doctors] = useState<Doctor[]>(INITIAL_DOCTORS);
  const [appointments, setAppointments] = useState<Appointment[]>(() =>
    readStorage(STORAGE_KEYS.appointments, INITIAL_APPOINTMENTS)
  );
  const [vitals, setVitals] = useState<VitalLog[]>(() =>
    readStorage(STORAGE_KEYS.vitals, INITIAL_VITALS)
  );
  const [medications, setMedications] = useState<Medication[]>(() =>
    readStorage(STORAGE_KEYS.medications, INITIAL_MEDICATIONS)
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() =>
    readStorage(STORAGE_KEYS.chatMessages, INITIAL_CHAT_MESSAGES)
  );

  const [currentScreen, setCurrentScreen] = useState<Screen>("home");
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>("1");

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.appointments,
        JSON.stringify(appointments)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [appointments]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.vitals, JSON.stringify(vitals));
    } catch {
      // Ignore storage quota errors
    }
  }, [vitals]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.medications,
        JSON.stringify(medications)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [medications]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.chatMessages,
        JSON.stringify(chatMessages)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [chatMessages]);

  const navigateTo = useCallback((screen: Screen, doctorId?: string) => {
    setCurrentScreen(screen);
    if (doctorId) {
      setSelectedDoctorId(doctorId);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const bookAppointment = useCallback(
    (
      doctorId: string,
      doctorName: string,
      specialty: string,
      date: string,
      time: string,
      type: ConsultationType
    ) => {
      const newAppointment: Appointment = {
        id: generateId(),
        doctorId,
        doctorName,
        specialty,
        date,
        time,
        status: "Upcoming",
        type,
      };
      setAppointments((prev) => [newAppointment, ...prev]);
      setCurrentScreen("appointments");
    },
    []
  );

  const cancelAppointment = useCallback((id: string) => {
    setAppointments((prev) =>
      prev.map((appt) =>
        appt.id === id ? { ...appt, status: "Cancelled" } : appt
      )
    );
  }, []);

  const addVital = useCallback(
    (title: string, value: string, unit: string, status: string) => {
      const newVital: VitalLog = {
        id: generateId(),
        title,
        value,
        unit,
        status,
        date: "Just now",
      };
      setVitals((prev) => [newVital, ...prev]);
    },
    []
  );

  const addMedication = useCallback(
    (name: string, dosage: string, frequency: string, timeOfDay: string) => {
      const newMed: Medication = {
        id: generateId(),
        name,
        dosage,
        frequency,
        timeOfDay,
        active: true,
      };
      setMedications((prev) => [newMed, ...prev]);
    },
    []
  );

  const toggleMedication = useCallback((id: string) => {
    setMedications((prev) =>
      prev.map((med) => (med.id === id ? { ...med, active: !med.active } : med))
    );
  }, []);

  const sendAiMessage = useCallback((prompt: string) => {
    const trimmed = prompt.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: generateId(),
      sender: "user",
      text: trimmed,
      timestamp: Date.now(),
    };
    const aiMsg: ChatMessage = {
      id: generateId(),
      sender: "ai",
      text: buildAiResponse(trimmed),
      timestamp: Date.now() + 1,
    };

    setChatMessages((prev) => [...prev, userMsg, aiMsg]);
  }, []);

  return {
    doctors,
    appointments,
    vitals,
    medications,
    chatMessages,
    currentScreen,
    selectedDoctorId,
    navigateTo,
    bookAppointment,
    cancelAppointment,
    addVital,
    addMedication,
    toggleMedication,
    sendAiMessage,
  };
}
