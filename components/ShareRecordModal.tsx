import React, { useState, useCallback } from 'react';
import { IconX, IconCopy, IconShare } from './Icons';

interface ShareRecordModalProps {
    isOpen: boolean;
    onClose: () => void;
    patientName: string;
    recordsMeta: string[];
}

const recordTypeDisplayNames: { [key: string]: string } = {
    vitals: 'Vitals',
    testReports: 'Test Reports',
    prescriptions: 'Prescriptions',
    scanReports: 'Scan Reports'
};

const ShareRecordModal: React.FC<ShareRecordModalProps> = ({ isOpen, onClose, patientName, recordsMeta }) => {
    const [selectedRecords, setSelectedRecords] = useState<string[]>([]);
    const [duration, setDuration] = useState<string>('86400000'); // 24 hours in ms
    const [generatedLink, setGeneratedLink] = useState<string | null>(null);
    const [isCopied, setIsCopied] = useState(false);

    const handleRecordToggle = (recordType: string) => {
        setSelectedRecords(prev =>
            prev.includes(recordType)
                ? prev.filter(r => r !== recordType)
                : [...prev, recordType]
        );
    };
    
    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedRecords(recordsMeta);
        } else {
            setSelectedRecords([]);
        }
    };

    const handleGenerateLink = () => {
        if (selectedRecords.length === 0) {
            alert('Please select at least one record type to share.');
            return;
        }
        // This is a dummy link generation for demonstration purposes.
        const shareData = {
            patient: patientName,
            records: selectedRecords,
            expires: Date.now() + parseInt(duration, 10),
        };
        const encodedData = btoa(JSON.stringify(shareData));
        const link = `${window.location.origin}/shared-record/${encodedData}`;
        setGeneratedLink(link);
    };

    const handleCopyToClipboard = useCallback(() => {
        if (generatedLink) {
            navigator.clipboard.writeText(generatedLink).then(() => {
                setIsCopied(true);
                setTimeout(() => setIsCopied(false), 2000);
            });
        }
    }, [generatedLink]);
    
    const resetAndClose = () => {
        setSelectedRecords([]);
        setDuration('86400000');
        setGeneratedLink(null);
        setIsCopied(false);
        onClose();
    };


    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" aria-modal="true" role="dialog">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg transform transition-all" >
                <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-slate-800 flex items-center">
                        <IconShare className="w-6 h-6 mr-3 text-primary-600"/>
                        Share Medical Records
                    </h2>
                    <button onClick={resetAndClose} className="text-slate-400 hover:text-slate-600" aria-label="Close modal">
                        <IconX className="w-6 h-6"/>
                    </button>
                </div>
                
                <div className="p-6">
                    {generatedLink ? (
                         <div className="text-center space-y-4">
                            <p className="text-slate-600">Your secure sharing link has been generated. It will expire based on your selection.</p>
                            <div className="relative p-3 bg-slate-100 rounded-lg">
                                <p className="text-sm text-slate-700 break-words pr-12">{generatedLink}</p>
                                <button
                                    onClick={handleCopyToClipboard}
                                    className="absolute top-1/2 right-2 -translate-y-1/2 p-2 text-slate-500 hover:bg-slate-200 rounded-md"
                                    aria-label="Copy link to clipboard"
                                >
                                    <IconCopy className="w-5 h-5"/>
                                </button>
                            </div>
                             {isCopied && <p className="text-sm text-green-600">Copied to clipboard!</p>}
                            <button
                                onClick={resetAndClose}
                                className="w-full mt-4 py-3 px-4 bg-slate-600 hover:bg-slate-700 text-white font-medium rounded-lg"
                            >
                                Close
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={(e) => { e.preventDefault(); handleGenerateLink(); }} className="space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">1. Select records to share:</label>
                                <div className="space-y-2 p-3 bg-slate-50 rounded-lg border border-slate-200">
                                     <div className="flex items-center">
                                        <input
                                            type="checkbox"
                                            id="select-all"
                                            checked={selectedRecords.length === recordsMeta.length}
                                            onChange={handleSelectAll}
                                            className="h-4 w-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500"
                                        />
                                        <label htmlFor="select-all" className="ml-2 block text-sm font-bold text-slate-800">
                                            Select All
                                        </label>
                                    </div>
                                    <hr className="border-slate-200"/>
                                    {recordsMeta.map(recordType => (
                                        <div key={recordType} className="flex items-center">
                                            <input
                                                type="checkbox"
                                                id={`record-${recordType}`}
                                                checked={selectedRecords.includes(recordType)}
                                                onChange={() => handleRecordToggle(recordType)}
                                                className="h-4 w-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500"
                                            />
                                            <label htmlFor={`record-${recordType}`} className="ml-2 block text-sm text-slate-600">
                                                {recordTypeDisplayNames[recordType] || recordType}
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            </div>

                             <div>
                                <label htmlFor="duration" className="block text-sm font-semibold text-slate-700 mb-2">2. Set sharing duration:</label>
                                <select
                                    id="duration"
                                    value={duration}
                                    onChange={(e) => setDuration(e.target.value)}
                                    className="block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                                >
                                    <option value="86400000">24 Hours</option>
                                    <option value="604800000">7 Days</option>
                                    <option value="2592000000">30 Days</option>
                                </select>
                            </div>
                            
                            <button type="submit" className="w-full py-3 px-4 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:bg-slate-300"
                                disabled={selectedRecords.length === 0}
                            >
                                Generate Secure Link
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ShareRecordModal;
