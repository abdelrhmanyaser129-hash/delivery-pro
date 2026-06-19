/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ArrowRight, 
  User, 
  Phone, 
  MapPin, 
  Box, 
  Archive, 
  Calendar, 
  Save,
  AlertCircle
} from 'lucide-react';
import { Shipment, ShipmentStatus } from '../types';

interface AddShipmentViewProps {
  editTarget: Shipment | null;
  onSave: (shipment: Omit<Shipment, 'id'> & { id?: string }) => void;
  onCancel: () => void;
}

export default function AddShipmentView({ editTarget, onSave, onCancel }: AddShipmentViewProps) {
  // Local form inputs
  const [clientName, setClientName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [orderValue, setOrderValue] = useState<string>('');
  const [pieces, setPieces] = useState<string>('1');
  const [manufacturer, setManufacturer] = useState('');
  const [shippingCompany, setShippingCompany] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState<ShipmentStatus>('pending');
  const [deliveredPieces, setDeliveredPieces] = useState<string>('');
  const [deliveredValue, setDeliveredValue] = useState<string>('');
  const [errorText, setErrorText] = useState('');

  // Handle pre-populating inputs when editing an existing shipment
  useEffect(() => {
    if (editTarget) {
      setClientName(editTarget.clientName);
      setPhoneNumber(editTarget.phone);
      setAddress(editTarget.address);
      setOrderValue(editTarget.orderValue ? String(editTarget.orderValue) : '');
      setPieces(editTarget.pieces ? String(editTarget.pieces) : '1');
      setManufacturer(editTarget.manufacturer);
      setShippingCompany(editTarget.shippingCompany);
      setNotes(editTarget.notes);
      setDate(editTarget.date);
      setStatus(editTarget.status);
      setDeliveredPieces(editTarget.deliveredPieces ? String(editTarget.deliveredPieces) : '');
      setDeliveredValue(editTarget.deliveredValue ? String(editTarget.deliveredValue) : '');
    } else {
      setClientName('');
      setPhoneNumber('');
      setAddress('');
      setOrderValue('');
      setPieces('1');
      setManufacturer('');
      setShippingCompany('');
      setNotes('');
      setDeliveredPieces('');
      setDeliveredValue('');

      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      setDate(`${yyyy}-${mm}-${dd}`);

      setStatus('pending');
    }
    setErrorText('');
  }, [editTarget]);

  // Form submission handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');

    // Validations
    if (!clientName.trim()) {
      setErrorText('يرجى كتابة اسم العميل');
      return;
    }
    if (!phoneNumber.trim()) {
      setErrorText('يرجى كتابة رقم الهاتف');
      return;
    }
    // Simple Egyptian phone validate if matches
    if (phoneNumber.trim().length < 10) {
      setErrorText('يرجى كتابة رقم هاتف صالح (مثال: 01012345678)');
      return;
    }
    if (!address.trim()) {
      setErrorText('يرجى كتابة عنوان العميل بالتفصيل');
      return;
    }
    if (!shippingCompany.trim()) {
      setErrorText('يرجى كتابة شركة الشحن المختصة');
      return;
    }

    const payload: Omit<Shipment, 'id'> & { id?: string } = {
      clientName: clientName.trim(),
      phone: phoneNumber.trim(),
      address: address.trim(),
      orderValue: orderValue ? Number(orderValue) : null,
      pieces: pieces ? Number(pieces) : 1,
      manufacturer: manufacturer.trim(),
      shippingCompany: shippingCompany.trim(),
      notes: notes.trim(),
      date,
      status,
    };

    if (status === 'partial') {
      payload.deliveredPieces = deliveredPieces ? Number(deliveredPieces) : undefined;
      payload.deliveredValue = deliveredValue ? Number(deliveredValue) : undefined;
    }

    if (editTarget) {
      payload.id = editTarget.id;
    }

    onSave(payload);
  };

  return (
    <div id="add-shipment-container" className="flex flex-col gap-5 animate-fade-in text-right pb-24" dir="rtl">
      
      {/* Header bar with Back button */}
      <header className="flex justify-between items-center h-14 w-full bg-transparent text-[#004ac6] border-b border-slate-100" id="add-header">
        <button 
          id="btn-add-back"
          onClick={onCancel}
          className="p-1.5 rounded-full hover:bg-slate-100 transition-colors flex items-center justify-center text-slate-500"
          title="رجوع"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-slate-800" id="add-header-title">
          {editTarget ? 'تعديل الشحنة' : 'إضافة شحنة جديدة'}
        </h1>
        <div className="w-8" /> {/* Spacer */}
      </header>

      {/* Validation alert banner if fails */}
      {errorText && (
        <div id="validation-alert" className="bg-red-50 border-r-4 border-red-500 p-3.5 rounded-xl flex items-center gap-2.5 text-xs text-red-700 animate-pulse">
          <AlertCircle className="w-4.5 h-4.5 text-red-500 shrink-0" />
          <span className="font-semibold">{errorText}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} id="shipment-form" className="space-y-5">
        
        {/* SECTION 1: Customer Data */}
        <section className="space-y-3" id="form-customer-section">
          <h2 className="font-bold text-sm text-[#004ac6] flex items-center gap-1.5" id="customer-h2">
            <User className="w-4.5 h-4.5" />
            <span>بيانات العميل</span>
          </h2>

          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-50 space-y-4" id="customer-card">
            {/* Customer Name */}
            <div className="space-y-1">
              <label className="text-xs text-slate-500 font-semibold block">اسم العميل <span className="text-red-500">*</span></label>
              <div className="relative">
                <input
                  id="input-name"
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full rounded-xl border-slate-200 bg-slate-50/50 text-slate-800 focus:border-[#004ac6] focus:ring-1 focus:ring-[#004ac6] px-4 py-3.5 text-sm transition-all placeholder:text-slate-400"
                  placeholder="اكتب اسم العميل"
                  required
                />
              </div>
            </div>

            {/* Customer Phone */}
            <div className="space-y-1">
              <label className="text-xs text-slate-500 font-semibold block">رقم الهاتف <span className="text-red-500">*</span></label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-mono tracking-wider pointer-events-none">
                  <Phone className="w-4 h-4" />
                </span>
                <input
                  id="input-phone"
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value.replace(/[^0-9+]/g, ''))}
                  className="w-full rounded-xl border-slate-200 bg-slate-50/50 text-slate-800 focus:border-[#004ac6] focus:ring-1 focus:ring-[#004ac6] pl-11 pr-4 py-3.5 text-sm font-mono text-left transition-all placeholder:text-slate-300"
                  dir="ltr"
                  placeholder="01xxxxxxxxxx"
                  required
                />
              </div>
            </div>

            {/* Address Details */}
            <div className="space-y-1">
              <label className="text-xs text-slate-500 font-semibold block">العنوان <span className="text-red-500">*</span></label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <MapPin className="w-4 h-4" />
                </span>
                <input
                  id="input-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-xl border-slate-200 bg-slate-50/50 text-slate-800 focus:border-[#004ac6] focus:ring-1 focus:ring-[#004ac6] pl-11 pr-4 py-3.5 text-sm transition-all placeholder:text-slate-400"
                  placeholder="اكتب العنوان بالتفصيل"
                  required
                />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Shipment Details */}
        <section className="space-y-3" id="form-shipment-section">
          <h2 className="font-bold text-sm text-[#004ac6] flex items-center gap-1.5" id="shipment-h2">
            <Archive className="w-4.5 h-4.5" />
            <span>بيانات الشحنة</span>
          </h2>

          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-50 space-y-4 border-r-4 border-r-[#004ac6]" id="shipment-card">
            {/* Order value */}
            <div className="space-y-1">
              <label className="text-xs text-slate-500 font-semibold block">قيمة الطلب (ج.م)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs pointer-events-none">ج.م</span>
                <input
                  id="input-val"
                  type="number"
                  value={orderValue}
                  onChange={(e) => setOrderValue(e.target.value)}
                  className="w-full rounded-xl border-slate-200 bg-slate-50/50 text-slate-800 focus:border-[#004ac6] focus:ring-1 focus:ring-[#004ac6] pl-12 pr-4 py-3.5 text-sm transition-all placeholder:text-slate-400"
                  placeholder="اكتب قيمة الطلب"
                />
              </div>
            </div>

            {/* Total items pieces */}
            <div className="space-y-1">
              <label className="text-xs text-slate-500 font-semibold block">عدد القطع</label>
              <div className="relative">
                <input
                  id="input-pieces"
                  type="number"
                  min="1"
                  value={pieces}
                  onChange={(e) => setPieces(e.target.value)}
                  className="w-full rounded-xl border-slate-200 bg-slate-50/50 text-slate-800 focus:border-[#004ac6] focus:ring-1 focus:ring-[#004ac6] px-4 py-3.5 text-sm transition-all"
                  placeholder="اكتب عدد القطع"
                />
              </div>
            </div>

            {/* Manufacturer free text */}
            <div className="space-y-1">
              <label className="text-xs text-slate-500 font-semibold block">الشركة المصنعة</label>
              <div className="relative">
                <input
                  id="input-manufacturer"
                  type="text"
                  value={manufacturer}
                  onChange={(e) => setManufacturer(e.target.value)}
                  className="w-full rounded-xl border-slate-200 bg-slate-50/50 text-slate-800 focus:border-[#004ac6] focus:ring-1 focus:ring-[#004ac6] px-4 py-3.5 text-sm transition-all placeholder:text-slate-400"
                  placeholder="اكتب اسم الشركة المصنعة"
                />
              </div>
            </div>

            {/* Shipping company free text */}
            <div className="space-y-1">
              <label className="text-xs text-slate-500 font-semibold block">شركة الشحن <span className="text-red-500">*</span></label>
              <div className="relative">
                <input
                  id="input-shipping"
                  type="text"
                  value={shippingCompany}
                  onChange={(e) => setShippingCompany(e.target.value)}
                  className="w-full rounded-xl border-slate-200 bg-slate-50/50 text-slate-800 focus:border-[#004ac6] focus:ring-1 focus:ring-[#004ac6] px-4 py-3.5 text-sm transition-all placeholder:text-slate-400"
                  placeholder="اكتب اسم شركة الشحن"
                  required
                />
              </div>
            </div>

            {/* Notes textarea text */}
            <div className="space-y-1">
              <label className="text-xs text-slate-500 font-semibold block">ملاحظات</label>
              <textarea
                id="input-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl border-slate-200 bg-slate-50/50 text-slate-800 focus:border-[#004ac6] focus:ring-1 focus:ring-[#004ac6] px-4 py-3.5 text-sm resize-none transition-all placeholder:text-slate-400"
                placeholder="اكتب ملاحظات إضافية"
                rows={3}
              />
            </div>
          </div>
        </section>

        {/* SECTION 3: Date calendar field */}
        <section className="space-y-3" id="form-date-section">
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-50" id="date-card">
            <div className="space-y-1">
              <label className="text-xs text-slate-500 font-semibold block">تاريخ الإضافة</label>
              <div className="relative">
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <Calendar className="w-5 h-5" />
                </span>
                <input
                  id="input-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border-slate-200 bg-slate-50/80 text-slate-800 focus:border-[#004ac6] focus:ring-1 focus:ring-[#004ac6] pr-12 pl-4 py-3.5 text-sm transition-all"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Form status option - always available for new and edit */}
        <section className="space-y-3" id="form-status-section">
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-50">
            <div className="space-y-1">
              <label className="text-xs text-slate-500 font-semibold block">حالة الشحنة</label>
              <select
                id="input-status-edit"
                value={status}
                onChange={(e) => setStatus(e.target.value as ShipmentStatus)}
                className="w-full rounded-xl border-slate-200 bg-slate-50/50 text-slate-800 focus:border-[#004ac6] focus:ring-1 focus:ring-[#004ac6] px-4 py-3.5 text-sm"
              >
                <option value="pending">متبقي / قيد الانتظار</option>
                <option value="delivered">تم التسليم</option>
                <option value="postponed">مؤجل</option>
                <option value="no_answer">لا يرد</option>
                <option value="rejected">مرفوض</option>
                <option value="partial">استلام جزئي</option>
              </select>
            </div>
          </div>
        </section>

        {/* Partial delivery fields - show when status is 'partial' */}
        {status === 'partial' && (
          <section className="space-y-3 animate-slide-up" id="form-partial-section">
            <div className="bg-blue-50 border-r-4 border-r-[#004ac6] rounded-2xl p-4 shadow-sm space-y-4">
              <h3 className="font-bold text-xs text-[#004ac6] flex items-center gap-1.5">
                <Box className="w-4 h-4" />
                <span>تفاصيل الاستلام الجزئي</span>
              </h3>
              <div className="space-y-1">
                <label className="text-xs text-slate-500 font-semibold block">عدد القطع المستلمة</label>
                <input
                  id="input-delivered-pieces"
                  type="number"
                  min="1"
                  value={deliveredPieces}
                  onChange={(e) => setDeliveredPieces(e.target.value)}
                  className="w-full rounded-xl border-slate-200 bg-white text-slate-800 focus:border-[#004ac6] focus:ring-1 focus:ring-[#004ac6] px-4 py-3 text-sm"
                  placeholder="مثال: 2"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-500 font-semibold block">المبلغ المدفوع (ج.م)</label>
                <input
                  id="input-delivered-value"
                  type="number"
                  min="0"
                  value={deliveredValue}
                  onChange={(e) => setDeliveredValue(e.target.value)}
                  className="w-full rounded-xl border-slate-200 bg-white text-slate-800 focus:border-[#004ac6] focus:ring-1 focus:ring-[#004ac6] px-4 py-3 text-sm"
                  placeholder="مثال: 150"
                />
              </div>
            </div>
          </section>
        )}

        {/* 4. Sticky Bottom Action button row with space-box to avoid overlay block */}
        <div className="pt-4 pb-20" id="submit-wrapper">
          <button
            id="btn-add-submit"
            type="submit"
            className="w-full bg-[#004ac6] hover:bg-[#2563eb] text-white font-bold py-4 rounded-xl shadow-md hover:shadow-lg transition-all flex justify-center items-center gap-2 text-base active:scale-95"
          >
            <Save className="w-5 h-5" />
            <span>حفظ الشحنة</span>
          </button>
        </div>

      </form>
    </div>
  );
}
