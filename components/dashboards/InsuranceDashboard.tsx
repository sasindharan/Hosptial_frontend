

import React, { useState } from 'react';
import type { Patient, TestReport, Prescription, ScanReport, InsuranceProvider } from '../../types';
import { IconSearch, IconUser, IconFileText, IconPill, IconScan, IconUserCheck, IconUserX } from '../Icons';

interface InsuranceDashboardProps {
  patients: Patient[];
  onClaimStatusUpdate: (patientId: string, recordId: string, recordType: 'testReports' | 'prescriptions' | 'scanReports', newStatus: 'Approved' | 'Rejected') => void;
  insuranceProvider: InsuranceProvider;
}

const Card: React.FC<{children: React.ReactNode, className?: string}> = ({ children, className }) => (
  <div className={`bg-white rounded-xl shadow-md overflow-hidden ${className}`}>{children}</div>
);

const ClaimStatusBadge: React.FC<{status?: 'Approved' | 'Pending' | 'Rejected'}> = ({ status }) => {
    const baseClasses = "px-2 py-0.5 text-xs font-semibold rounded-full capitalize";
    switch(status) {
        case 'Approved': return <span className={`${baseClasses} bg-emerald-100 text-emerald-800`}>Approved</span>;
        case 'Rejected': return <span className={`${baseClasses} bg-red-100 text-red-800`}>Rejected</span>;
        case 'Pending': return <span className={`${baseClasses} bg-amber-100 text-amber-800`}>Pending</span>;
        default: return <span className={`${baseClasses} bg-slate-100 text-slate-600`}>Unknown</span>;
    }
}

const ActionButton: React.FC<{onClick: () => void, label: string, icon: React.ReactNode, className: string, disabled?: boolean}> = ({onClick, label, icon, className, disabled}) => (
    <button onClick={onClick} disabled={disabled} className={`flex items-center px-2 py-1 text-xs font-medium rounded-md transition ${className} disabled:opacity-50 disabled:cursor-not-allowed`}>
        {icon}
        <span className="ml-1.5">{label}</span>
    </button>
);

type ClaimableRecord = (TestReport & { recordType: 'testReports' }) | (Prescription & { recordType: 'prescriptions' }) | (ScanReport & { recordType: 'scanReports' });

const PatientClaimViewer: React.FC<{ patient: Patient, onClaimStatusUpdate: InsuranceDashboardProps['onClaimStatusUpdate'] }> = ({ patient, onClaimStatusUpdate }) => {
    const claimableRecords: ClaimableRecord[] = [
        ...patient.records.testReports.map(r => ({...r, recordType: 'testReports' as const})),
        ...patient.records.prescriptions.map(r => ({...r, recordType: 'prescriptions' as const})),
        ...patient.records.scanReports.map(r => ({...r, recordType: 'scanReports' as const})),
    ].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    const renderRecord = (record: ClaimableRecord) => {
        let title = '', details = '';
        if (record.recordType === 'testReports') {
            title = record.name;
            details = `Uploaded by: ${record.uploadedBy}`;
        } else if (record.recordType === 'prescriptions') {
            title = record.medication;
            details = `Prescribed by: ${record.prescribedBy}`;
        } else if (record.recordType === 'scanReports') {
            title = record.type;
            details = `Uploaded by: ${record.uploadedBy}`;
        }

        return (
            <div key={record.id} className="p-4 bg-slate-50 rounded-lg">
                <div className="flex justify-between items-start">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <h4 className="font-semibold text-slate-800">{title}</h4>
                            <ClaimStatusBadge status={record.claimStatus} />
                        </div>
                        <p className="text-xs text-slate-500">Date: {record.date} | {details}</p>
                    </div>
                    {record.claimStatus === 'Pending' && (
                        <div className="flex space-x-2 flex-shrink-0">
                             <ActionButton onClick={() => onClaimStatusUpdate(patient.globalHealthId, record.id, record.recordType, 'Approved')} label="Approve" icon={<IconUserCheck className="w-4 h-4"/>} className="bg-emerald-100 text-emerald-800 hover:bg-emerald-200" />
                             <ActionButton onClick={() => onClaimStatusUpdate(patient.globalHealthId, record.id, record.recordType, 'Rejected')} label="Reject" icon={<IconUserX className="w-4 h-4"/>} className="bg-red-100 text-red-800 hover:bg-red-200" />
                        </div>
                    )}
                </div>
            </div>
        )
    }

    return (
        <div>
            <div className="p-4 rounded-t-xl bg-primary-50 border-b border-primary-200">
                <div className="flex items-center">
                <IconUser className="w-8 h-8 text-primary-600 mr-4" />
                <div>
                    <h3 className="text-2xl font-bold text-slate-800">{patient.name}</h3>
                    <p className="text-slate-500 font-mono">{patient.globalHealthId}</p>
                </div>
                </div>
            </div>
             <Card className="mt-[-1px] rounded-t-none">
                <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                    <h3 className="text-lg font-semibold text-slate-700">Claimable Records</h3>
                    {claimableRecords.length > 0 ? (
                        claimableRecords.map(renderRecord)
                    ) : (
                        <p className="text-center text-slate-500 py-8">No claimable records found for this patient.</p>
                    )}
                </div>
            </Card>
        </div>
    )
}

const InsuranceDashboard: React.FC<InsuranceDashboardProps> = ({ patients, onClaimStatusUpdate, insuranceProvider }) => {
  const [searchId, setSearchId] = useState('');
  const [patient, setPatient] = useState<Patient | null>(null);
  const [error, setError] = useState('');

  const handleSearch = () => {
    setError('');
    const foundPatient = patients.find(p => p.globalHealthId === searchId);
    if (foundPatient) {
        if(foundPatient.insurance?.provider === insuranceProvider.name) {
            setPatient(foundPatient);
        } else {
            setPatient(null);
            setError(`Patient with ID "${searchId}" is not covered by ${insuranceProvider.name}.`);
        }
    } else {
      setPatient(null);
      setError(`Patient with ID "${searchId}" not found.`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <Card>
        <div className="p-6">
          <h2 className="text-xl font-semibold text-slate-700">Find Patient for Claim Review</h2>
           <p className="text-sm text-slate-500 mt-1">Logged in as: <strong>{insuranceProvider.name}</strong></p>
          <div className="mt-4 flex space-x-2">
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="Enter Patient's Global Health ID (e.g., GHID-A8B4-C7D9-E2F1)"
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

      {patient && (
        <PatientClaimViewer patient={patient} onClaimStatusUpdate={onClaimStatusUpdate} />
      )}
    </div>
  );
};

export default InsuranceDashboard;