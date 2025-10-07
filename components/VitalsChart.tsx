import React, { useState, useEffect, useRef } from 'react';
import type { Vital } from '../types';
import { IconTrendingUp } from './Icons';

// This is to prevent TypeScript errors for the Chart.js library loaded from CDN
declare const Chart: any;

interface VitalsChartProps {
    vitals: Vital[];
}

const chartableVitals: Vital['type'][] = ['Blood Pressure', 'Weight', 'SPO₂', 'BMI'];

const VitalsChart: React.FC<VitalsChartProps> = ({ vitals }) => {
    const chartRef = useRef<HTMLCanvasElement>(null);
    const chartInstanceRef = useRef<any>(null);
    const [selectedVital, setSelectedVital] = useState<Vital['type']>('Blood Pressure');

    useEffect(() => {
        if (!chartRef.current || !vitals.length) return;

        const filteredVitals = vitals
            .filter(v => v.type === selectedVital)
            .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

        if (chartInstanceRef.current) {
            chartInstanceRef.current.destroy();
            chartInstanceRef.current = null;
        }
            
        const ctx = chartRef.current.getContext('2d');
        if (!ctx) return;

        if (filteredVitals.length < 2) {
            ctx.clearRect(0, 0, chartRef.current.width, chartRef.current.height);
            ctx.font = '16px sans-serif';
            ctx.fillStyle = '#94a3b8'; // slate-400
            ctx.textAlign = 'center';
            ctx.fillText('Not enough data to display a trend.', chartRef.current.width / 2, chartRef.current.height / 2);
            return;
        }

        const labels = filteredVitals.map(v => new Date(v.timestamp).toLocaleDateString());
        let datasets: any[] = [];

        if (selectedVital === 'Blood Pressure') {
            datasets = [
                {
                    label: 'Systolic',
                    data: filteredVitals.map(v => parseInt(v.value.split('/')[0], 10)),
                    borderColor: '#00A99D', // primary-500
                    backgroundColor: 'rgba(0, 169, 157, 0.1)',
                    fill: true,
                    tension: 0.3,
                },
                {
                    label: 'Diastolic',
                    data: filteredVitals.map(v => parseInt(v.value.split('/')[1], 10)),
                    borderColor: '#4f46e5', // indigo-600
                    backgroundColor: 'rgba(79, 70, 229, 0.1)',
                    fill: true,
                    tension: 0.3,
                }
            ];
        } else {
            datasets = [{
                label: selectedVital,
                data: filteredVitals.map(v => parseFloat(v.value)),
                borderColor: '#00A99D',
                backgroundColor: 'rgba(0, 169, 157, 0.1)',
                fill: true,
                tension: 0.3,
            }];
        }

        chartInstanceRef.current = new Chart(ctx, {
            type: 'line',
            data: { labels, datasets },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                    },
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        title: {
                            display: true,
                            text: filteredVitals[0]?.unit || '',
                        }
                    },
                    x: {
                         title: {
                            display: true,
                            text: 'Date',
                        }
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'index',
                },
            }
        });

        // Cleanup function
        return () => {
            if (chartInstanceRef.current) {
                chartInstanceRef.current.destroy();
            }
        };

    }, [selectedVital, vitals]);

    return (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between">
                <div className="flex items-center mb-3 sm:mb-0">
                    <IconTrendingUp className="w-5 h-5 text-slate-500 mr-3" />
                    <h3 className="text-lg font-semibold text-slate-700">Vitals Trend</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                    {chartableVitals.map(vitalType => (
                        <button
                            key={vitalType}
                            onClick={() => setSelectedVital(vitalType)}
                            className={`px-3 py-1 text-xs font-semibold rounded-full transition ${
                                selectedVital === vitalType
                                ? 'bg-primary-600 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                        >
                            {vitalType}
                        </button>
                    ))}
                </div>
            </div>
            <div className="p-4 h-80">
                <canvas ref={chartRef}></canvas>
            </div>
        </div>
    );
};

export default VitalsChart;
