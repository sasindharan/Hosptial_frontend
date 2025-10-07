import type { Patient, Alert, Reminder, Hospital, InsuranceProvider } from './types';

export const MOCK_INSURANCE_DATA: InsuranceProvider[] = [
    { id: 'ins1', name: 'MediSecure Health', adminUsername: 'ins-admin', password: 'password123', status: 'active' },
    { id: 'ins2', name: 'WellLife Insurance', adminUsername: 'well-admin', password: 'password123', status: 'pending' },
];

export const MOCK_HOSPITALS_DATA: Hospital[] = [
    { id: 'hosp1', name: 'St. Jude Hospital', email: 'admin@stjude.org', password: 'password123', status: 'active' },
    { id: 'hosp2', name: 'General Clinic', email: 'admin@generalclinic.com', password: 'password123', status: 'pending' },
    { id: 'hosp3', name: 'OrthoCare Diagnostics', email: 'admin@orthocare.dev', password: 'password123', status: 'inactive' },
];

export const MOCK_REMINDERS: Reminder[] = [
    { id: 'rem1', title: 'Take Lisinopril (10mg)', due: '2023-10-27T09:00:00Z', type: 'medication' },
    { id: 'rem2', title: 'Follow-up with Dr. Reed', due: '2023-11-05T11:00:00Z', type: 'appointment' },
    { id: 'rem3', title: 'Schedule annual dental check-up', due: '2023-11-15T18:00:00Z', type: 'general' },
];

export const MOCK_ALERTS: Alert[] = [
    { id: 'alert1', message: 'New test report for "Annual Blood Panel" is available.', timestamp: '2023-10-26T10:00:00Z', type: 'info' },
    { id: 'alert2', message: 'Slight increase in blood pressure noted in last check-up.', timestamp: '2023-10-25T14:30:00Z', type: 'warning' },
    { id: 'alert3', message: 'Upcoming appointment with Dr. Evelyn Reed on Nov 5, 2023.', timestamp: '2023-10-24T09:00:00Z', type: 'info' },
];

export const MOCK_PATIENTS_DATA: Patient[] = [
  {
    name: 'Alex Doe',
    globalHealthId: 'GHID-A8B4-C7D9-E2F1',
    password: 'password123',
    dob: '1985-05-15',
    bloodType: 'O+',
    status: 'active',
    insurance: {
        provider: 'MediSecure Health',
        policyNumber: 'MSH837201-01',
    },
    records: {
      vitals: [
        { id: 'v1', type: 'Blood Pressure', value: '122/80', unit: 'mmHg', timestamp: '2023-10-25T14:15:00Z', recordedBy: 'St. Jude Hospital' },
        { id: 'v2', type: 'SPO₂', value: '98', unit: '%', timestamp: '2023-10-25T14:15:00Z', recordedBy: 'St. Jude Hospital' },
        { id: 'v3', type: 'Weight', value: '75', unit: 'kg', timestamp: '2023-10-25T14:15:00Z', recordedBy: 'St. Jude Hospital' },
        { id: 'v4', type: 'Height', value: '178', unit: 'cm', timestamp: '2023-10-25T14:15:00Z', recordedBy: 'St. Jude Hospital' },
        { id: 'v5', type: 'BMI', value: '23.7', unit: '', timestamp: '2023-10-25T14:15:00Z', recordedBy: 'St. Jude Hospital' },
        { id: 'v1_6', type: 'Blood Pressure', value: '125/82', unit: 'mmHg', timestamp: '2023-09-20T11:00:00Z', recordedBy: 'St. Jude Hospital' },
        { id: 'v1_7', type: 'Weight', value: '76', unit: 'kg', timestamp: '2023-09-20T11:00:00Z', recordedBy: 'St. Jude Hospital' },
        { id: 'v1_8', type: 'Blood Pressure', value: '128/85', unit: 'mmHg', timestamp: '2023-07-15T16:30:00Z', recordedBy: 'General Clinic' },
        { id: 'v1_9', type: 'Blood Pressure', value: '135/88', unit: 'mmHg', timestamp: '2023-05-10T09:00:00Z', recordedBy: 'General Clinic' },
        { id: 'v6', type: 'Blood Pressure', value: '120/78', unit: 'mmHg', timestamp: '2023-04-12T09:30:00Z', recordedBy: 'General Clinic' },
        { id: 'v1_10', type: 'Weight', value: '78', unit: 'kg', timestamp: '2023-04-12T09:30:00Z', recordedBy: 'General Clinic' },
        { id: 'v1_11', type: 'BMI', value: '24.6', unit: '', timestamp: '2023-04-12T09:30:00Z', recordedBy: 'General Clinic' },
        { id: 'v1_12', type: 'SPO₂', value: '99', unit: '%', timestamp: '2023-04-12T09:30:00Z', recordedBy: 'General Clinic' },
      ],
      testReports: [
        { id: 'tr1', name: 'Annual Blood Panel', date: '2023-10-26', uploadedBy: 'St. Jude Hospital', summary: 'All markers within normal range. Cholesterol slightly elevated.', aiInsights: ['Slightly high LDL cholesterol detected.', 'Recommend follow-up in 6 months.'], claimStatus: 'Approved' },
        { id: 'tr2', name: 'Lipid Panel', date: '2022-10-20', uploadedBy: 'General Clinic', summary: 'Results are stable compared to previous year.', aiInsights: ['No significant changes detected.'], claimStatus: 'Approved' },
      ],
      prescriptions: [
        { id: 'p1', medication: 'Amoxicillin', dosage: '500mg, 3 times a day for 7 days', prescribedBy: 'Dr. John Smith', uploadedBy: 'General Clinic', date: '2023-08-02', reason: 'Bacterial infection', claimStatus: 'Rejected' },
        { id: 'p2', medication: 'Lisinopril', dosage: '10mg, once daily', prescribedBy: 'Dr. Evelyn Reed', uploadedBy: 'St. Jude Hospital', date: '2023-04-12', reason: 'Mild hypertension', claimStatus: 'Approved' },
      ],
      scanReports: [
        { id: 'sr1', type: 'Chest X-Ray', date: '2023-02-19', uploadedBy: 'City Imaging Center', notes: 'Lungs clear, no abnormalities detected.', claimStatus: 'Approved' },
        { id: 'sr2', type: 'Knee MRI', date: '2022-11-05', uploadedBy: 'OrthoCare Diagnostics', notes: 'Minor cartilage wear, consistent with age.', claimStatus: 'Pending' },
      ],
    },
  },
  {
    name: 'Jane Smith',
    globalHealthId: 'GHID-J5K2-L9M8-P3N7',
    password: 'password456',
    dob: '1992-09-22',
    bloodType: 'A-',
    status: 'pending',
    records: {
      vitals: [
         { id: 'v7', type: 'Blood Pressure', value: '115/75', unit: 'mmHg', timestamp: '2023-09-15T10:00:00Z', recordedBy: 'General Clinic' },
      ],
      testReports: [
        { id: 'tr3', name: 'Thyroid Function Test', date: '2023-09-15', uploadedBy: 'General Clinic', summary: 'TSH levels are within the normal range.', aiInsights: ['Healthy thyroid function indicated.'], claimStatus: 'Pending' },
      ],
      prescriptions: [],
      scanReports: [],
    },
  },
    {
    name: 'Carlos Ray',
    globalHealthId: 'GHID-C4R1-L0S9-P3N7',
    password: 'password789',
    dob: '1978-11-30',
    bloodType: 'B+',
    status: 'inactive',
    records: {
      vitals: [],
      testReports: [],
      prescriptions: [],
      scanReports: [],
    },
  },
];