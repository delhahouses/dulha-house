import React from 'react';

interface Props {
  children?: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  public override state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public override componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Uncaught error in Dulha House Atelier App:", error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  public override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#faf8f5] flex items-center justify-center p-6 font-sans">
          <div className="max-w-md w-full bg-white border border-[#C5A059]/20 rounded-md p-8 shadow-md text-center">
            <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-6 text-[#C5A059]">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h1 className="font-serif text-2xl text-neutral-900 tracking-wide uppercase mb-3">Atelier Connection Interrupted</h1>
            <p className="text-sm text-neutral-500 font-light leading-relaxed mb-6">
              Our bespoke digital catalog encountered a minor fitting deviation. Our master weavers have been notified to re-align the patterns.
            </p>
            <div className="space-y-3">
              <button
                onClick={this.handleReset}
                className="w-full bg-[#1c1c1c] text-white hover:bg-neutral-800 text-xs font-serif uppercase tracking-widest py-3.5 px-4 rounded-sm transition-all duration-300"
              >
                Return to Atelier
              </button>
              <button
                onClick={() => window.location.reload()}
                className="w-full bg-white text-neutral-800 border border-neutral-200 hover:border-neutral-400 text-xs font-mono uppercase tracking-widest py-3.5 px-4 rounded-sm transition-all duration-300"
              >
                Try Re-weaving Page
              </button>
            </div>
            {this.state.error && (
              <div className="mt-6 text-left p-3.5 bg-neutral-50 border border-neutral-200 rounded text-[10px] font-mono text-red-600 max-h-40 overflow-auto">
                {this.state.error.toString()}
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
