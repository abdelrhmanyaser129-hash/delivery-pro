import { Component, ReactNode, ErrorInfo } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };
  declare props: Props;

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-8 text-right" dir="rtl">
          <div className="bg-white rounded-3xl p-8 max-w-sm shadow-xl text-center">
            <div className="text-4xl mb-4">⚠️</div>
            <h2 className="text-lg font-bold text-slate-800 mb-2">حدث خطأ غير متوقع</h2>
            <p className="text-sm text-slate-500 mb-4">يرجى إعادة تحميل الصفحة</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-[#004ac6] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#2563eb] transition-colors"
            >
              إعادة تحميل
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
