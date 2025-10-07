import React, { useState, useMemo } from 'react';
import type { Patient, Vital, TestReport, Prescription, ScanReport, PatientRecords, Hospital } from '../../types';
import { IconSearch, IconUser, IconUpload, IconClipboardList, IconHeartbeat, IconFileText, IconPill, IconScan, IconUsers, IconArrowLeft } from '../Icons';

interface HospitalDashboardProps {
  patients: Patient[];
  onRecordUpdate: (patientId: string, newRecord: any, recordType: keyof Patient['records']) => void;
  hospital: Hospital;
  onAddPatient: (newPatient: Patient) => void;
}

// Reusable card components adapted from PatientDashboard for consistency
const Card: React.FC<{children: React.ReactNode, className?: string}> = ({ children, className }) => (
  <div className={`bg-white rounded-xl shadow-md overflow-hidden ${className}`}>{children}</div>
);

const CardHeader: React.FC<{title: string, icon?: React.ReactNode, children?: React.ReactNode}> = ({ title, icon, children }) => (
  <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
    <h3 className="text-lg font-semibold text-slate-700 flex items-center">
      {icon && <span className="mr-3">{icon}</span>}
      {title}
    </h3>
    <div>{children}</div>
  </div>
);

const VitalCard: React.FC<{vital: Vital}> = ({ vital }) => (
  <div className="bg-slate-50 rounded-lg p-3 text-center">
    <p className="text-xs text-slate-500">{vital.type}</p>
    <p className="text-xl font-bold text-primary-600">{vital.value}</p>
    <p className="text-xs text-slate-400">{vital.unit}</p>
  </div>
);

interface RecordSectionProps<T> {
  title: string;
  icon: React.ReactNode;
  records: T[];
  renderItem: (item: T) => React.ReactNode;
}

const RecordSection = <T extends { id: string },>(
  { title, icon, records, renderItem }: RecordSectionProps<T>
) => (
  <div>
    <h4 className="text-md font-semibold text-slate-600 mb-2 flex items-center">{icon}<span className="ml-2">{title}</span></h4>
    <div className="space-y-3">
      {records.length > 0 ? records.map((item, index) => (
        <div key={item.id} className={`p-3 rounded-lg bg-slate-50`}>
          {renderItem(item)}
        </div>
      )) : <p className="text-sm text-slate-400 italic">No records found.</p>}
    </div>
  </div>
);


const PatientRecordViewer: React.FC<{records: PatientRecords, hospitalName: string}> = ({ records, hospitalName }) => {
    const [filter, setFilter] = useState<'all' | 'own'>('all');

    const filteredRecords = useMemo(() => {
        if (filter === 'own') {
            const ownRecords: PatientRecords = {
                vitals: records.vitals.filter(r => r.recordedBy === hospitalName),
                testReports: records.testReports.filter(r => r.uploadedBy === hospitalName),
                prescriptions: records.prescriptions.filter(r => r.uploadedBy === hospitalName),
                scanReports: records.scanReports.filter(r => r.uploadedBy === hospitalName),
            };
            return ownRecords;
        }
        return records;
    }, [records, filter, hospitalName]);
    
    return (
        <Card>
            <CardHeader title="Patient Records" icon={<IconClipboardList className="w-5 h-5 text-slate-500"/>}>
                <div className="flex space-x-1 bg-slate-200 p-1 rounded-lg">
                    <button onClick={() => setFilter('all')} className={`px-2.5 py-1 text-xs font-semibold rounded-md transition ${filter === 'all' ? 'bg-white shadow text-primary-700' : 'text-slate-600 hover:bg-slate-300'}`}>Unified View</button>
                    <button onClick={() => setFilter('own')} className={`px-2.5 py-1 text-xs font-semibold rounded-md transition ${filter === 'own' ? 'bg-white shadow text-primary-700' : 'text-slate-600 hover:bg-slate-300'}`}>My Records</button>
                </div>
            </CardHeader>
            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                <div>
                    <h4 className="text-md font-semibold text-slate-600 mb-2 flex items-center"><IconHeartbeat className="w-5 h-5 text-slate-500" /><span className="ml-2">Vitals</span></h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {filteredRecords.vitals.length > 0 ? filteredRecords.vitals.map(vital => (
                            <VitalCard key={vital.id} vital={vital} />
                        )) : <p className="col-span-full text-sm text-slate-400 italic">No vitals recorded.</p>}
                    </div>
                </div>

                 <RecordSection<TestReport>
                    title="Test Reports"
                    icon={<IconFileText className="w-5 h-5 text-slate-500" />}
                    records={filteredRecords.testReports}
                    renderItem={item => (
                    <>
                        <h4 className="font-semibold text-primary-700">{item.name}</h4>
                        <p className="text-xs text-slate-500">Date: {item.date} | By: {item.uploadedBy}</p>
                        <p className="text-sm mt-1">{item.summary}</p>
                    </>
                    )}
                />

                <RecordSection<Prescription>
                    title="Prescriptions"
                    icon={<IconPill className="w-5 h-5 text-slate-500" />}
                    records={filteredRecords.prescriptions}
                    renderItem={item => (
                    <>
                        <h4 className="font-semibold text-slate-800">{item.medication} <span className="text-sm text-slate-500 font-normal ml-2">{item.dosage}</span></h4>
                        <p className="text-xs text-slate-500">By: {item.prescribedBy} on {item.date} (Uploaded by {item.uploadedBy})</p>
                    </>
                    )}
                />

                <RecordSection<ScanReport>
                    title="Scan Reports"
                    icon={<IconScan className="w-5 h-5 text-slate-500" />}
                    records={filteredRecords.scanReports}
                    renderItem={item => (
                    <>
                        <h4 className="font-semibold text-slate-800">{item.type}</h4>
                        <p className="text-xs text-slate-500">Date: {item.date} | By: {item.uploadedBy}</p>
                        <p className="text-sm mt-1">{item.notes}</p>
                    </>
                    )}
                />
            </div>
        </Card>
    );
};

const unitsMap: { [key in Vital['type']]?: string } = { 'Blood Pressure': 'mmHg', 'SPO₂': '%', 'Weight': 'kg', 'Height': 'cm', 'BMI': '' };

const HospitalDashboard: React.FC<HospitalDashboardProps> = ({ patients, onRecordUpdate, hospital, onAddPatient }) => {
  const [searchId, setSearchId] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [error, setError] = useState('');
  const [recordType, setRecordType] = useState<keyof Patient['records'] | ''>('');
  const [selectedVitalType, setSelectedVitalType] = useState<Vital['type'] | ''>('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const hospitalPatients = useMemo(() => {
    const patientMap = new Map<string, Patient>();
    patients.forEach(patient => {
      for (const recordKey in patient.records) {
        const records = patient.records[recordKey as keyof PatientRecords];
        for(const record of records) {
            const author = (record as any).recordedBy || (record as any).uploadedBy;
            if (author === hospital.name) {
                patientMap.set(patient.globalHealthId, patient);
                break; // a patient is found, move to next patient
            }
        }
        if (patientMap.has(patient.globalHealthId)) break;
      }
    });
    return Array.from(patientMap.values());
  }, [patients, hospital.name]);

  const handleSearch = () => {
    setError('');
    setShowCreateForm(false);
    const foundPatient = patients.find(p => p.globalHealthId.toLowerCase() === searchId.toLowerCase());
    if (foundPatient) {
      setSelectedPatient(foundPatient);
    } else {
      setSelectedPatient(null);
      setError(`Patient with ID "${searchId}" not found. You can create a new record for them.`);
      if(searchId) setShowCreateForm(true);
    }
    setRecordType('');
    setSelectedVitalType('');
  };

  const handleSelectPatient = (patient: Patient) => {
    setSelectedPatient(patient);
    setError('');
    setShowCreateForm(false);
    setSearchId('');
    setRecordType('');
    setSelectedVitalType('');
  }

  const handleBackToList = () => {
    setSelectedPatient(null);
    setSearchId('');
    setError('');
    setShowCreateForm(false);
  }

  const handleSubmitNewRecord = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedPatient) return;

    const formData = new FormData(e.currentTarget);
    const selectedRecordType = formData.get('recordType') as keyof Patient['records'];
    
    let newRecord;
    const commonData = {
      id: `rec-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      timestamp: new Date().toISOString(),
      uploadedBy: hospital.name,
      recordedBy: hospital.name,
    };

    switch(selectedRecordType) {
        case 'vitals':
            const vitalType = formData.get('vitalType') as Vital['type'];
            newRecord = { 
                ...commonData, 
                type: vitalType, 
                value: formData.get('vitalValue') as string, 
                unit: unitsMap[vitalType] || '' 
            } as Vital;
            break;
        case 'testReports':
            newRecord = { ...commonData, name: formData.get('reportName'), summary: formData.get('reportSummary'), aiInsights: ['AI analysis pending...'] } as TestReport;
            break;
        case 'prescriptions':
            newRecord = { ...commonData, medication: formData.get('medication'), dosage: formData.get('dosage'), prescribedBy: 'Dr. House (Demo)', reason: formData.get('reason') } as Prescription;
            break;
        case 'scanReports':
            newRecord = { ...commonData, type: formData.get('scanType'), notes: formData.get('scanNotes') } as ScanReport;
            break;
        default:
            return;
    }

    onRecordUpdate(selectedPatient.globalHealthId, newRecord, selectedRecordType);
    alert('New record added successfully! The patient record view has been updated.');
    e.currentTarget.reset();
    setRecordType('');
    setSelectedVitalType('');
  };
  
  const CreatePatientForm: React.FC = () => {
      const [newName, setNewName] = useState('');
      const [newDob, setNewDob] = useState('');
      const [newBloodType, setNewBloodType] = useState('');

      const handleCreatePatient = (e: React.FormEvent) => {
          e.preventDefault();
          if (!newName || !newDob) {
              alert('Please provide a full name and date of birth.');
              return;
          }
          const newPatient: Patient = {
              name: newName,
              dob: newDob,
              bloodType: newBloodType,
              globalHealthId: searchId,
              status: 'active',
              records: { vitals: [], testReports: [], prescriptions: [], scanReports: [] },
          };
          onAddPatient(newPatient);
          setSelectedPatient(newPatient);
          setShowCreateForm(false);
          setError('');
      };

      return (
          <Card className="mt-8">
              <CardHeader title={`Create New Patient Record: ${searchId}`} icon={<IconUser className="w-5 h-5 text-slate-500"/>}/>
              <form onSubmit={handleCreatePatient} className="p-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input name="patientName" placeholder="Patient Full Name" value={newName} onChange={e => setNewName(e.target.value)} className="p-2 border rounded-md" required />
                      <input name="patientDob" type="date" value={newDob} onChange={e => setNewDob(e.target.value)} className="p-2 border rounded-md" required />
                      <input name="patientBloodType" placeholder="Blood Type (e.g., O+)" value={newBloodType} onChange={e => setNewBloodType(e.target.value)} className="p-2 border rounded-md" />
                  </div>
                  <button type="submit" className="w-full px-4 py-3 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-md">
                      Create Patient & Continue
                  </button>
              </form>
          </Card>
      );
  };

  const renderDynamicFields = () => {
    const handleVitalTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedVitalType(e.target.value as Vital['type']);
    };

    switch (recordType) {
        case 'vitals': return (<>
            <select name="vitalType" value={selectedVitalType} onChange={handleVitalTypeChange} className="p-2 border rounded-md bg-white md:col-span-2" required>
                <option value="">Select Vital Type...</option>
                {(['Blood Pressure', 'SPO₂', 'Weight', 'Height', 'BMI'] as Vital['type'][]).map(type => <option key={type} value={type}>{type}</option>)}
            </select>
            <input name="vitalValue" placeholder="Value" className="p-2 border rounded-md" required />
            <input placeholder="Unit" value={unitsMap[selectedVitalType] || ''} readOnly className="p-2 border rounded-md bg-slate-100 text-slate-500" />
        </>);
        case 'testReports': return (<>
            <input name="reportName" placeholder="Report Name" className="p-2 border rounded-md md:col-span-2" required/>
            <textarea name="reportSummary" placeholder="Report Summary" className="p-2 border rounded-md md:col-span-2" required></textarea>
        </>);
        case 'prescriptions': return (<>
            <input name="medication" placeholder="Medication" className="p-2 border rounded-md" required />
            <input name="dosage" placeholder="Dosage" className="p-2 border rounded-md" required/>
            <textarea name="reason" placeholder="Reason for Prescription" className="p-2 border rounded-md md:col-span-2" required></textarea>
        </>);
        case 'scanReports': return (<>
            <input name="scanType" placeholder="Scan Type (e.g., MRI)" className="p-2 border rounded-md md:col-span-2" required />
            <textarea name="scanNotes" placeholder="Scan Notes" className="p-2 border rounded-md md:col-span-2" required></textarea>
        </>);
        default: return <p className="text-sm text-slate-500 md:col-span-2">Select a record type to see required fields.</p>;
    }
  }

  if (selectedPatient) {
    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <div className="p-4 rounded-xl bg-primary-50 border border-primary-200 flex justify-between items-center">
                <div className="flex items-center">
                    <IconUser className="w-8 h-8 text-primary-600 mr-4" />
                    <div>
                        <h3 className="text-2xl font-bold text-slate-800">{selectedPatient.name}</h3>
                        <p className="text-slate-500 font-mono">{selectedPatient.globalHealthId}</p>
                    </div>
                </div>
                 <button
                    onClick={handleBackToList}
                    className="px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white font-semibold rounded-md flex items-center transition-colors"
                    >
                    <IconArrowLeft className="w-5 h-5 mr-2" />
                    Back to List
                </button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left: Upload Record */}
                <Card>
                    <CardHeader title="Upload New Record" icon={<IconUpload className="w-5 h-5 text-slate-500"/>} />
                    <form onSubmit={handleSubmitNewRecord} className="p-6 space-y-4">
                        <select name="recordType" value={recordType} onChange={(e) => setRecordType(e.target.value as keyof Patient['records'] | '')} className="w-full p-2 border border-slate-300 rounded-md bg-white" required>
                            <option value="">Select Record Type...</option>
                            <option value="vitals">Vitals (Replaces existing type)</option>
                            <option value="testReports">Test Report (Append-only)</option>
                            <option value="prescriptions">Prescription (Append-only)</option>
                            <option value="scanReports">Scan Report (Append-only)</option>
                        </select>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {renderDynamicFields()}
                        </div>
                        <button type="submit" disabled={!recordType} className="w-full px-4 py-3 bg-slate-700 hover:bg-slate-800 text-white font-semibold rounded-md disabled:bg-slate-300 disabled:cursor-not-allowed">
                            Add Record
                        </button>
                    </form>
                </Card>
                {/* Right: View Records */}
                <PatientRecordViewer records={selectedPatient.records} hospitalName={hospital.name} />
            </div>
        </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
        <div className="p-4">
            <h2 className="text-3xl font-bold text-slate-800">Welcome, {hospital.name}</h2>
            <p className="text-slate-500 mt-1">Manage your patient records and contribute to their unified health history.</p>
        </div>
      <Card>
        <div className="p-6">
          <h2 className="text-xl font-semibold text-slate-700">Find or Create Patient Record</h2>
          <div className="mt-4 flex space-x-2">
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="Enter Global Health ID (e.g., GHID-A8B4-C7D9-E2F1)"
              className="flex-grow p-2 border border-slate-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            />
            <button
              onClick={handleSearch}
              className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-md flex items-center"
            >
              <IconSearch className="w-5 h-5 mr-2" />
              Search
            </button>
          </div>
          {error && <p className="text-amber-700 bg-amber-50 p-3 rounded-md text-sm mt-4">{error}</p>}
        </div>
      </Card>
      
      {showCreateForm && !selectedPatient && <CreatePatientForm />}
      
      <Card>
        <CardHeader title="Your Patients" icon={<IconUsers className="w-5 h-5 text-slate-500"/>}/>
         <div className="p-4">
            {hospitalPatients.length > 0 ? (
                <ul className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
                    {hospitalPatients.map(p => (
                        <li key={p.globalHealthId} onClick={() => handleSelectPatient(p)} className="p-4 flex justify-between items-center hover:bg-slate-50 cursor-pointer transition-colors">
                            <div>
                                <p className="font-semibold text-primary-700">{p.name}</p>
                                <p className="text-sm text-slate-500 font-mono">{p.globalHealthId}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-slate-400">DOB: {p.dob}</p>
                                <p className="text-xs text-slate-400">Blood Type: {p.bloodType}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-center text-slate-500 p-8">No patients found associated with {hospital.name}.<br/>Use the search above to find a patient and add a record to see them here.</p>
            )}
        </div>
      </Card>
    </div>
  );
};

export default HospitalDashboard;