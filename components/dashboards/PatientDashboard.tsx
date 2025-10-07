
import React, { useState, useMemo } from 'react';
import type { Patient, Alert, Vital, TestReport, Prescription, ScanReport, Reminder } from '../../types';
import { IconQrCode, IconBell, IconHeartbeat, IconFileText, IconPill, IconScan, IconDownload, IconShare, IconCalendar, IconTrendingUp, IconPlus, IconX, IconShield } from '../Icons';
import VitalsChart from '../VitalsChart';
import ShareRecordModal from '../ShareRecordModal';
import AddReminderModal from '../AddReminderModal';

interface PatientDashboardProps {
  patient: Patient;
  alerts: Alert[];
  reminders: Reminder[];
  onAddReminder: (newReminder: Omit<Reminder, 'id'>) => void;
  onRemoveReminder: (reminderId: string) => void;
}

const PatientDashboard: React.FC<PatientDashboardProps> = ({ patient, alerts, reminders, onAddReminder, onRemoveReminder }) => {
  const { name, globalHealthId, dob, bloodType, records, insurance } = patient;
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isAddReminderModalOpen, setIsAddReminderModalOpen] = useState(false);

  const notifications = useMemo(() => {
    const reminderAlerts = reminders.map(reminder => ({
      id: `reminder-${reminder.id}`,
      message: `Reminder: ${reminder.title}`,
      timestamp: reminder.due,
      type: 'info' as const,
    }));

    const allNotifications = [...alerts, ...reminderAlerts];

    allNotifications.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return allNotifications;
  }, [alerts, reminders]);

  const handleDownloadRecords = () => {
    const downloadableData = { ...patient };
    delete downloadableData.password;
    const jsonString = JSON.stringify(downloadableData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `HealthGlobe_Records_${name.replace(/\s+/g, '_')}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const latestVitals = useMemo(() => {
    const vitalTypes: Vital['type'][] = ['Blood Pressure', 'Weight', 'SPO₂', 'BMI', 'Height'];
    const latestVitalsMap = new Map<Vital['type'], Vital>();

    vitalTypes.forEach(type => {
        const mostRecent = records.vitals
            .filter(v => v.type === type)
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
        
        if (mostRecent) {
            latestVitalsMap.set(type, mostRecent);
        }
    });

    return Array.from(latestVitalsMap.values());
  }, [records.vitals]);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Patient Info & QR */}
        <div className="lg:col-span-1 space-y-8">
          <Card>
            <CardHeader title="Global Health ID" />
            <div className="p-6 text-center space-y-4">
              <div className="p-4 bg-primary-50 inline-block rounded-xl">
                 <IconQrCode className="w-32 h-32 text-primary-600"/>
              </div>
              <p className="text-xl font-semibold text-slate-700 tracking-wider">{globalHealthId}</p>
              <p className="text-2xl font-bold text-slate-800">{name}</p>
              <div className="flex justify-center space-x-6 text-sm text-slate-500 pt-2">
                <span>DOB: {dob}</span>
                <span>Blood Type: {bloodType}</span>
              </div>
               <div className="pt-4 space-y-2">
                <button
                  onClick={handleDownloadRecords}
                  className="inline-flex items-center justify-center w-full px-4 py-3 font-medium text-white transition-colors bg-primary-600 rounded-lg shadow-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  <IconDownload className="w-5 h-5 mr-2" />
                  Download Full Record
                </button>
                 <button
                    onClick={() => setIsShareModalOpen(true)}
                    className="inline-flex items-center justify-center w-full px-4 py-3 font-medium text-primary-700 bg-primary-100 rounded-lg shadow-sm hover:bg-primary-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
                >
                    <IconShare className="w-5 h-5 mr-2" />
                    Share Records
                </button>
              </div>
            </div>
          </Card>
          
           {insurance && (
            <Card>
                <CardHeader title="Insurance Details" icon={<IconShield className="w-5 h-5 text-slate-500" />}/>
                <div className="p-6 space-y-2">
                    <div>
                        <p className="text-xs font-semibold text-slate-500">Provider</p>
                        <p className="text-md font-medium text-slate-800">{insurance.provider}</p>
                    </div>
                    <div>
                        <p className="text-xs font-semibold text-slate-500">Policy Number</p>
                        <p className="text-md font-medium text-slate-800 font-mono">{insurance.policyNumber}</p>
                    </div>
                </div>
            </Card>
           )}

          <Card>
            <CardHeader title="Alerts & Notifications" icon={<IconBell className="w-5 h-5 text-slate-500" />} />
            <div className="p-4 space-y-3">
              {notifications.map(item => (
                <div key={item.id} className={`p-3 rounded-lg flex items-start space-x-3 ${
                  item.type === 'warning' ? 'bg-amber-50 text-amber-800' : 
                  item.type === 'critical' ? 'bg-red-50 text-red-800' : 'bg-primary-50 text-primary-800'
                }`}>
                  <div className={`mt-1 flex-shrink-0 w-2 h-2 rounded-full ${
                    item.type === 'warning' ? 'bg-amber-400' : 
                    item.type === 'critical' ? 'bg-red-400' : 'bg-primary-400'
                  }`}></div>
                  <div>
                    <p className="text-sm font-medium">{item.message}</p>
                    <p className="text-xs opacity-70">{new Date(item.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
           <Card>
            <CardHeader title="Reminders" icon={<IconCalendar className="w-5 h-5 text-slate-500" />}>
               <button
                  onClick={() => setIsAddReminderModalOpen(true)}
                  className="flex items-center px-2 py-1 text-xs font-semibold text-primary-700 bg-primary-100 hover:bg-primary-200 rounded-md transition"
                >
                  <IconPlus className="w-4 h-4 mr-1" />
                  Add
                </button>
            </CardHeader>
            <div className="p-4 space-y-3">
                {reminders.length > 0 ? reminders.map(reminder => (
                    <div key={reminder.id} className={`group p-3 rounded-lg flex items-start justify-between space-x-3 ${
                        reminder.type === 'appointment' ? 'bg-indigo-50 text-indigo-800' :
                        reminder.type === 'medication' ? 'bg-sky-50 text-sky-800' : 'bg-slate-100 text-slate-800'
                    }`}>
                        <div className="flex items-start space-x-3">
                          <div className={`mt-1 flex-shrink-0 w-2 h-2 rounded-full ${
                              reminder.type === 'appointment' ? 'bg-indigo-400' :
                              reminder.type === 'medication' ? 'bg-sky-400' : 'bg-slate-400'
                          }`}></div>
                          <div>
                              <p className="text-sm font-medium">{reminder.title}</p>
                              <p className="text-xs opacity-70">Due: {new Date(reminder.due).toLocaleString()}</p>
                          </div>
                        </div>
                         <button 
                          onClick={() => onRemoveReminder(reminder.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-500"
                          aria-label={`Remove reminder: ${reminder.title}`}
                        >
                            <IconX className="w-4 h-4" />
                        </button>
                    </div>
                )) : (
                   <p className="text-sm text-center text-slate-400 py-4">You have no reminders.</p>
                )}
            </div>
          </Card>
        </div>

        {/* Right Column: Vitals & Records */}
        <div className="lg:col-span-2 space-y-8">
          <Card>
            <CardHeader title="Latest Vitals" icon={<IconHeartbeat className="w-5 h-5 text-slate-500" />} />
            <div className="p-6 grid grid-cols-2 md:grid-cols-3 gap-4">
              {latestVitals.map((vital) => (
                <VitalCard key={vital.id} vital={vital} />
              ))}
            </div>
          </Card>

          <VitalsChart vitals={records.vitals} />

          <RecordSection<TestReport>
            title="Test Reports"
            icon={<IconFileText className="w-5 h-5 text-slate-500" />}
            records={records.testReports}
            renderItem={item => (
              <>
                <h4 className="font-semibold text-primary-700">{item.name}</h4>
                <p className="text-sm text-slate-500">Date: {item.date} | Uploaded by: {item.uploadedBy}</p>
                <p className="text-sm mt-1">{item.summary}</p>
                 {item.aiInsights.length > 0 && <div className="mt-2 p-2 bg-slate-100 rounded-md text-xs">
                    <p className="font-semibold text-slate-600">AI Insights:</p>
                    <ul className="list-disc list-inside ml-2">
                        {item.aiInsights.map((insight, idx) => <li key={idx}>{insight}</li>)}
                    </ul>
                </div>}
              </>
            )}
          />

          <RecordSection<Prescription>
            title="Prescriptions"
            icon={<IconPill className="w-5 h-5 text-slate-500" />}
            records={records.prescriptions}
            renderItem={item => (
              <>
                <h4 className="font-semibold text-slate-800">{item.medication} <span className="text-sm text-slate-500 font-normal ml-2">{item.dosage}</span></h4>
                <p className="text-sm text-slate-500">Prescribed by: {item.prescribedBy} on {item.date}</p>
                <p className="text-sm mt-1">Reason: {item.reason}</p>
              </>
            )}
          />

          <RecordSection<ScanReport>
            title="Scan Reports"
            icon={<IconScan className="w-5 h-5 text-slate-500" />}
            records={records.scanReports}
            renderItem={item => (
              <>
                <h4 className="font-semibold text-slate-800">{item.type}</h4>
                <p className="text-sm text-slate-500">Date: {item.date} | Uploaded by: {item.uploadedBy}</p>
                <p className="text-sm mt-1">Notes: {item.notes}</p>
              </>
            )}
          />
        </div>
      </div>
       <ShareRecordModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        patientName={patient.name}
        recordsMeta={Object.keys(patient.records)}
      />
      <AddReminderModal
        isOpen={isAddReminderModalOpen}
        onClose={() => setIsAddReminderModalOpen(false)}
        onAdd={onAddReminder}
      />
    </div>
  );
};

const Card: React.FC<{children: React.ReactNode}> = ({ children }) => (
  <div className="bg-white rounded-xl shadow-md overflow-hidden">{children}</div>
);

const CardHeader: React.FC<{title: string, icon?: React.ReactNode, children?: React.ReactNode}> = ({ title, icon, children }) => (
  <div className="p-4 border-b border-slate-200 flex items-center justify-between">
    <h3 className="text-lg font-semibold text-slate-700">{title}</h3>
    <div className="flex items-center space-x-3">
        {children}
        {icon}
    </div>
  </div>
);

const VitalCard: React.FC<{ vital: Vital }> = ({ vital }) => {
    return (
        <div className="bg-slate-50 rounded-lg p-3 text-center transition-all duration-300 hover:shadow-lg hover:scale-105">
            <p className="text-sm font-medium text-slate-500 truncate">{vital.type}</p>
            <p className="text-3xl font-bold text-primary-600 my-1">{vital.value}<span className="text-base font-normal text-slate-400 ml-1">{vital.unit}</span></p>
            <p className="text-xs text-slate-400">{new Date(vital.timestamp).toLocaleDateString()}</p>
        </div>
    );
};

interface RecordSectionProps<T> {
  title: string;
  icon: React.ReactNode;
  records: T[];
  renderItem: (item: T) => React.ReactNode;
}

const RecordSection = <T extends { id: string },>(
  { title, icon, records, renderItem }: RecordSectionProps<T>
) => (
  <Card>
    <CardHeader title={title} icon={icon} />
    <div className="p-4 space-y-4">
      {records.map((item, index) => (
        <div key={item.id} className={`p-4 rounded-lg ${index > 0 ? 'border-t border-slate-100' : ''}`}>
          {renderItem(item)}
        </div>
      ))}
    </div>
  </Card>
);

export default PatientDashboard;