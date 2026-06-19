import { useState, useRef, ChangeEvent } from 'react';
import {
  Sliders,
  Edit3,
  Database,
  Trash2,
  Save
} from 'lucide-react';
import { Shipment } from '../types';

interface SettingsViewProps {
  whatsappTemplate: string;
  driverName: string;
  onUpdateTemplate: (text: string) => void;
  onUpdateDriverName: (name: string) => void;
  onExportData: () => void;
  onImportData: (data: Shipment[]) => void;
  onResetData: () => void;
}

export default function SettingsView({
  whatsappTemplate,
  driverName,
  onUpdateTemplate,
  onUpdateDriverName,
  onExportData,
  onImportData,
  onResetData
}: SettingsViewProps) {

  const [editingName, setEditingName] = useState(false);
  const [tempDriverName, setTempDriverName] = useState(driverName);
  const [showBackupMenu, setShowBackupMenu] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileImport = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          onImportData(parsed);
          alert('تم استيراد البيانات وتحديث السجل بنجاح!');
        } else {
          alert('الملف المرفق غير صالح، يرجى اختيار ملف JSON صحيح.');
        }
      } catch {
        alert('حدث خطأ أثناء فك ملف النسخة الاحتياطية!');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in text-right pb-24" dir="rtl">

      <section className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 space-y-4">
        <h2 className="font-bold text-slate-800 text-[16px] flex items-center gap-1.5">
          <Sliders className="w-4.5 h-4.5 text-[#004ac6]" />
          <span>الإعدادات الشخصية</span>
        </h2>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-500">اسم المندوب</label>
            {editingName ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tempDriverName}
                  onChange={(e) => setTempDriverName(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#004ac6]"
                  placeholder="اسم المندوب"
                />
                <button
                  onClick={() => {
                    if (tempDriverName.trim()) {
                      onUpdateDriverName(tempDriverName.trim());
                      setEditingName(false);
                    }
                  }}
                  className="bg-[#004ac6] text-white text-xs px-3 py-2 rounded-xl"
                >
                  <Save className="w-3.5 h-3.5 inline" /> حفظ
                </button>
              </div>
            ) : (
              <div className="flex justify-between items-center bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5">
                <span className="text-xs font-semibold text-slate-700">{driverName}</span>
                <button
                  onClick={() => setEditingName(true)}
                  className="text-blue-600 hover:text-blue-800 font-semibold text-xs flex items-center gap-1"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>تغيير</span>
                </button>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-500">رسالة واتساب الافتراضية</label>
            <textarea
              value={whatsappTemplate}
              onChange={(e) => onUpdateTemplate(e.target.value)}
              className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl p-3.5 text-xs text-slate-800 font-medium focus:border-[#004ac6] focus:ring-1 focus:ring-[#004ac6] h-28 resize-none leading-relaxed"
              placeholder="اكتب قالب رسالة واتساب للعميل..."
            />
            <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
              * يمكنك استخدام <span className="font-mono text-blue-600 bg-blue-50 px-1 py-0.5 rounded-md font-semibold">{`{اسم_العميل}`}</span> ليتم استبدالها باسم العميل المقابل تلقائياً عند النقر على إرسال.
            </p>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-2">

            <button
              onClick={() => setShowBackupMenu(!showBackupMenu)}
              className="w-full flex items-center justify-between py-2.5 hover:bg-slate-50 rounded-xl px-2 transition-colors text-right"
            >
              <div className="flex items-center gap-2.5">
                <Database className="w-5 h-5 text-slate-500" />
                <div>
                  <div className="text-xs font-bold text-slate-800">النسخ الاحتياطي</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">تصدير أو استيراد البيانات كملف JSON</div>
                </div>
              </div>
              <span className="text-slate-400 font-semibold text-xs">{showBackupMenu ? '▲' : '▼'}</span>
            </button>

            {showBackupMenu && (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex flex-col gap-2 animate-slide-up">
                <button
                  onClick={onExportData}
                  className="w-full text-right py-2 px-3 hover:bg-white rounded-lg text-xs font-semibold text-slate-700 flex items-center gap-2 border border-transparent hover:border-slate-100"
                >
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  <span>تصدير البيانات (تنزيل ملف JSON)</span>
                </button>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full text-right py-2 px-3 hover:bg-white rounded-lg text-xs font-semibold text-slate-700 flex items-center gap-2 border border-transparent hover:border-slate-100"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>استيراد بيانات من ملف JSON</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleFileImport}
                  className="hidden"
                />
              </div>
            )}

            <button
              onClick={() => {
                if (confirm('⚠️ تحذير!\nهل أنت متأكد من مسح جميع الشحنات؟ لا يمكن الرجوع عن هذه الخطوة.')) {
                  onResetData();
                }
              }}
              className="w-full flex items-center justify-between py-2.5 hover:bg-red-50 rounded-xl px-2 transition-colors text-right"
            >
              <div className="flex items-center gap-2.5">
                <Trash2 className="w-5 h-5 text-red-500" />
                <div>
                  <div className="text-xs font-bold text-red-600">مسح جميع الشحنات</div>
                  <div className="text-[10px] text-red-400 mt-0.5">حذف السجل الحالي بالكامل بدون استرجاع</div>
                </div>
              </div>
            </button>

          </div>
        </div>
      </section>
    </div>
  );
}
