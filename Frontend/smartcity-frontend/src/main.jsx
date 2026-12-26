import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import 'leaflet/dist/leaflet.css';
import './styles/index.css';
import App from './App.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { AuthProvider } from './context/AuthContext.jsx';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      refetchOnWindowFocus: false,
      // Don't retry 4xx answers (wrong id, forbidden...): they will not change on a retry.
      retry: (failureCount, error) => {
        const status = error && error.response ? error.response.status : 0;
        if (status >= 400 && status < 500) return false;
        return failureCount < 1;
      },
    },
  },
});

// StrictMode is intentionally not used: it double-mounts components in development,
// which Leaflet maps handle poorly.
ReactDOM.createRoot(document.getElementById('root')).render(
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <App />
          <Toaster
            position="top-center"
            toastOptions={{
              duration: 4000,
              style: { fontFamily: 'var(--font-body)', fontSize: '14.5px', maxWidth: 460 },
            }}
          />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </ErrorBoundary>
);
