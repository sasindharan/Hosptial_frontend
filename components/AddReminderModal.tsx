import React, { useState } from 'react';
import { IconX, IconCalendar } from './Icons';
import type { Reminder } from '../types';

interface AddReminderModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (newReminder: Omit<Reminder, 'id'>) => void;
}

const AddReminderModal: React.FC<AddReminderModalProps> = ({ isOpen, onClose, onAdd }) => {
    const [title, setTitle] = useState('');
    const [due, setDue] = useState('');
    const [type, setType] = useState<'medication' | 'appointment' | 'general'>('general');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title || !due) {
            alert('Please fill out all fields.');
            return;
        }
        onAdd({ title, due: new Date(due).toISOString(), type });
        handleClose(); // Close and reset modal after adding
    };

    const handleClose = () => {
        // Reset form state on close
        setTitle('');
        setDue('');
        setType('general');
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" aria-modal="true" role="dialog">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all">
                <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-slate-800 flex items-center">
                        <IconCalendar className="w-6 h-6 mr-3 text-primary-600"/>
                        Add New Reminder
                    </h2>
                    <button onClick={handleClose} className="text-slate-400 hover:text-slate-600" aria-label="Close modal">
                        <IconX className="w-6 h-6"/>
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label htmlFor="reminder-title" className="block text-sm font-medium text-slate-700">Title</label>
                        <input
                            type="text"
                            id="reminder-title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                            required
                        />
                    </div>
                     <div>
                        <label htmlFor="reminder-due" className="block text-sm font-medium text-slate-700">Due Date & Time</label>
                        <input
                            type="datetime-local"
                            id="reminder-due"
                            value={due}
                            onChange={(e) => setDue(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                            required
                        />
                    </div>
                     <div>
                        <label htmlFor="reminder-type" className="block text-sm font-medium text-slate-700">Type</label>
                        <select
                            id="reminder-type"
                            value={type}
                            onChange={(e) => setType(e.target.value as Reminder['type'])}
                            className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        >
                            <option value="general">General</option>
                            <option value="medication">Medication</option>
                            <option value="appointment">Appointment</option>
                        </select>
                    </div>
                    <div className="pt-2 flex justify-end space-x-3">
                         <button type="button" onClick={handleClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg">
                            Cancel
                        </button>
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
                            Add Reminder
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddReminderModal;