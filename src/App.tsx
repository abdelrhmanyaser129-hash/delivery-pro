import { useState, useEffect, useRef } from 'react';
import { Menu, User, CheckCircle } from 'lucide-react';
import { Shipment, ShipmentStatus, AppSettings } from './types';
import { INITIAL_SHIPMENTS, DEFAULT_SETTINGS } from './data';
import BottomNavBar from './components/BottomNavBar';
import HomeView from './components/HomeView';
import ManifestView from './components/ManifestView';
import AddShipmentView from './components/AddShipmentView';
import ReportsView from './components/ReportsView';
import SettingsView from './components/SettingsView';
import ErrorBoundary from './components/ErrorBoundary';

export default function App() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  const [activeTab, setActiveTab] = useState<'home' | 'shipments' | 'reports' | 'settings'>('home');
  const [preFormTab, setPreFormTab] = useState<'home' | 'shipments' | 'reports' | 'settings'>('home');
  const [isFormActive, setIsFormActive] = useState(false);
  const [editTarget, setEditTarget] = useState<Shipment | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Partial delivery modal state (rendered at App level to avoid scroll/overflow issues)
  const [partialModal, setPartialModal] = useState<{ shipment: Shipment; pieces: number; value: number } | null>(null);

  useEffect(() => {
    const savedShipments = localStorage.getItem('delivery_pro_shipments');
    const savedSettings = localStorage.getItem('delivery_pro_settings');

    if (savedShipments) {
      try {
        setShipments(JSON.parse(savedShipments));
      } catch {
        setShipments(INITIAL_SHIPMENTS);
      }
    } else {
      setShipments(INITIAL_SHIPMENTS);
      localStorage.setItem('delivery_pro_shipments', JSON.stringify(INITIAL_SHIPMENTS));
    }

    if (savedSettings) {
      try {
        setSettings(JSON.parse(savedSettings));
      } catch {
        setSettings(DEFAULT_SETTINGS);
      }
    } else {
      setSettings(DEFAULT_SETTINGS);
      localStorage.setItem('delivery_pro_settings', JSON.stringify(DEFAULT_SETTINGS));
    }
  }, []);

  const triggerToast = (msg: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToastMessage(msg);
    toastTimer.current = setTimeout(() => {
      setToastMessage(null);
      toastTimer.current = null;
    }, 3000);
  };

  const handleSaveShipment = (payload: Omit<Shipment, 'id'> & { id?: string }) => {
    let updatedList: Shipment[];

    if (payload.id) {
      updatedList = shipments.map((s) =>
        s.id === payload.id
          ? { ...s, ...payload } as Shipment
          : s
      );
      triggerToast('تم تعديل الشحنة بنجاح!');
    } else {
      const year = new Date().getFullYear();
      const randNum = Math.floor(100 + Math.random() * 900);
      const newId = `${year}/${randNum}`;

      const newShipment: Shipment = {
        ...payload,
        id: newId,
        date: payload.date || new Date().toISOString().split('T')[0],
      } as Shipment;

      updatedList = [newShipment, ...shipments];
      triggerToast('تم إضافة الشحنة بنجاح!');
    }

    setShipments(updatedList);
    localStorage.setItem('delivery_pro_shipments', JSON.stringify(updatedList));

    setIsFormActive(false);
    setEditTarget(null);
    setActiveTab(preFormTab);
  };

  const handleUpdateStatus = (id: string, status: ShipmentStatus, partialPieces?: number, partialValue?: number) => {
    const updatedList = shipments.map((s) => {
      if (s.id === id) {
        const update: Partial<Shipment> = { status };
        if (status === 'partial') {
          update.deliveredPieces = partialPieces;
          update.deliveredValue = partialValue;
        }
        return { ...s, ...update } as Shipment;
      }
      return s;
    });

    setShipments(updatedList);
    localStorage.setItem('delivery_pro_shipments', JSON.stringify(updatedList));
    triggerToast('تم تحديث حالة الشحنة!');
  };

  const handleOpenPartial = (shipment: Shipment) => {
    setPartialModal({
      shipment,
      pieces: shipment.deliveredPieces || Math.floor((shipment.pieces || 3) / 2) || 1,
      value: shipment.deliveredValue || Math.floor((shipment.orderValue || 200) / 2) || 100,
    });
  };

  const handleClosePartial = () => setPartialModal(null);

  const handleSubmitPartial = () => {
    if (partialModal) {
      handleUpdateStatus(partialModal.shipment.id, 'partial', partialModal.pieces, partialModal.value);
      setPartialModal(null);
    }
  };

  const handleEditShipment = (shipment: Shipment) => {
    setEditTarget(shipment);
    setPreFormTab(activeTab);
    setIsFormActive(true);
  };

  const handleDeleteShipment = (id: string) => {
    const updatedList = shipments.filter(s => s.id !== id);
    setShipments(updatedList);
    localStorage.setItem('delivery_pro_shipments', JSON.stringify(updatedList));
    triggerToast('تم حذف الشحنة من السجل.');
  };

  const handleUpdateTemplate = (text: string) => {
    const updatedSettings = { ...settings, whatsappTemplate: text };
    setSettings(updatedSettings);
    localStorage.setItem('delivery_pro_settings', JSON.stringify(updatedSettings));
    triggerToast('تم حفظ نموذج واتساب الجديد!');
  };

  const handleUpdateDriverName = (name: string) => {
    const updatedSettings = { ...settings, driverName: name };
    setSettings(updatedSettings);
    localStorage.setItem('delivery_pro_settings', JSON.stringify(updatedSettings));
    triggerToast('تم تعديل اسم المندوب بنجاح!');
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(shipments, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `delivery_pro_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    triggerToast('تم تصدير نسخة احتياطية كملف JSON بنجاح!');
  };

  const handleImportData = (importedList: Shipment[]) => {
    if (!Array.isArray(importedList)) return;
    setShipments(importedList);
    localStorage.setItem('delivery_pro_shipments', JSON.stringify(importedList));
    triggerToast('تم استيراد نسخة البيانات الاحتياطية!');
  };

  const handleResetData = () => {
    setShipments([]);
    localStorage.setItem('delivery_pro_shipments', JSON.stringify([]));
    triggerToast('تم مسح جميع الشحنات بنجاح!');
  };

  const getTabTitle = () => {
    if (isFormActive) {
      return editTarget ? 'تعديل الشحنة' : 'إضافة شحنة جديدة';
    }
    switch (activeTab) {
      case 'home':
        return 'الرئيسية';
      case 'shipments':
        return 'الشحنات والعملاء';
      case 'reports':
        return 'التقارير';
      case 'settings':
        return 'الإعدادات';
      default:
        return 'تتبع الشحنات';
    }
  };

  const scrollMainToTop = () => {
    const el = document.getElementById('app-main-content');
    if (el) el.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-slate-100 flex justify-center text-slate-800 font-sans antialiased">
        <div className="w-full max-w-md bg-[#f8f9ff] min-h-screen flex flex-col relative shadow-2xl overflow-x-hidden">

          {toastMessage && (
            <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-[#0b1c30] text-white px-5 py-3 rounded-full text-xs font-semibold flex items-center gap-2 shadow-lg z-50 animate-slide-down border border-slate-700 max-w-[90%]">
              <CheckCircle className="w-4 h-4 text-[#6cf8bb]" />
              <span dir="rtl">{toastMessage}</span>
            </div>
          )}

          {!isFormActive && (
            <header className="bg-white/80 backdrop-blur-md shadow-sm flex justify-between items-center px-4 h-16 w-full sticky top-0 z-40 border-b border-slate-100">
              <button
                onClick={() => { setActiveTab('settings'); scrollMainToTop(); }}
                className="text-slate-500 hover:text-slate-800 hover:bg-slate-50 p-2 rounded-full transition-colors duration-200"
              >
                <Menu className="w-5.5 h-5.5" />
              </button>

              <h1 className="text-[17px] font-extrabold text-slate-800 tracking-tight select-none">
                {getTabTitle()}
              </h1>

              <button
                onClick={() => { setActiveTab('reports'); scrollMainToTop(); }}
                className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center bg-slate-100 active:scale-90 transition-transform"
              >
                <User className="w-5 h-5 text-slate-500" />
              </button>
            </header>
          )}

          <main id="app-main-content" className="flex-1 p-4 overflow-y-auto">
            {isFormActive ? (
              <AddShipmentView
                editTarget={editTarget}
                onSave={handleSaveShipment}
                onCancel={() => {
                  setIsFormActive(false);
                  setEditTarget(null);
                  setActiveTab(preFormTab);
                }}
              />
            ) : (
              <>
                {activeTab === 'home' && (
                  <HomeView
                    shipments={shipments}
                    driverName={settings.driverName}
                    onNavigateToAdd={() => {
                      setPreFormTab('home');
                      setEditTarget(null);
                      setIsFormActive(true);
                    }}
                  />
                )}

                {activeTab === 'shipments' && (
                  <ManifestView
                    shipments={shipments}
                    whatsappTemplate={settings.whatsappTemplate}
                    onUpdateStatus={handleUpdateStatus}
                    onEditShipment={handleEditShipment}
                    onDeleteShipment={handleDeleteShipment}
                    onOpenPartial={handleOpenPartial}
                  />
                )}

                {activeTab === 'reports' && (
                  <ReportsView
                    shipments={shipments}
                    driverName={settings.driverName}
                  />
                )}

                {activeTab === 'settings' && (
                  <SettingsView
                    whatsappTemplate={settings.whatsappTemplate}
                    driverName={settings.driverName}
                    onUpdateTemplate={handleUpdateTemplate}
                    onUpdateDriverName={handleUpdateDriverName}
                    onExportData={handleExportData}
                    onImportData={handleImportData}
                    onResetData={handleResetData}
                  />
                )}
              </>
            )}
          </main>

          {!isFormActive && (
            <BottomNavBar
              activeTab={activeTab}
              setActiveTab={(tab) => {
                setActiveTab(tab);
                scrollMainToTop();
              }}
            />
          )}

          {/* Partial delivery modal - rendered at top level to avoid overflow issues */}
          {partialModal && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
              <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-xl text-right animate-slide-up" dir="rtl">
                <h4 className="font-bold text-slate-800 text-lg mb-3">تفاصيل الاستلام الجزئي</h4>

                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs text-slate-500 font-semibold block">عدد القطع المستلمة بالفعل</label>
                    <input
                      type="number"
                      min="1"
                      value={partialModal.pieces}
                      onChange={(e) => setPartialModal({ ...partialModal, pieces: Number(e.target.value) })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#004ac6]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-slate-500 font-semibold block">المبلغ المدفوع (قيمة الاستلام الجزئي ج.م)</label>
                    <input
                      type="number"
                      min="0"
                      value={partialModal.value}
                      onChange={(e) => setPartialModal({ ...partialModal, value: Number(e.target.value) })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#004ac6]"
                    />
                  </div>
                </div>

                <div className="flex gap-2.5 mt-5">
                  <button
                    onClick={handleSubmitPartial}
                    className="flex-1 bg-[#004ac6] text-white text-sm py-3 px-4 rounded-xl font-semibold hover:bg-[#2563eb]"
                  >
                    تطبيق
                  </button>
                  <button
                    onClick={handleClosePartial}
                    className="flex-1 bg-slate-100 text-slate-600 text-sm py-3 px-4 rounded-xl font-semibold hover:bg-slate-200"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </ErrorBoundary>
  );
}
