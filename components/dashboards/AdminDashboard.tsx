import React, { useState } from 'react';
import type { Patient, Hospital, UserStatus } from '../../types';
import { IconUsers, IconDatabase, IconShieldCheck, IconClock, IconUserCheck, IconUserX, IconHospital } from '../Icons';

interface AdminDashboardProps {
    patients: Patient[];
    hospitals: Hospital[];
    onUserStatusChange: (id: string, userType: 'patient' | 'hospital', newStatus: UserStatus) => void;
}

const StatCard: React.FC<{name: string, value: string, icon: React.ReactNode}> = ({name, value, icon}) => (
    <div className="bg-white p-6 rounded-xl shadow-md flex items-center space-x-4">
        <div className="flex-shrink-0">{icon}</div>
        <div>
            <p className="text-sm text-slate-500">{name}</p>
            <p className="text-2xl font-bold text-slate-800">{value}</p>
        </div>
    </div>
);

const StatusBadge: React.FC<{status: UserStatus}> = ({ status }) => {
    const baseClasses = "px-2 py-1 text-xs font-semibold rounded-full capitalize";
    switch(status) {
        case 'active': return <span className={`${baseClasses} bg-emerald-100 text-emerald-800`}>Active</span>;
        case 'inactive': return <span className={`${baseClasses} bg-slate-200 text-slate-800`}>Inactive</span>;
        case 'pending': return <span className={`${baseClasses} bg-amber-100 text-amber-800`}>Pending</span>;
        default: return null;
    }
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ patients, hospitals, onUserStatusChange }) => {
  const [activeTab, setActiveTab] = useState<'patients' | 'hospitals'>('patients');
  
  const stats = [
    { name: 'Total Patients', value: patients.length, icon: <IconUsers className="w-8 h-8 text-primary"/> },
    { name: 'Hospitals/Clinics', value: hospitals.length, icon: <IconHospital className="w-8 h-8 text-indigo-500"/> },
    { name: 'Pending Approvals', value: patients.filter(p=>p.status ==='pending').length + hospitals.filter(h=>h.status === 'pending').length, icon: <IconClock className="w-8 h-8 text-amber-500"/> },
    { name: 'Compliance Status', value: 'HIPAA & GDPR', icon: <IconShieldCheck className="w-8 h-8 text-emerald-500"/> },
  ];
  
  const ActionButton: React.FC<{onClick: () => void, label: string, icon: React.ReactNode, className: string}> = ({onClick, label, icon, className}) => (
    <button onClick={onClick} className={`flex items-center px-2.5 py-1.5 text-xs font-medium rounded-md transition ${className}`}>
        {icon}
        <span className="ml-1.5">{label}</span>
    </button>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Administrator Dashboard</h2>
        <p className="text-slate-500 mt-1">System overview and data governance.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map(stat => (
          <StatCard key={stat.name} name={stat.name} value={stat.value.toString()} icon={stat.icon} />
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-md">
        <div className="p-4 border-b border-slate-200">
           <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-700">User Management</h3>
                <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg">
                    <button onClick={() => setActiveTab('patients')} className={`px-4 py-1.5 text-sm font-semibold rounded-md transition ${activeTab === 'patients' ? 'bg-white shadow text-primary-700' : 'text-slate-600 hover:bg-slate-200'}`}>Patients</button>
                    <button onClick={() => setActiveTab('hospitals')} className={`px-4 py-1.5 text-sm font-semibold rounded-md transition ${activeTab === 'hospitals' ? 'bg-white shadow text-primary-700' : 'text-slate-600 hover:bg-slate-200'}`}>Hospitals</button>
                </div>
           </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left font-medium text-slate-500">{activeTab === 'patients' ? 'Patient Name' : 'Hospital Name'}</th>
                <th className="px-6 py-3 text-left font-medium text-slate-500">{activeTab === 'patients' ? 'Global Health ID' : 'Email'}</th>
                <th className="px-6 py-3 text-left font-medium text-slate-500">Status</th>
                <th className="px-6 py-3 text-left font-medium text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
             {activeTab === 'patients' ? patients.map((patient) => (
                <tr key={patient.globalHealthId}>
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-800">{patient.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-500 font-mono">{patient.globalHealthId}</td>
                  <td className="px-6 py-4 whitespace-nowrap"><StatusBadge status={patient.status} /></td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {patient.status === 'pending' && <ActionButton onClick={() => onUserStatusChange(patient.globalHealthId, 'patient', 'active')} label="Approve" icon={<IconUserCheck className="w-4 h-4"/>} className="bg-emerald-100 text-emerald-800 hover:bg-emerald-200" />}
                    {patient.status === 'active' && <ActionButton onClick={() => onUserStatusChange(patient.globalHealthId, 'patient', 'inactive')} label="Deactivate" icon={<IconUserX className="w-4 h-4"/>} className="bg-slate-200 text-slate-800 hover:bg-slate-300" />}
                    {patient.status === 'inactive' && <ActionButton onClick={() => onUserStatusChange(patient.globalHealthId, 'patient', 'active')} label="Activate" icon={<IconUserCheck className="w-4 h-4"/>} className="bg-sky-100 text-sky-800 hover:bg-sky-200" />}
                  </td>
                </tr>
              )) : hospitals.map((hospital) => (
                 <tr key={hospital.id}>
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-800">{hospital.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-500">{hospital.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap"><StatusBadge status={hospital.status} /></td>
                   <td className="px-6 py-4 whitespace-nowrap">
                    {hospital.status === 'pending' && <ActionButton onClick={() => onUserStatusChange(hospital.id, 'hospital', 'active')} label="Approve" icon={<IconUserCheck className="w-4 h-4"/>} className="bg-emerald-100 text-emerald-800 hover:bg-emerald-200" />}
                    {hospital.status === 'active' && <ActionButton onClick={() => onUserStatusChange(hospital.id, 'hospital', 'inactive')} label="Deactivate" icon={<IconUserX className="w-4 h-4"/>} className="bg-slate-200 text-slate-800 hover:bg-slate-300" />}
                    {hospital.status === 'inactive' && <ActionButton onClick={() => onUserStatusChange(hospital.id, 'hospital', 'active')} label="Activate" icon={<IconUserCheck className="w-4 h-4"/>} className="bg-sky-100 text-sky-800 hover:bg-sky-200" />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;