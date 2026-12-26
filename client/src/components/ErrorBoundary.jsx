import { Component } from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, info: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    this.setState({ error, info });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-lg mx-auto px-4 py-12">
          <div className="glass rounded-2xl p-6 space-y-4 border border-rose-500/30">
            <div className="flex items-center gap-3 text-rose-400">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h2 className="text-lg font-bold text-white">Something went wrong</h2>
            </div>
            <p className="text-xs font-mono text-rose-300 bg-surface-950/80 p-3 rounded-xl overflow-x-auto">
              {this.state.error?.message || 'Unexpected render error'}
            </p>
            {this.state.info?.componentStack && (
              <pre className="text-[10px] font-mono text-zinc-400 bg-surface-950/60 p-3 rounded-xl max-h-32 overflow-auto">
                {this.state.info.componentStack.trim()}
              </pre>
            )}
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => {
                  this.setState({ hasError: false, error: null, info: null });
                  this.props.onReset?.();
                }}
                className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reload Play
              </button>
              <button
                onClick={() => {
                  this.setState({ hasError: false, error: null, info: null });
                  this.props.onHome?.();
                }}
                className="flex-1 py-2.5 rounded-xl bg-surface-800 hover:bg-surface-700 text-zinc-200 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Home className="w-3.5 h-3.5" /> Back Home
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
