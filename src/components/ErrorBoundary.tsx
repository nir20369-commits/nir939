import React from 'react';
import { RefreshCw, Home } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected screen error',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('App ErrorBoundary caught:', error, info.componentStack);
  }

  handleRecover = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-[#FFF9F0] flex items-center justify-center p-6 text-center select-none">
          <div className="max-w-sm w-full bg-white rounded-3xl p-6 border-2 border-amber-300 shadow-xl space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-100 mx-auto flex items-center justify-center text-4xl">
              🧸
            </div>
            <h2 className="text-xl font-black text-slate-900">
              Oops! Tiny Hiccup
            </h2>
            <p className="text-xs font-semibold text-slate-600 leading-relaxed">
              Let&apos;s jump right back into the playroom. Your stars and drawings are safely saved!
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={this.handleRecover}
                className="cartoon-btn-3d flex-1 min-h-[44px] px-4 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black border-b-3 border-emerald-700 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Back to Playroom</span>
              </button>
              <button
                type="button"
                onClick={this.handleReload}
                className="cartoon-btn-3d min-h-[44px] px-3.5 py-2.5 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-black border-b-3 border-amber-300 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
