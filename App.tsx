
import React, { useState, useCallback } from 'react';
import { UserRole, UserStatus } from './types';
import LoginScreen from './components/LoginScreen';
import RoleSelectionScreen from './components/RoleSelectionScreen';
import Header from './components/Header';
import PatientDashboard from './components/dashboards/PatientDashboard';
import HospitalDashboard from './components/dashboards/HospitalDashboard';
import AdminDashboard from './components/dashboards/AdminDashboard';
import InsuranceDashboard from './components/dashboards/InsuranceDashboard';
import { MOCK_PATIENTS_DATA, MOCK_ALERTS, MOCK_REMINDERS, MOCK_HOSPITALS_DATA, MOCK_INSURANCE_DATA } from './data';
import type { Patient, Alert, Vital, Reminder, Hospital, InsuranceProvider, TestReport, Prescription, ScanReport } from './types';


const App: React.FC = () => {
  const [currentUserRole, setCurrentUserRole] = useState<UserRole | null>(null);
  const [selectedRoleForLogin, setSelectedRoleForLogin] = useState<UserRole | null>(null);
  const [patients, setPatients] = useState<Patient[]>(MOCK_PATIENTS_DATA);
  const [hospitals, setHospitals] = useState<Hospital[]>(MOCK_HOSPITALS_DATA);
  const [insuranceProviders, setInsuranceProviders] = useState<InsuranceProvider[]>(MOCK_INSURANCE_DATA);
  const [loggedInPatient, setLoggedInPatient] = useState<Patient | null>(null);
  const [loggedInHospital, setLoggedInHospital] = useState<Hospital | null>(null);
  const [loggedInInsuranceProvider, setLoggedInInsuranceProvider] = useState<InsuranceProvider | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>(MOCK_ALERTS);
  const [reminders, setReminders] = useState<Reminder[]>(MOCK_REMINDERS);

  const handleRoleSelect = useCallback((role: UserRole) => {
    setSelectedRoleForLogin(role);
  }, []);

  const handleLogin = useCallback((role: UserRole, user?: Patient | Hospital | InsuranceProvider) => {
    setCurrentUserRole(role);
    if (role === UserRole.Patient && user && 'globalHealthId' in user) {
        setLoggedInPatient(user as Patient);
    } else if (role === UserRole.Hospital && user && 'email' in user) {
        setLoggedInHospital(user as Hospital);
    } else if (role === UserRole.Insurance && user && 'adminUsername' in user) {
        setLoggedInInsuranceProvider(user as InsuranceProvider);
    }
  }, []);

  const handleSignUp = useCallback((newPatient: Omit<Patient, 'status'>) => {
    const patientWithStatus: Patient = {
        ...newPatient,
        status: 'pending',
    };
    setPatients(prev => [...prev, patientWithStatus]);
    // Do not log in automatically, account is pending
  }, []);

  const handleHospitalSignUp = useCallback((newHospitalData: Omit<Hospital, 'id' | 'status'>) => {
    const newHospital: Hospital = {
      id: `hosp${Date.now()}`,
      status: 'pending',
      ...newHospitalData,
    };
    setHospitals(prev => [...prev, newHospital]);
    // Do not log in, account is pending
  }, []);

  const handleLogout = useCallback(() => {
    setCurrentUserRole(null);
    setSelectedRoleForLogin(null);
    setLoggedInPatient(null);
    setLoggedInHospital(null);
    setLoggedInInsuranceProvider(null);
  }, []);

  const handleBackToRoleSelection = useCallback(() => {
    setSelectedRoleForLogin(null);
  }, []);
  
  const handleAddReminder = useCallback((newReminderData: Omit<Reminder, 'id'>) => {
    const newReminder: Reminder = {
      id: `rem${Date.now()}`,
      ...newReminderData,
    };
    setReminders(prevReminders => [newReminder, ...prevReminders].sort((a,b) => new Date(a.due).getTime() - new Date(b.due).getTime()));
  }, []);

  const handleRemoveReminder = useCallback((reminderId: string) => {
    setReminders(prevReminders => prevReminders.filter(r => r.id !== reminderId));
  }, []);

  const handleUserStatusChange = useCallback((id: string, userType: 'patient' | 'hospital' | 'insurance', newStatus: UserStatus) => {
      if (userType === 'patient') {
          setPatients(prev => prev.map(p => p.globalHealthId === id ? { ...p, status: newStatus } : p));
      } else if (userType === 'hospital') {
          setHospitals(prev => prev.map(h => h.id === id ? { ...h, status: newStatus } : h));
      } else if (userType === 'insurance') {
          setInsuranceProviders(prev => prev.map(i => i.id === id ? { ...i, status: newStatus } : i));
      }
  }, []);
  
  const handleAddPatient = useCallback((newPatient: Patient) => {
    setPatients(prev => [...prev, newPatient]);
  }, []);
  
  const handleClaimStatusUpdate = useCallback((
    patientId: string, 
    recordId: string, 
    recordType: 'testReports' | 'prescriptions' | 'scanReports', 
    newStatus: 'Approved' | 'Rejected'
  ) => {
     setPatients(prevPatients => prevPatients.map(p => {
        if (p.globalHealthId === patientId) {
            const updatedRecords = { ...p.records };
            const recordsToUpdate = [...updatedRecords[recordType]] as (TestReport[] | Prescription[] | ScanReport[]);
            
            const recordIndex = recordsToUpdate.findIndex(r => r.id === recordId);
            if (recordIndex > -1) {
                (recordsToUpdate[recordIndex] as any).claimStatus = newStatus;
                updatedRecords[recordType] = recordsToUpdate as any;
            }
            
            return { ...p, records: updatedRecords };
        }
        return p;
     }));
  }, []);

  const handleRecordUpdate = useCallback((patientId: string, newRecord: any, recordType: keyof Patient['records']) => {
    setPatients(prevPatients => prevPatients.map(p => {
      if (p.globalHealthId === patientId) {
        let updatedRecords;

        if (recordType === 'vitals') {
            const newVital = newRecord as Vital;
            const previousVital = p.records.vitals.find(v => v.type === newVital.type);
            
            // Generate informational alert on vital change
            if (previousVital && previousVital.value !== newVital.value) {
                let message = '';
                let valueChanged = false;

                if (newVital.type === 'Blood Pressure') {
                    const [latestSystolic] = newVital.value.split('/').map(Number);
                    const [prevSystolic] = previousVital.value.split('/').map(Number);
                    if (latestSystolic > prevSystolic) {
                        message = `Blood pressure for ${p.name} increased to ${newVital.value} ${newVital.unit}.`;
                        valueChanged = true;
                    } else if (latestSystolic < prevSystolic) {
                        message = `Blood pressure for ${p.name} decreased to ${newVital.value} ${newVital.unit}.`;
                        valueChanged = true;
                    }
                } else {
                    const latestValue = parseFloat(newVital.value);
                    const prevValue = parseFloat(previousVital.value);
                    if (latestValue > prevValue) {
                        message = `${newVital.type} for ${p.name} increased to ${newVital.value} ${newVital.unit}.`;
                        valueChanged = true;
                    } else if (latestValue < prevValue) {
                        message = `${newVital.type} for ${p.name} decreased to ${newVital.value} ${newVital.unit}.`;
                        valueChanged = true;
                    }
                }

                if (valueChanged) {
                    setAlerts(prevAlerts => [
                      { id: `alert${Date.now()}`, message, timestamp: new Date().toISOString(), type: 'info' },
                      ...prevAlerts
                    ]);
                }
            }
            
            // Generate a WARNING alert for high blood pressure
            if (newVital.type === 'Blood Pressure') {
                const [systolic] = newVital.value.split('/').map(Number);
                if (systolic > 140) {
                    setAlerts(prevAlerts => [
                      { id: `alert${Date.now()}_warning`, message: `High blood pressure detected for patient ${p.name} (${newVital.value} ${newVital.unit}).`, timestamp: new Date().toISOString(), type: 'warning' },
                      ...prevAlerts
                    ]);
                }
            }

            const otherVitals = p.records.vitals.filter(v => v.type !== newVital.type);
            const newVitalsArray = [newVital, ...otherVitals];
            
            updatedRecords = {
                ...p.records,
                vitals: newVitalsArray,
            };
        } else {
             // Add a default 'Pending' claim status to new records that are claimable
            if (['testReports', 'prescriptions', 'scanReports'].includes(recordType)) {
                newRecord.claimStatus = 'Pending';
            }
            
            updatedRecords = {
                ...p.records,
                [recordType]: [newRecord, ...p.records[recordType]]
            };
        }

        return { ...p, records: updatedRecords };
      }
      return p;
    }));
  }, []);


  const renderDashboard = () => {
    switch (currentUserRole) {
      case UserRole.Patient:
        if (!loggedInPatient) return <div>Error: Patient not found. Please log out and try again.</div>
        return <PatientDashboard 
                  patient={loggedInPatient} 
                  alerts={alerts} 
                  reminders={reminders} 
                  onAddReminder={handleAddReminder}
                  onRemoveReminder={handleRemoveReminder}
                />;
      case UserRole.Hospital:
        if (!loggedInHospital) return <div>Error: Hospital not found. Please log out and try again.</div>;
        return <HospitalDashboard 
                    patients={patients} 
                    onRecordUpdate={handleRecordUpdate}
                    hospital={loggedInHospital}
                    onAddPatient={handleAddPatient}
                />;
      case UserRole.Admin:
        return <AdminDashboard 
                    patients={patients} 
                    hospitals={hospitals} 
                    onUserStatusChange={handleUserStatusChange} 
                />;
      case UserRole.Insurance:
        return <InsuranceDashboard
                    patients={patients}
                    onClaimStatusUpdate={handleClaimStatusUpdate}
                    insuranceProvider={loggedInInsuranceProvider!}
                />;
      default:
        return null;
    }
  };

  if (!currentUserRole) {
    if (!selectedRoleForLogin) {
      return <RoleSelectionScreen onSelectRole={handleRoleSelect} />;
    }
    return <LoginScreen 
              onLogin={handleLogin}
              onSignUp={handleSignUp}
              onHospitalSignUp={handleHospitalSignUp}
              selectedRole={selectedRoleForLogin} 
              onBack={handleBackToRoleSelection}
              patients={patients}
              hospitals={hospitals}
              insuranceProviders={insuranceProviders}
           />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <Header userRole={currentUserRole} onLogout={handleLogout} />
      <main className="p-4 sm:p-6 lg:p-8">
        {renderDashboard()}
      </main>
    </div>
  );
};

export default App;