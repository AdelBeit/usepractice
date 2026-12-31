import { Component } from "react";
import type { ReactNode } from "react";

type Props = { name: string; children: ReactNode };
type State = { error: Error | null };

// Only a class component can catch an error thrown while rendering. The rest of the page keeps working.
export class ErrorBoundary extends Component<Props, State> {
   state: State = { error: null };

   static getDerivedStateFromError(error: Error): State {
      return { error };
   }

   render() {
      if (!this.state.error) return this.props.children;
      return (
         <p role="alert" className="text-sm text-(--error)">
            Could not show {this.props.name}: {this.state.error.message}
         </p>
      );
   }
}
