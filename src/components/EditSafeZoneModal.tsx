import { API_BASE_URL } from '../config';
import React, { useState, useEffect } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { useAuth } from '../context/AuthContext';
import { Loader2 } from 'lucide-react';
import { LocationMap } from './LocationMap';

interface EditSafeZoneModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    company: any;
    existingCompanies?: any[];
}

export const EditSafeZoneModal: React.FC<EditSafeZoneModalProps> = ({ isOpen, onClose, onSuccess, company, existingCompanies }) => {
    const [safeZone, setSafeZone] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const { token } = useAuth();

    useEffect(() => {
        if (isOpen && company) {
            setSafeZone(company.safeZone || null);
        }
    }, [isOpen, company]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            // Only patch the safeZone fields
            const body = {
                _id: company._id, // API expects key for identification or just URL params
                safeZone
            };

            const response = await fetch(`${API_BASE_URL}/company`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(body)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to update safe zone');
            }

            onSuccess();
            onClose();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Edit Safe Zone: ${company?.name}`}>
            <form onSubmit={handleSubmit} className="space-y-4">
                {error && <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-lg border border-red-100 dark:border-red-800">{error}</div>}

                <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Safe Zone (Geofence)</label>
                    <div className="border border-gray-300 dark:border-slate-700 rounded-lg overflow-hidden">
                        <LocationMap
                            initialSafeZone={safeZone}
                            onZoneChange={(zone) => setSafeZone(zone)}
                            zoneLabel={company?.name}
                            existingCompanies={existingCompanies}
                        />
                    </div>
                    <p className="text-xs text-gray-500 dark:text-slate-400">Draw a polygon to define the area where students can time-in.</p>
                </div>



                <div className="flex justify-end gap-2 mt-6">
                    <Button type="button" variant="ghost" onClick={onClose} disabled={isLoading}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={isLoading} className="bg-green-600 hover:bg-green-700 text-white">
                        {isLoading ? <Loader2 className="animate-spin mr-2" size={18} /> : null}
                        Update Safe Zone
                    </Button>
                </div>
            </form>
        </Modal>
    );
};
