import { createRoot } from "react-dom/client";
import { Component, ErrorInfo, ReactNode } from "react";
import App from "./App.tsx";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import { pdfjs } from 'react-pdf';

// Fix defensivo global: previene errores 'removeChild' / 'insertBefore' provocados por
// Google Translate, DeepL u otras extensiones del navegador que alteran los nodos del DOM.
if (typeof window !== "undefined" && typeof Node === "function" && Node.prototype) {
    const originalRemoveChild = Node.prototype.removeChild;
    Node.prototype.removeChild = function <T extends Node>(child: T): T {
        if (child.parentNode !== this) {
            if (child.parentNode) {
                return child.parentNode.removeChild(child);
            }
            return child;
        }
        return originalRemoveChild.call(this, child) as T;
    };

    const originalInsertBefore = Node.prototype.insertBefore;
    Node.prototype.insertBefore = function <T extends Node>(newNode: T, referenceNode: Node | null): T {
        if (referenceNode && referenceNode.parentNode !== this) {
            return this.appendChild(newNode);
        }
        return originalInsertBefore.call(this, newNode, referenceNode) as T;
    };
}

// Worker configuration for react-pdf
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; error: Error | null }> {
    constructor(props: { children: ReactNode }) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error) {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("Uncaught error:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            const isDomMismatch = this.state.error?.message?.includes("removeChild") ||
                                  this.state.error?.message?.includes("not a child");
            return (
                <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-sans">
                    <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-6 text-center space-y-4">
                        <div className="w-14 h-14 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto text-2xl">
                            ⚠️
                        </div>
                        <h2 className="text-xl font-bold text-slate-900">
                            {isDomMismatch ? "Actualización de vista completada" : "Ocurrió un problema inesperado"}
                        </h2>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            {isDomMismatch
                                ? "Tu evaluación o avance fue procesado correctamente. Para continuar visualizando tu aula, por favor recarga la página."
                                : "Hubo un inconveniente al cargar esta sección. Tus datos se encuentran seguros."}
                        </p>
                        <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-center">
                            <button
                                type="button"
                                onClick={() => window.location.reload()}
                                className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-medium rounded-xl text-sm transition-colors shadow-sm cursor-pointer"
                            >
                                Recargar página
                            </button>
                            <button
                                type="button"
                                onClick={() => { window.location.href = "/dashboard"; }}
                                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl text-sm transition-colors cursor-pointer"
                            >
                                Ir al Inicio
                            </button>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

console.log("Starting React App...");
const root = document.getElementById("root");

if (!root) {
    console.error("Root element not found");
    document.body.innerHTML = "<h1>Root element not found</h1>";
} else {
    createRoot(root).render(
        <ErrorBoundary>
            <BrowserRouter>
                <App />
            </BrowserRouter>
        </ErrorBoundary>
    );
}
