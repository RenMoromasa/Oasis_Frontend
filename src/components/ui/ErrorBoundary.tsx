import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw, WifiOff } from 'lucide-react';
import { queryClient } from '../../lib/query';

interface Props {
  children: ReactNode;
  /** Changing this (e.g. the route path) clears the error. */
  resetKey?: string;
}

interface State {
  error: Error | null;
}

/** Catches failed page loads (data or code chunk) and offers a retry instead of a blank screen. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidUpdate(prev: Props) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null });
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[OASIS] page failed to load', error, info.componentStack);
  }

  retry = () => {
    queryClient.resetErrors();
    this.setState({ error: null });
  };

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="mx-auto flex max-w-md flex-col items-center px-6 py-20 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-red-50 text-red-600"><WifiOff className="size-6" /></span>
        <h2 className="mt-5 font-display text-xl leading-7 font-semibold text-primary">We couldn’t load this page</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{this.state.error.message}</p>
        <button onClick={this.retry} className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900">
          <RefreshCw className="size-4" /> Try again
        </button>
      </div>
    );
  }
}
