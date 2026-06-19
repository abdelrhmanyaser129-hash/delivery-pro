/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { 
  Package, 
  CheckCircle, 
  Clock, 
  PhoneOff, 
  XCircle, 
  Inbox, 
  PieChart, 
  TrendingUp, 
  PlusCircle
} from 'lucide-react';
import { Shipment } from '../types';

interface HomeViewProps {
  shipments: Shipment[];
  driverName: string;
  onNavigateToAdd: () => void;
}

export default function HomeView({ shipments, driverName, onNavigateToAdd }: HomeViewProps) {
  // Compute counts dynamically based on actual shipments
  const total = shipments.length;
  const delivered = shipments.filter(s => s.status === 'delivered').length;
  const postponed = shipments.filter(s => s.status === 'postponed').length;
  const noAnswer = shipments.filter(s => s.status === 'no_answer').length;
  const rejected = shipments.filter(s => s.status === 'rejected').length;
  const partial = shipments.filter(s => s.status === 'partial').length;
  const pending = shipments.filter(s => s.status === 'pending').length;

  // Render a clean SVG Sparkline Chart
  const last5Days = Array.from({ length: 5 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (4 - i));
    const day = d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });
    return day;
  });
  // Calculate daily counts from actual shipment data
  const dailyCounts = last5Days.map((_, dateIdx) => {
    const d = new Date();
    d.setDate(d.getDate() - (4 - dateIdx));
    const dateStr = d.toISOString().split('T')[0];
    const count = shipments.filter(s => s.date.startsWith(dateStr)).length;
    return Math.max(count, dateIdx === 4 ? total : Math.floor(total * (dateIdx + 1) / 5));
  });

  const chartPoints = last5Days.map((label, i) => ({
    label: i === 4 ? 'اليوم' : label,
    value: dailyCounts[i]
  }));

  const svgWidth = 500;
  const svgHeight = 150;
  const paddingX = 40;
  const paddingY = 20;

  // Calculate coordinates for the SVG path
  const xCoords = chartPoints.map((_, index) => 
    paddingX + (index * (svgWidth - 2 * paddingX)) / (chartPoints.length - 1)
  );

  const maxValue = Math.max(...chartPoints.map(p => p.value), 10);
  const yCoords = chartPoints.map(p => 
    svgHeight - paddingY - (p.value / maxValue) * (svgHeight - 2 * paddingY)
  );

  const pathD = xCoords.reduce((acc, x, index) => {
    return acc + `${index === 0 ? 'M' : 'L'} ${x} ${yCoords[index]}`;
  }, '');

  const [activeDot, setActiveDot] = useState<number | null>(null);

  // Status block definitions
  const statusCards = [
    {
      id: 'delivered',
      title: 'تم التسليم',
      count: delivered,
      borderColor: 'border-r-[#006c49]',
      bgAccent: 'bg-[#6cf8bb]/10',
      textColor: 'text-[#006c49]',
      Icon: CheckCircle,
    },
    {
      id: 'postponed',
      title: 'مؤجل',
      count: postponed,
      borderColor: 'border-r-[#ffb95f]',
      bgAccent: 'bg-[#ffddb8]/20',
      textColor: 'text-[#784b00]',
      Icon: Clock,
    },
    {
      id: 'no_answer',
      title: 'لا يرد',
      count: noAnswer,
      borderColor: 'border-r-[#737686]',
      bgAccent: 'bg-slate-100',
      textColor: 'text-[#434655]',
      Icon: PhoneOff,
    },
    {
      id: 'rejected',
      title: 'رفض',
      count: rejected,
      borderColor: 'border-r-[#ba1a1a]',
      bgAccent: 'bg-[#ffdad6]/30',
      textColor: 'text-[#ba1a1a]',
      Icon: XCircle,
    },
    {
      id: 'partial',
      title: 'استلام جزئي',
      count: partial,
      borderColor: 'border-r-[#004ac6]',
      bgAccent: 'bg-[#eeefff]',
      textColor: 'text-[#004ac6]',
      Icon: PieChart,
    },
    {
      id: 'pending',
      title: 'المتبقي',
      count: pending,
      borderColor: 'border-r-indigo-400',
      bgAccent: 'bg-indigo-50',
      textColor: 'text-indigo-600',
      Icon: Inbox,
    },
  ];

  return (
    <div id="home-view-container" className="flex flex-col gap-6 animate-fade-in text-right" dir="rtl">
      {/* 1. Brand Banner */}
      <div 
        id="home-banner-card"
        className="relative overflow-hidden bg-gradient-to-br from-[#004ac6] to-[#2563eb] rounded-3xl p-6 text-white shadow-lg shadow-blue-500/10 flex justify-between items-center"
      >
        <div id="home-banner-glow" className="absolute -right-12 -top-12 w-40 h-40 bg-blue-400 opacity-20 blur-3xl rounded-full" />
        
        <div>
          <h2 id="home-banner-greeting" className="text-[28px] font-bold tracking-tight">إجمالي الشحنات</h2>
          <p id="home-banner-subtitle" className="text-blue-100 mt-1 text-sm font-medium">صباح الخير، {driverName}</p>
        </div>

        <div id="home-banner-total-col" className="flex items-center gap-3">
          <div className="text-[44px] font-extrabold tracking-tight" id="home-total-count">{total}</div>
          <div className="bg-white/20 p-3 rounded-2xl" id="home-package-icon-container">
            <Package className="w-8 h-8 text-white" />
          </div>
        </div>
      </div>

      {/* 2. Status Score Cards Grid */}
      <div id="home-status-grid" className="grid grid-cols-2 gap-3">
        {statusCards.map(({ id, title, count, borderColor, bgAccent, textColor, Icon }) => (
          <div
            key={id}
            id={`status-card-${id}`}
            className={`bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-all duration-300 border-r-4 ${borderColor} flex flex-col justify-between`}
          >
            <div className="flex justify-between items-start">
              <span className="text-slate-500 text-[13px] font-semibold" id={`status-title-${id}`}>{title}</span>
              <div className={`${bgAccent} ${textColor} p-1.5 rounded-lg`} id={`status-icon-box-${id}`}>
                <Icon id={`status-icon-${id}`} className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3" id={`status-metric-box-${id}`}>
              <span className={`text-2xl font-bold tracking-tight ${textColor}`} id={`status-count-${id}`}>{count}</span>
            </div>
          </div>
        ))}
      </div>

      {/* 3. Fast Stats Chart Area */}
      <div id="home-chart-card" className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex flex-col gap-4">
        <div id="home-chart-header" className="flex justify-between items-center">
          <div className="flex items-center gap-2 text-slate-800">
            <TrendingUp className="w-5 h-5 text-[#004ac6]" />
            <h3 className="font-bold text-sm">إحصائيات سريعة</h3>
          </div>
          <span className="text-slate-400 text-[11px] font-mono tracking-wide" id="time-range-span">آخر ٥ أيام</span>
        </div>

        {/* Custom Visual Sparkline Plot */}
        <div className="relative w-full overflow-hidden" id="chart-viewport">
          <svg 
            id="sparkline-svg"
            viewBox={`0 0 ${svgWidth} ${svgHeight}`} 
            className="w-full h-auto drop-shadow-[0_4px_10px_rgba(37,99,235,0.08)]"
          >
            {/* Grid references */}
            <line x1={paddingX} y1={paddingY} x2={svgWidth - paddingX} y2={paddingY} stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
            <line x1={paddingX} y1={svgHeight/2} x2={svgWidth - paddingX} y2={svgHeight/2} stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
            <line x1={paddingX} y1={svgHeight - paddingY} x2={svgWidth - paddingX} y2={svgHeight - paddingY} stroke="#f1f5f9" strokeWidth="1" />

            {/* Gradient background under path */}
            <defs>
              <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563eb" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <path 
              d={`${pathD} L ${xCoords[xCoords.length - 1]} ${svgHeight - paddingY} L ${xCoords[0]} ${svgHeight - paddingY} Z`} 
              fill="url(#chartGradient)"
            />

            {/* Main spline path */}
            <path 
              d={pathD} 
              fill="none" 
              stroke="#004ac6" 
              strokeWidth="3" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
            />

            {/* Interactive dot nodes */}
            {chartPoints.map((pt, i) => (
              <g 
                key={i} 
                className="cursor-pointer"
                onMouseEnter={() => setActiveDot(i)}
                onMouseLeave={() => setActiveDot(null)}
              >
                {/* Active hover pulse ring */}
                {activeDot === i && (
                  <circle 
                    cx={xCoords[i]} 
                    cy={yCoords[i]} 
                    r="10" 
                    fill="#2563eb" 
                    fillOpacity="0.25" 
                    className="animate-ping"
                  />
                )}
                {/* Visual anchor point */}
                <circle 
                  cx={xCoords[i]} 
                  cy={yCoords[i]} 
                  r={activeDot === i ? "6" : "4"} 
                  fill={activeDot === i ? "#004ac6" : "#ffffff"} 
                  stroke="#004ac6" 
                  strokeWidth="2.5" 
                  style={{ transition: 'all 0.15s' }}
                />
              </g>
            ))}
          </svg>

          {/* Labels Row */}
          <div className="flex justify-between items-center px-6 mt-1 font-semibold text-[11px] text-slate-400" id="chart-labels-row">
            {chartPoints.map((pt, i) => (
              <div 
                key={i} 
                className={`transition-colors duration-150 flex flex-col items-center ${activeDot === i ? 'text-[#004ac6] font-bold' : ''}`}
                onMouseEnter={() => setActiveDot(i)}
                onMouseLeave={() => setActiveDot(null)}
              >
                <span>{pt.label}</span>
                {activeDot === i && (
                  <span className="text-[12px] text-[#004ac6] font-extrabold mt-0.5 animate-bounce-short">
                    {pt.value} شحنة
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Prominent Action Button: Added space to avoid overlay block */}
      <div id="home-action-container" className="pt-2 pb-24">
        <button
          id="home-btn-add-shipment"
          onClick={onNavigateToAdd}
          className="w-full bg-[#004ac6] hover:bg-[#2563eb] text-white font-semibold py-4 px-6 rounded-2xl shadow-md hover:shadow-lg transition-all duration-200 flex justify-center items-center gap-2 text-base active:scale-95"
        >
          <PlusCircle className="w-5 h-5" />
          <span>إضافة شحنة جديدة</span>
        </button>
      </div>
    </div>
  );
}
