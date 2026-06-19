/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { 
  Search, 
  Filter, 
  Phone, 
  MessageSquare, 
  MapPin, 
  Store, 
  Box, 
  CheckCircle,
  ChevronDown,
  Edit2,
  Trash
} from 'lucide-react';
import { Shipment, ShipmentStatus } from '../types';

interface ManifestViewProps {
  shipments: Shipment[];
  whatsappTemplate: string;
  onUpdateStatus: (id: string, status: ShipmentStatus, partialPieces?: number, partialValue?: number) => void;
  onEditShipment: (shipment: Shipment) => void;
  onDeleteShipment: (id: string) => void;
  onOpenPartial: (shipment: Shipment) => void;
}

export default function ManifestView({ 
  shipments, 
  whatsappTemplate, 
  onUpdateStatus, 
  onEditShipment, 
  onDeleteShipment,
  onOpenPartial
}: ManifestViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | ShipmentStatus>('all');
  const [openStatusMenu, setOpenStatusMenu] = useState<string | null>(null);
  const [showFilterMenu, setShowFilterMenu] = useState(false);

  // Status lists for the filter chips
  const filters: { id: 'all' | ShipmentStatus; label: string }[] = [
    { id: 'all', label: 'الكل' },
    { id: 'postponed', label: 'مؤجل' },
    { id: 'delivered', label: 'تم التسليم' },
    { id: 'no_answer', label: 'لا يرد' },
    { id: 'rejected', label: 'مرفوض' },
    { id: 'partial', label: 'استلام جزئي' },
  ];

  // Map status values to appropriate labels/color configurations
  const statusConfig: Record<ShipmentStatus, { label: string; textClass: string; bgClass: string; borderClass: string }> = {
    pending: { label: 'متبقي', textClass: 'text-indigo-600', bgClass: 'bg-indigo-50', borderClass: 'border-r-indigo-400' },
    delivered: { label: 'تم التسليم', textClass: 'text-[#006c49]', bgClass: 'bg-[#6cf8bb]/20', borderClass: 'border-r-[#006c49]' },
    postponed: { label: 'مؤجل', textClass: 'text-[#784b00]', bgClass: 'bg-[#ffddb8]/30', borderClass: 'border-r-[#ffb95f]' },
    no_answer: { label: 'لا يرد', textClass: 'text-slate-600', bgClass: 'bg-slate-100', borderClass: 'border-r-[#737686]' },
    rejected: { label: 'مرفوض', textClass: 'text-red-700', bgClass: 'bg-red-50', borderClass: 'border-r-[#ba1a1a]' },
    partial: { label: 'استلام جزئي', textClass: 'text-blue-700', bgClass: 'bg-blue-50', borderClass: 'border-r-[#004ac6]' },
  };

  // Filter shipments based on search index and selected tab filter
  const filteredShipments = shipments.filter(shipment => {
    const matchesSearch = 
      shipment.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      shipment.phone.includes(searchTerm) ||
      shipment.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      shipment.id.includes(searchTerm);

    if (activeFilter === 'all') {
      return matchesSearch;
    }
    return matchesSearch && shipment.status === activeFilter;
  });

  // Action helper: dial client directly
  const handleCall = (phoneNumber: string) => {
    window.open(`tel:${phoneNumber}`, '_self');
  };

  // Action helper: direct to WhatsApp with pre-filled customized message
  const handleWhatsApp = (shipment: Shipment) => {
    let customText = whatsappTemplate.replace(/{اسم_العميل}/g, shipment.clientName);
    const encodedText = encodeURIComponent(customText);
    // Egyptian phone prefix check, Egyptian numbers start mostly with 01
    const cleanPhone = shipment.phone.startsWith('0') 
      ? `2${shipment.phone}` 
      : shipment.phone;
    window.open(`https://wa.me/${cleanPhone}/?text=${encodedText}`, '_blank');
  };

  // Action helper: map address destination locally or on standard browser
  const handleMap = (address: string) => {
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`, '_blank');
  };

  // Open the partial delivery modal via App.tsx (rendered at top level for proper overlay)
  const handleOpenPartialForm = (shipment: Shipment) => {
    setOpenStatusMenu(null);
    onOpenPartial(shipment);
  };

  return (
    <div id="manifest-view-container" className="flex flex-col gap-4 animate-fade-in text-right" dir="rtl">
      
      {/* 1. Search and Filter input widgets */}
      <section className="flex gap-2 items-center" id="search-section">
        <div className="relative flex-1" id="search-input-wrapper">
          <input
            id="search-input"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-slate-200 text-slate-800 text-sm rounded-2xl pl-4 pr-11 py-3.5 focus:outline-none focus:ring-2 focus:ring-[#004ac6] focus:border-transparent transition-all shadow-sm placeholder:text-slate-400"
            placeholder="بحث بالاسم، رقم الهاتف أو العنوان"
          />
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 pointer-events-none" />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')} 
              className="absolute left-4 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 bg-slate-100 rounded-full w-5 h-5 flex items-center justify-center font-bold"
              id="clear-search-btn"
            >
              ✕
            </button>
          )}
        </div>
        <div className="relative">
          <button
            id="manifest-filter-shortcut-btn"
            onClick={() => setShowFilterMenu(!showFilterMenu)}
            className={`p-3.5 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center justify-center active:scale-95 ${
              activeFilter !== 'all' ? 'bg-[#2563eb] text-white' : 'bg-[#004ac6] text-white'
            }`}
            title="تصفية"
          >
            <Filter className="w-5 h-5" />
          </button>

          {showFilterMenu && (
            <div className="absolute left-0 mt-1.5 w-36 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-50 text-xs animate-slide-up">
              <div className="px-2 pb-1 mb-1 border-b border-slate-100 font-bold text-slate-400 text-[10px]">تصفية حسب</div>
              {filters.map((f) => (
                <button
                  key={f.id}
                  onClick={() => { setActiveFilter(f.id); setShowFilterMenu(false); }}
                  className={`w-full text-right px-3 py-1.5 hover:bg-slate-50 flex items-center justify-between ${
                    activeFilter === f.id ? 'text-[#004ac6] font-bold' : 'text-slate-700'
                  }`}
                >
                  <span>{f.label}</span>
                  {activeFilter === f.id && <span className="w-1.5 h-1.5 rounded-full bg-[#004ac6]" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 2. Status Filter horizontal Tabs */}
      <section className="w-full overflow-x-auto no-scrollbar py-1" id="filter-tabs-wrapper">
        <div className="flex gap-2 w-max" id="filters-container">
          {filters.map((filter) => {
            const isSelected = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                id={`filter-chip-${filter.id}`}
                onClick={() => setActiveFilter(filter.id)}
                className={`px-4 py-2 rounded-full text-[13px] font-semibold tracking-wide transition-all duration-200 whitespace-nowrap active:scale-95 ${
                  isSelected 
                    ? 'bg-[#004ac6] text-white shadow-sm scale-105' 
                    : 'bg-white border border-slate-100 text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Shipments List */}
      <div className="flex flex-col gap-3 pb-24" id="shipments-list-wrapper">
        {filteredShipments.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-200 text-slate-400 font-semibold" id="empty-results-fallback">
            <Box className="w-10 h-10 mx-auto mb-2 text-slate-300" />
            <p>لا توجد شحنات مطابقة للبحث الحالي</p>
          </div>
        ) : (
          filteredShipments.map((shipment) => {
            const config = statusConfig[shipment.status] || statusConfig.pending;
            const isMenuOpen = openStatusMenu === shipment.id;

            return (
              <article
                key={shipment.id}
                id={`shipment-card-${shipment.id}`}
                className={`bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden relative flex flex-col p-4 gap-3.5 transition-all hover:shadow-md border-r-4 ${config.borderClass}`}
              >
                {/* Header: Name, date, status, quick settings action */}
                <div className="flex justify-between items-start" id={`card-header-${shipment.id}`}>
                  <div>
                    <h3 className="font-bold text-[16px] text-slate-800" id={`shipment-client-${shipment.id}`}>{shipment.clientName}</h3>
                    <p className="text-[11px] text-slate-400 font-mono mt-0.5" id={`shipment-date-${shipment.id}`}>{shipment.date}</p>
                  </div>
                  
                  <div className="flex items-center gap-1.5" id={`card-badges-${shipment.id}`}>
                    <div className="relative">
                      {/* Interactive Status Changer Dropdown Header */}
                      <button
                        id={`status-badge-trigger-${shipment.id}`}
                        onClick={() => setOpenStatusMenu(isMenuOpen ? null : shipment.id)}
                        className={`${config.bgClass} ${config.textClass} text-[11px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 border border-transparent hover:border-slate-200 transition-colors cursor-pointer`}
                      >
                        <span>{config.label}</span>
                        {shipment.status === 'partial' && (
                          <span className="text-[10px] bg-blue-600/10 px-1 py-0.5 rounded-sm">
                            ({shipment.deliveredPieces || 0}/{shipment.pieces || 0})
                          </span>
                        )}
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>

                      {/* Dropdown status lists */}
                      {isMenuOpen && (
                        <div 
                          id={`status-dropdown-${shipment.id}`}
                          className="absolute left-0 mt-1.5 w-36 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-40 text-xs text-slate-700 animate-slide-up"
                        >
                          <div className="px-2 pb-1 mb-1 border-b border-slate-100 font-bold text-slate-400 text-[10px]">تعديل الحالة</div>
                          {(['delivered', 'postponed', 'no_answer', 'rejected', 'partial'] as ShipmentStatus[]).map((st) => (
                            <button
                              key={st}
                              id={`status-option-${shipment.id}-${st}`}
                              onClick={() => {
                                setOpenStatusMenu(null);
                                if (st === 'partial') {
                                  onOpenPartial(shipment);
                                } else {
                                  onUpdateStatus(shipment.id, st);
                                }
                              }}
                              className="w-full text-right px-3 py-1.5 hover:bg-slate-50 flex items-center justify-between"
                            >
                              <span>{statusConfig[st].label}</span>
                              {shipment.status === st && <span className="w-1.5 h-1.5 rounded-full bg-[#004ac6]" />}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Operational controls */}
                    <div className="flex gap-1" id={`operational-buttons-${shipment.id}`}>
                      <button
                        id={`btn-edit-${shipment.id}`}
                        onClick={() => onEditShipment(shipment)}
                        className="text-slate-400 hover:text-blue-600 p-1 rounded-lg hover:bg-slate-50"
                        title="تعديل"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        id={`btn-delete-${shipment.id}`}
                        onClick={() => {
                          if (confirm('هل أنت متأكد من حذف هذه الشحنة نهائياً؟')) {
                            onDeleteShipment(shipment.id);
                          }
                        }}
                        className="text-slate-400 hover:text-red-600 p-1 rounded-lg hover:bg-slate-50"
                        title="حذف"
                      >
                        <Trash className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                <hr className="border-slate-100" />

                {/* Content: Phone, address, package identification */}
                <div className="flex flex-col gap-2 font-medium" id={`card-details-${shipment.id}`}>
                  <div className="flex items-center gap-2.5 text-slate-700">
                    <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="text-sm font-mono tracking-wide text-left" dir="ltr">{shipment.phone}</span>
                  </div>
                  
                  <div className="flex items-start gap-2.5 text-slate-500 text-xs leading-relaxed">
                    <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    <p className="line-clamp-2">{shipment.address}</p>
                  </div>

                  <div className="flex items-center gap-2 text-slate-500 text-xs mt-1">
                    <Store className="w-4 h-4 text-slate-400" />
                    <span>شركة المنتج: <strong className="text-slate-800 font-semibold">{shipment.manufacturer}</strong></span>
                    <span className="text-slate-300">|</span>
                    <span className="text-slate-400 font-mono">شحنة #{shipment.id}</span>
                  </div>

                  <div className="flex items-center gap-2 text-slate-500 text-xs">
                    <Box className="w-4 h-4 text-slate-400" />
                    <span>الكمية: <strong className="text-blue-600 font-bold">{shipment.pieces || 0} قطعة</strong></span>
                    {shipment.orderValue && (
                      <>
                        <span className="text-slate-300">|</span>
                        <span>قيمة الطلب: <strong className="text-slate-800 font-semibold">{shipment.orderValue} ج.م</strong></span>
                      </>
                    )}
                  </div>

                  {shipment.notes && (
                    <div className="bg-slate-50/50 rounded-lg p-2.5 mt-1 border border-slate-100 text-[11px] text-slate-500 leading-relaxed" id={`card-notes-${shipment.id}`}>
                      <strong>ملاحظات:</strong> {shipment.notes}
                    </div>
                  )}

                  {/* Partial stats details row if actual */}
                  {shipment.status === 'partial' && (
                    <div className="bg-blue-50/20 border-r-2 border-r-blue-400 p-2.5 rounded-lg flex justify-between items-center text-xs text-blue-700" id={`partial-details-banner-${shipment.id}`}>
                      <span>المستلم: <strong>({shipment.deliveredPieces || 0} من {shipment.pieces || 0}) قطع</strong></span>
                      <span>سعر المستلم: <strong>{shipment.deliveredValue || 0} ج.م</strong></span>
                    </div>
                  )}
                </div>

                {/* Footer buttons row */}
                <div className="grid grid-cols-3 gap-2 mt-1.5 pt-2 border-t border-slate-100" id={`card-actions-${shipment.id}`}>
                  <button
                    id={`btn-call-${shipment.id}`}
                    onClick={() => handleCall(shipment.phone)}
                    className="bg-slate-50 hover:bg-slate-100 text-[#004ac6] font-semibold text-xs py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-colors border border-transparent hover:border-slate-200"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>اتصال</span>
                  </button>

                  <button
                    id={`btn-whatsapp-${shipment.id}`}
                    onClick={() => handleWhatsApp(shipment)}
                    className="bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#00714d] font-semibold text-xs py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-colors border border-transparent hover:border-emerald-200"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>واتساب</span>
                  </button>

                  <button
                    id={`btn-map-${shipment.id}`}
                    onClick={() => handleMap(shipment.address)}
                    className="bg-slate-50 hover:bg-slate-100 text-[#004ac6] font-semibold text-xs py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-colors border border-transparent hover:border-slate-200"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>خريطة</span>
                  </button>
                </div>

                {/* If delivered state, overlay simple success tag */}
                {shipment.status === 'delivered' && (
                  <div className="absolute left-4 bottom-22 flex items-center gap-1 bg-[#6cf8bb]/10 text-[#006c49] text-[10px] font-bold px-2 py-1 rounded-full border border-emerald-300" id={`delivered-badge-${shipment.id}`}>
                    <CheckCircle className="w-3 h-3 text-[#006c49]" />
                    <span>مكتملة</span>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>

    </div>
  );
}
