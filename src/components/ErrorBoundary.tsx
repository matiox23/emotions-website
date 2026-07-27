import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Error no controlado en la aplicación:", error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen w-screen flex flex-col items-center justify-center gap-4 bg-muted/30 text-center p-4">
          <h1 className="text-2xl font-bold text-foreground">
            Algo salió mal
          </h1>
          <p className="text-muted-foreground">
            Ocurrió un error inesperado. Intenta recargar la página.
          </p>
          <Button onClick={() => window.location.assign("/")}>
            Volver al inicio
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
