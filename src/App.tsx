import { TopBar } from "./components/TopBar";
import { useMedicalStore } from "./hooks/useMedicalStore";
import { AiAssistantScreen } from "./screens/AiAssistantScreen";
import { AppointmentsScreen } from "./screens/AppointmentsScreen";
import { BookAppointmentScreen } from "./screens/BookAppointmentScreen";
import { DoctorsScreen } from "./screens/DoctorsScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { MedicationsScreen } from "./screens/MedicationsScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { VitalsScreen } from "./screens/VitalsScreen";

export function App() {
  const {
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
  } = useMedicalStore();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <TopBar currentScreen={currentScreen} onNavigate={navigateTo} />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-6 pb-24 md:pb-12">
        {currentScreen === "home" && (
          <HomeScreen
            appointments={appointments}
            vitals={vitals}
            onNavigate={navigateTo}
          />
        )}

        {currentScreen === "doctors" && (
          <DoctorsScreen
            doctors={doctors}
            onBack={() => navigateTo("home")}
            onBook={(docId) => navigateTo("book", docId)}
          />
        )}

        {currentScreen === "book" && (
          <BookAppointmentScreen
            doctorId={selectedDoctorId}
            doctors={doctors}
            onBack={() => navigateTo("doctors")}
            onConfirm={bookAppointment}
          />
        )}

        {currentScreen === "appointments" && (
          <AppointmentsScreen
            appointments={appointments}
            onBack={() => navigateTo("home")}
            onCancel={cancelAppointment}
          />
        )}

        {currentScreen === "vitals" && (
          <VitalsScreen
            vitals={vitals}
            onBack={() => navigateTo("home")}
            onAddVital={addVital}
          />
        )}

        {currentScreen === "medications" && (
          <MedicationsScreen
            medications={medications}
            onBack={() => navigateTo("home")}
            onAddMedication={addMedication}
            onToggleMedication={toggleMedication}
          />
        )}

        {currentScreen === "ai" && (
          <AiAssistantScreen
            messages={chatMessages}
            onBack={() => navigateTo("home")}
            onSendMessage={sendAiMessage}
          />
        )}

        {currentScreen === "profile" && (
          <ProfileScreen onBack={() => navigateTo("home")} />
        )}
      </main>
    </div>
  );
}

export default App;
