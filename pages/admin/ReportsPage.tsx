
import React from 'react';
import { ICONS } from '../../constants';

const ReportsPage: React.FC = () => {

    const handleGenerateReport = (reportType: string) => {
        // In a real application, this would trigger a download or API call to generate a file.
        // For this mock, we'll just log to the console.
        console.log(`Generating ${reportType} report...`);
        alert(`${reportType} report generation has been simulated. Check the console for details.`);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Generate Reports</h1>
            <p className="text-text-secondary">Export system data in various formats for analysis and record-keeping.</p>
            
            <div className="bg-surface p-6 rounded-lg shadow-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Report Card 1 */}
                    <div className="border p-4 rounded-lg flex flex-col items-start">
                        <div className="flex items-center mb-2">
                             {React.cloneElement(ICONS.admin_events, { className: 'h-6 w-6 mr-2 text-primary' })}
                             <h2 className="text-lg font-semibold">Event Participation</h2>
                        </div>
                        <p className="text-sm text-text-secondary mb-4 flex-grow">A detailed breakdown of all events, including registration numbers, attendance rates, and participant demographics.</p>
                        <button onClick={() => handleGenerateReport('Event Participation')} className="w-full mt-auto bg-primary text-white font-bold py-2 px-4 rounded-md hover:bg-primary-dark transition-colors">
                            Generate CSV
                        </button>
                    </div>

                    {/* Report Card 2 */}
                    <div className="border p-4 rounded-lg flex flex-col items-start">
                         <div className="flex items-center mb-2">
                            {React.cloneElement(ICONS.admin_users, { className: 'h-6 w-6 mr-2 text-secondary' })}
                            <h2 className="text-lg font-semibold">User Growth</h2>
                        </div>
                        <p className="text-sm text-text-secondary mb-4 flex-grow">Track user registration trends over time. Filter by role (participant, organizer) to see growth in different user segments.</p>
                         <button onClick={() => handleGenerateReport('User Growth')} className="w-full mt-auto bg-secondary text-white font-bold py-2 px-4 rounded-md hover:bg-emerald-600 transition-colors">
                            Generate PDF
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReportsPage;
