import { useState } from 'react';
import {
  ArrowRight,
  Share2,
  Copy,
  Check,
  Smartphone,
  Truck,
  Package,
  BarChart3
} from 'lucide-react';
import { Shipment } from '../types';

interface ReportsViewProps {
  shipments: Shipment[];
  driverName: string;
}

export default function ReportsView({ shipments, driverName }: ReportsViewProps) {
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const todayFormatted = new Date().toLocaleDateString('ar-EG', {
    day: 'numeric', month: 'long', year: 'numeric'
  });

  const getCompanyShipments = (company: string) =>
    shipments.filter(s => s.shippingCompany === company);

  const companies = [...new Set(shipments.map(s => s.shippingCompany).filter(Boolean))];
  const companyLabels: Record<string, string> = { aramex: 'أرامكس', bosta: 'بوسطة' };
  const getCompanyLabel = (c: string) => companyLabels[c] || c;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return 'text-[#006c49] bg-[#6cf8bb]/10';
      case 'postponed': return 'text-[#784b00] bg-[#ffddb8]/20';
      case 'no_answer': return 'text-slate-600 bg-slate-100';
      case 'rejected': return 'text-red-700 bg-red-50';
      case 'partial': return 'text-blue-700 bg-blue-50';
      default: return 'text-indigo-600 bg-indigo-50';
    }
  };

  const compileCompanyReportString = (company: string): string => {
    const list = getCompanyShipments(company);
    if (list.length === 0) return '';

    const compDelivered = list.filter(s => s.status === 'delivered').length;
    const compPostponed = list.filter(s => s.status === 'postponed').length;
    const compNoAnswer = list.filter(s => s.status === 'no_answer').length;
    const compRejected = list.filter(s => s.status === 'rejected').length;
    const compPartial = list.filter(s => s.status === 'partial').length;
    const compValue = list.reduce((sum, s) => {
      if (s.status === 'delivered' && s.orderValue) return sum + s.orderValue;
      if (s.status === 'partial' && s.deliveredValue) return sum + s.deliveredValue;
      return sum;
    }, 0);

    let report = '📋 *' + getCompanyLabel(company) + ' - ' + todayFormatted + '*\n';
    report += '👤 المندوب: ' + driverName + '\n\n';
    report += '📊 *الإحصائيات:*\n';
    report += '▪️ إجمالي الشحنات: ' + list.length + '\n';
    report += '✅ تم التسليم: ' + compDelivered + '\n';
    report += '⏳ مؤجل: ' + compPostponed + '\n';
    report += '📞 لا يرد: ' + compNoAnswer + '\n';
    report += '❌ رفض: ' + compRejected + '\n';
    report += '📦 استلام جزئي: ' + compPartial + '\n';
    report += '💰 إجمالي التحصيل: ' + compValue + ' ج.م\n\n';

    report += '🚚 *تفاصيل الشحنات:*\n';
    list.forEach(s => {
      let statusEmoji = '⏳';
      if (s.status === 'delivered') statusEmoji = '✅';
      else if (s.status === 'postponed') statusEmoji = '⏳';
      else if (s.status === 'no_answer') statusEmoji = '📞';
      else if (s.status === 'rejected') statusEmoji = '❌';
      else if (s.status === 'partial') statusEmoji = '📦';

      report += '- ' + s.clientName + ' ' + statusEmoji;
      if (s.status === 'partial') {
        report += ' (' + (s.deliveredPieces||0) + '/' + (s.pieces||0) + ' قطعة - ' + (s.deliveredValue||0) + ' ج.م)';
      }
      report += '\n';
    });

    return report;
  };

  const handleCopy = (company: string) => {
    const text = compileCompanyReportString(company);
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(company);
      setTimeout(() => setCopiedId(null), 2500);
    });
  };

  const handleShare = (company: string) => {
    const text = compileCompanyReportString(company);
    if (navigator.share) {
      navigator.share({
        title: getCompanyLabel(company) + ' - ' + todayFormatted,
        text,
      }).catch(() => handleCopy(company));
    } else {
      handleCopy(company);
    }
  };

  const handleWhatsApp = (company: string) => {
    const text = encodeURIComponent(compileCompanyReportString(company));
    window.open('https://wa.me/?text=' + text, '_blank');
  };

  // Check which companies have shipments
  const activeCompanies = companies.filter(c => getCompanyShipments(c).length > 0);

  // Auto-select if only one company
  if (!selectedCompany && activeCompanies.length === 1) {
    setSelectedCompany(activeCompanies[0]);
  }

  // --- Company Detail View ---
  if (selectedCompany) {
    const company = selectedCompany;
    const list = getCompanyShipments(company);
    const compDelivered = list.filter(s => s.status === 'delivered').length;
    const compPostponed = list.filter(s => s.status === 'postponed').length;
    const compNoAnswer = list.filter(s => s.status === 'no_answer').length;
    const compRejected = list.filter(s => s.status === 'rejected').length;
    const compPartial = list.filter(s => s.status === 'partial').length;
    const compValue = list.reduce((sum, s) => {
      if (s.status === 'delivered' && s.orderValue) return sum + s.orderValue;
      if (s.status === 'partial' && s.deliveredValue) return sum + s.deliveredValue;
      return sum;
    }, 0);

    return (
      <div className="flex flex-col gap-4 animate-fade-in text-right pb-24" dir="rtl">

        {/* Header with back button */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSelectedCompany(null)}
            className="p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
          <div>
            <h2 className="font-bold text-slate-800 text-[16px]">{getCompanyLabel(company)}</h2>
            <p className="text-[11px] text-slate-400 font-mono">{todayFormatted}</p>
          </div>
        </div>

        {/* Stats summary */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 border-r-4 border-r-[#004ac6] space-y-4">
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-slate-50 rounded-2xl p-3 text-center">
              <span className="text-[11px] text-slate-500 font-semibold block">{'إجمالي'}</span>
              <span className="text-xl font-bold text-[#004ac6]">{list.length}</span>
            </div>
            <div className="bg-slate-50 border-r-2 border-r-[#006c49] rounded-2xl p-3 text-center">
              <span className="text-[11px] text-[#006c49] font-semibold block">{'تم التسليم'}</span>
              <span className="text-xl font-bold text-[#006c49]">{compDelivered}</span>
            </div>
            <div className="bg-slate-50 border-r-2 border-r-[#ffb95f] rounded-2xl p-3 text-center">
              <span className="text-[11px] text-[#784b00] font-semibold block">{'مؤجل'}</span>
              <span className="text-xl font-bold text-[#784b00]">{compPostponed}</span>
            </div>
            <div className="bg-slate-50 rounded-2xl p-3 text-center">
              <span className="text-[11px] text-slate-500 font-semibold block">{'لا يرد'}</span>
              <span className="text-xl font-bold text-slate-700">{compNoAnswer}</span>
            </div>
            <div className="bg-slate-50 border-r-2 border-r-red-500 rounded-2xl p-3 text-center">
              <span className="text-[11px] text-red-600 font-semibold block">{'رفض'}</span>
              <span className="text-xl font-bold text-red-600">{compRejected}</span>
            </div>
            <div className="bg-slate-50 border-l-2 border-l-[#0053db] rounded-2xl p-3 text-center">
              <span className="text-[11px] text-[#0053db] font-semibold block">{'جزئي'}</span>
              <span className="text-xl font-bold text-[#0053db]">{compPartial}</span>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
            <span className="font-bold text-[#004ac6] text-sm">{'💰 إجمالي المحصل: '}{compValue}{' ج.م'}</span>
          </div>

          {/* Action buttons for THIS company only */}
          <div className="flex gap-2">
            <button
              onClick={() => handleCopy(company)}
              className="flex-1 bg-[#004ac6] hover:bg-[#2563eb] text-white font-semibold text-xs h-11 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm active:scale-95"
            >
              {copiedId === company ? <Check className="w-4 h-4 text-emerald-200" /> : <Copy className="w-4 h-4" />}
              <span>{copiedId === company ? 'تم النسخ!' : 'نسخ التقرير'}</span>
            </button>
            <button
              onClick={() => handleShare(company)}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs h-11 rounded-xl flex items-center justify-center gap-1.5 transition-all active:scale-95"
            >
              <Share2 className="w-4 h-4" />
              <span>{'مشاركة'}</span>
            </button>
            <button
              onClick={() => handleWhatsApp(company)}
              className="flex-1 bg-[#25D366] hover:bg-emerald-600 text-white font-semibold text-xs h-11 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm active:scale-95"
            >
              <Smartphone className="w-4 h-4" />
              <span>{'واتساب'}</span>
            </button>
          </div>
        </div>

        {/* Orders list */}
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-2">
          <h3 className="font-bold text-slate-700 text-sm px-1 mb-2">{'قائمة الشحنات'}</h3>
          {list.map((s) => {
            const statusText = s.status === 'delivered' ? 'تم التسليم' :
              s.status === 'partial' ? 'استلم جزئي ' + (s.deliveredPieces||0) + ' قطعة ب ' + (s.deliveredValue||0) + ' ج.م' :
              s.status === 'postponed' ? 'مؤجل' :
              s.status === 'no_answer' ? 'لا يرد' :
              s.status === 'rejected' ? 'مرفوض' : 'متبقي';
            const statusEmoji = s.status === 'delivered' ? '✅' :
              s.status === 'partial' ? '📦' :
              s.status === 'postponed' ? '⏳' :
              s.status === 'no_answer' ? '📞' :
              s.status === 'rejected' ? '❌' : '⏳';
            return (
              <div key={s.id} className="flex items-center justify-between py-2 px-3 rounded-xl hover:bg-slate-50 border-b border-slate-50 last:border-0">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <Package className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-sm font-semibold text-slate-800 whitespace-nowrap">{s.clientName}</span>
                  <span className="text-[11px] text-slate-500 font-medium truncate">- {statusText}</span>
                </div>
                <span className="text-sm shrink-0 mr-1">{statusEmoji}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // --- Main List View (Company Selection) ---
  return (
    <div className="flex flex-col gap-4 animate-fade-in text-right pb-24" dir="rtl">

      <h2 className="font-bold text-slate-800 text-[16px] flex items-center gap-2">
        <BarChart3 className="w-5 h-5 text-[#004ac6]" />
        <span>{'التقارير'} - {todayFormatted}</span>
      </h2>

      {/* Overall summary */}
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm font-bold text-slate-800">{'إجمالي كل الشحنات'}</span>
          <span className="text-lg font-extrabold text-[#004ac6]">{shipments.length}</span>
        </div>
        <div className="flex gap-2 text-xs text-slate-500">
          <span>{'✅ '}{shipments.filter(s => s.status === 'delivered').length}{' تم التسليم'}</span>
          <span>{'📦 '}{shipments.filter(s => s.status === 'partial').length}{' جزئي'}</span>
          <span>{'⏳ '}{shipments.filter(s => s.status === 'pending' || s.status === 'postponed').length}{' متبقي'}</span>
        </div>
      </div>

      {/* Company cards - click to enter */}
      <div className="space-y-3">
        <h3 className="font-bold text-slate-700 text-sm px-1">{'اختر شركة الشحن'}</h3>

        {activeCompanies.map((company) => {
          const list = getCompanyShipments(company);
          const compDelivered = list.filter(s => s.status === 'delivered').length;
          const compPartial = list.filter(s => s.status === 'partial').length;
          const compPending = list.filter(s => s.status === 'pending').length;
          const compValue = list.reduce((sum, s) => {
            if (s.status === 'delivered' && s.orderValue) return sum + s.orderValue;
            if (s.status === 'partial' && s.deliveredValue) return sum + s.deliveredValue;
            return sum;
          }, 0);

          return (
            <button
              key={company}
              onClick={() => setSelectedCompany(company)}
              className="w-full bg-white rounded-3xl p-4 shadow-sm border border-slate-100 border-r-4 border-r-[#004ac6] text-right hover:shadow-md transition-all active:scale-[0.98]"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Truck className="w-5 h-5 text-[#004ac6]" />
                  <span className="font-bold text-slate-800">{getCompanyLabel(company)}</span>
                </div>
                <span className="text-xs font-bold text-white bg-[#004ac6] px-3 py-1 rounded-full">
                  {list.length}{' شحنة'}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <div className="flex gap-3">
                  <span className="text-[#006c49] font-semibold">{'✅ '}{compDelivered}</span>
                  <span className="text-blue-700 font-semibold">{'📦 '}{compPartial}</span>
                  <span className="text-indigo-600 font-semibold">{'⏳ '}{compPending}</span>
                </div>
                <span className="font-bold text-[#004ac6]">{'💰 '}{compValue}{' ج.م'}</span>
              </div>
            </button>
          );
        })}

        {activeCompanies.length === 0 && (
          <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-200 text-slate-400 font-semibold">
            <Package className="w-10 h-10 mx-auto mb-2 text-slate-300" />
            <p>{'لا توجد شحنات مضافة بعد'}</p>
          </div>
        )}
      </div>
    </div>
  );
}
