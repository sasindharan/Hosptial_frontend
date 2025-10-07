import React, { useState } from 'react';
import { UserRole, Patient, PatientRecords, Hospital, InsuranceProvider } from '../types';
import { IconEye, IconEyeOff, IconArrowLeft } from './Icons';

interface LoginScreenProps {
  onLogin: (role: UserRole, user?: Patient | Hospital | InsuranceProvider) => void;
  onSignUp: (newPatient: Omit<Patient, 'status'>) => void;
  onHospitalSignUp: (newHospital: Omit<Hospital, 'id' | 'status'>) => void;
  selectedRole: UserRole;
  onBack: () => void;
  patients: Patient[];
  hospitals: Hospital[];
  insuranceProviders: InsuranceProvider[];
}

const MOCK_CREDENTIALS = {
    [UserRole.Admin.toLowerCase()]: { id: 'system-admin', pass: 'password123', role: UserRole.Admin },
};

const InputField = ({ id, label, type, value, onChange, autoComplete = "off" }: any) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-slate-700">
            {label}
        </label>
        <div className="mt-1 relative">
            <input
                id={id}
                name={id}
                type={type}
                required
                value={value}
                onChange={onChange}
                autoComplete={autoComplete}
                className="block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
            />
        </div>
    </div>
);


const PasswordField = ({ id, label, value, onChange }: any) => {
    const [showPassword, setShowPassword] = useState(false);
    return (
        <div>
            <label htmlFor={id} className="block text-sm font-medium text-slate-700">
                {label}
            </label>
            <div className="mt-1 relative">
                <input
                    id={id}
                    name={id}
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={value}
                    onChange={onChange}
                    autoComplete="new-password"
                    className="block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                />
                <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                >
                    {showPassword ? (
                        <IconEyeOff className="h-5 w-5 text-gray-500" />
                    ) : (
                        <IconEye className="h-5 w-5 text-gray-500" />
                    )}
                </button>
            </div>
        </div>
    );
};

const LoginForm = ({ onLogin, setIsSignUp, selectedRole, patients, hospitals, insuranceProviders }: { onLogin: (role: UserRole, user?: Patient | Hospital | InsuranceProvider) => void; setIsSignUp: (isSignUp: boolean) => void; selectedRole: UserRole, patients: Patient[], hospitals: Hospital[], insuranceProviders: InsuranceProvider[] }) => {
    const [id, setId] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        
        if (selectedRole === UserRole.Patient) {
            const patient = patients.find(p => p.globalHealthId === id && p.password === password);
            if (patient) {
                if (patient.status === 'active') {
                    onLogin(UserRole.Patient, patient);
                } else if (patient.status === 'pending') {
                    setError('Your account is pending approval by an administrator.');
                } else if (patient.status === 'inactive') {
                    setError('Your account is currently inactive. Please contact support.');
                }
            } else {
                setError('Invalid Global Health ID or password.');
            }
            return;
        }

        if (selectedRole === UserRole.Hospital) {
            const hospital = hospitals.find(h => h.email.toLowerCase() === id.toLowerCase() && h.password === password);
            if (hospital) {
                if (hospital.status === 'active') {
                    onLogin(UserRole.Hospital, hospital);
                } else if (hospital.status === 'pending') {
                    setError('This hospital account is pending approval by an administrator.');
                } else if (hospital.status === 'inactive') {
                    setError('This hospital account is currently inactive.');
                }
            } else {
                setError('Invalid email or password.');
            }
            return;
        }

        if (selectedRole === UserRole.Insurance) {
            const provider = insuranceProviders.find(i => i.adminUsername === id && i.password === password);
            if (provider) {
                if (provider.status === 'active') {
                    onLogin(UserRole.Insurance, provider);
                } else if (provider.status === 'pending') {
                    setError('This account is pending approval by an administrator.');
                } else if (provider.status === 'inactive') {
                    setError('This account is currently inactive.');
                }
            } else {
                setError('Invalid username or password.');
            }
            return;
        }

        const roleKey = selectedRole.toLowerCase() as keyof typeof MOCK_CREDENTIALS;
        const credentials = MOCK_CREDENTIALS[roleKey];

        if (credentials && id === credentials.id && password === credentials.pass) {
            onLogin(credentials.role);
        } else {
            setError(`Invalid credentials for ${selectedRole} role.`);
        }
    };

    let demoCreds: {id: string, pass?: string};
    if (selectedRole === UserRole.Patient) {
        const demoPatient = patients.find(p => p.status === 'active');
        demoCreds = demoPatient ? { id: demoPatient.globalHealthId, pass: demoPatient.password } : { id: 'N/A', pass: 'N/A' };
    } else if (selectedRole === UserRole.Hospital) {
        const demoHospital = hospitals.find(h => h.status === 'active');
        demoCreds = demoHospital ? { id: demoHospital.email, pass: demoHospital.password } : { id: 'N/A', pass: 'N/A' };
    } else if (selectedRole === UserRole.Insurance) {
        const demoProvider = insuranceProviders.find(i => i.status === 'active');
        demoCreds = demoProvider ? { id: demoProvider.adminUsername, pass: demoProvider.password } : { id: 'N/A', pass: 'N/A' };
    } else {
        const roleKey = selectedRole.toLowerCase() as keyof typeof MOCK_CREDENTIALS;
        demoCreds = MOCK_CREDENTIALS[roleKey];
    }
    
    return (
        <div>
            <h2 className="text-xl font-semibold text-center text-slate-800">Sign in to your {selectedRole} account</h2>
            <div className="mt-4 p-3 bg-slate-50 rounded-lg text-xs text-slate-500">
                <p className="font-bold">Demo Credentials for an <span className="text-green-600">active</span> {selectedRole}:</p>
                <p><b>{selectedRole === UserRole.Hospital ? "Email" : "ID/Username"}:</b> <code>{demoCreds.id}</code></p>
                <p><b>Password:</b> <code>{demoCreds.pass}</code></p>
            </div>
            <form className="mt-6 space-y-6" onSubmit={handleSubmit}>
                <InputField
                    id="login-id"
                    label={selectedRole === UserRole.Patient ? "Global Health ID" : (selectedRole === UserRole.Hospital ? "Email" : "Username")}
                    type="text"
                    value={id}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setId(e.target.value)}
                />
                <PasswordField
                    id="password"
                    label="Password"
                    value={password}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                />
                {error && <p className="text-sm text-red-600">{error}</p>}
                <div>
                    <button type="submit" className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
                        Sign In
                    </button>
                </div>
            </form>
            <p className="mt-6 text-center text-sm text-slate-600">
                First time user?{' '}
                <button onClick={() => setIsSignUp(true)} className="font-medium text-primary-600 hover:text-primary-500">
                    Create an account
                </button>
            </p>
        </div>
    );
};


const SignUpForm = ({ onSignUp, onHospitalSignUp, setIsSignUp, selectedRole }: { 
    onSignUp: (patient: Omit<Patient, 'status'>) => void; 
    onHospitalSignUp: (hospital: Omit<Hospital, 'id' | 'status'>) => void;
    setIsSignUp: (isSignUp: boolean) => void; 
    selectedRole: UserRole; 
}) => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);

    // Form state
    const [fullName, setFullName] = useState('');
    const [dob, setDob] = useState('');
    const [hospitalName, setHospitalName] = useState('');
    const [hospitalEmail, setHospitalEmail] = useState('');
    const [username, setUsername] = useState('');
    const [adminEmail, setAdminEmail] = useState('');
    const [bloodType, setBloodType] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }
        if(password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
        }
        
        if (selectedRole === UserRole.Patient) {
             const newPatient: Omit<Patient, 'status'> = {
                name: fullName,
                dob,
                bloodType,
                password,
                globalHealthId: `GHID-${Math.random().toString(16).slice(2, 6).toUpperCase()}-${Math.random().toString(16).slice(2, 6).toUpperCase()}-${Math.random().toString(16).slice(2, 6).toUpperCase()}-${Math.random().toString(16).slice(2, 6).toUpperCase()}`,
                records: { vitals: [], testReports: [], prescriptions: [], scanReports: [] }
             };
             onSignUp(newPatient);
             setIsSubmitted(true);
        } else if (selectedRole === UserRole.Hospital) {
            const newHospital: Omit<Hospital, 'id' | 'status'> = {
                name: hospitalName,
                email: hospitalEmail,
                password,
            };
            onHospitalSignUp(newHospital);
            setIsSubmitted(true);
        } else {
            // For demo purposes, we'll show an alert and not create a new user.
            alert(`Sign up for ${selectedRole} is a restricted process. This form is for demonstration only.`);
            setIsSignUp(false);
        }
    };

    if (isSubmitted) {
        return (
            <div className="text-center py-8">
                <h2 className="text-xl font-semibold text-slate-800">Account Created!</h2>
                <p className="mt-2 text-slate-600">Your account is now pending approval from a system administrator. You will be able to log in once it has been approved.</p>
                <button 
                    onClick={() => setIsSignUp(false)} 
                    className="mt-6 w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
                >
                    Back to Sign In
                </button>
            </div>
        )
    }

    const renderTitle = () => {
        switch (selectedRole) {
            case UserRole.Patient: return "Create your Global Health ID";
            case UserRole.Hospital: return "Register your Hospital/Clinic";
            case UserRole.Admin: return "Create a System Admin Account";
            case UserRole.Insurance: return "Register your Insurance Company";
            default: return "Create an Account";
        }
    };

    const renderFormFields = () => {
        switch (selectedRole) {
            case UserRole.Hospital:
                return <>
                    <InputField id="company-name" label="Hospital/Clinic Name" type="text" value={hospitalName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setHospitalName(e.target.value)} />
                    <InputField id="official-email" label="Official Email (used for login)" type="email" value={hospitalEmail} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setHospitalEmail(e.target.value)} />
                </>;
            case UserRole.Insurance:
                 return <>
                    <InputField id="company-name" label="Company Name" type="text" value={hospitalName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setHospitalName(e.target.value)} />
                    <InputField id="official-email" label="Official Email" type="email" value={hospitalEmail} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setHospitalEmail(e.target.value)} />
                    <InputField id="admin-username" label="Admin Username" type="text" value={username} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUsername(e.target.value)} />
                </>;
            case UserRole.Admin:
                return <>
                    <InputField id="admin-name" label="Full Name" type="text" value={fullName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFullName(e.target.value)} />
                    <InputField id="admin-username" label="Admin Username" type="text" value={username} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUsername(e.target.value)} />
                    <InputField id="admin-email" label="Admin Email" type="email" value={adminEmail} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAdminEmail(e.target.value)} />
                </>;
            case UserRole.Patient:
            default:
                return <>
                    <InputField id="full-name" label="Full Name" type="text" value={fullName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFullName(e.target.value)} autoComplete="name" />
                    <InputField id="dob" label="Date of Birth" type="date" value={dob} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDob(e.target.value)} />
                    <InputField id="blood-type" label="Blood Type (e.g., O+)" type="text" value={bloodType} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBloodType(e.target.value)} />
                </>;
        }
    };

    return (
         <div>
            <h2 className="text-xl font-semibold text-center text-slate-800">{renderTitle()}</h2>
            <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                {renderFormFields()}
                <PasswordField id="new-password" label="Password" value={password} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)} />
                <PasswordField id="confirm-password" label="Confirm Password" value={confirmPassword} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfirmPassword(e.target.value)} />
                {error && <p className="text-sm text-red-600">{error}</p>}
                <div>
                    <button type="submit" className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
                        Create Account
                    </button>
                </div>
            </form>
             <p className="mt-6 text-center text-sm text-slate-600">
                Already have an account?{' '}
                <button onClick={() => setIsSignUp(false)} className="font-medium text-primary-600 hover:text-primary-500">
                    Sign In
                </button>
            </p>
        </div>
    );
};


const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, onSignUp, onHospitalSignUp, selectedRole, onBack, patients, hospitals, insuranceProviders }) => {
  const [isSignUp, setIsSignUp] = useState(false);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-primary-500 to-teal-600 p-4">
      <div className="relative w-full max-w-md p-8 space-y-6 bg-white rounded-2xl shadow-2xl transition-all">
        <button 
            onClick={onBack} 
            className="absolute top-4 left-4 text-slate-500 hover:text-slate-800 transition-colors"
            aria-label="Go back to role selection"
        >
          <IconArrowLeft className="w-6 h-6" />
        </button>
        <div className="text-center pt-4">
          <h1 className="text-4xl font-bold text-primary-700">{selectedRole} Portal</h1>
          <p className="mt-2 text-slate-500">Your Health, Unified and Secure.</p>
        </div>
        
        {isSignUp
          ? <SignUpForm onSignUp={onSignUp} onHospitalSignUp={onHospitalSignUp} setIsSignUp={setIsSignUp} selectedRole={selectedRole} /> 
          : <LoginForm onLogin={onLogin} setIsSignUp={setIsSignUp} selectedRole={selectedRole} patients={patients} hospitals={hospitals} insuranceProviders={insuranceProviders} />}

        <p className="text-xs text-slate-400 pt-4 text-center">This is a demo application. No real data is stored.</p>
      </div>
    </div>
  );
};


export default LoginScreen;