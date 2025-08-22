import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ApolloProvider } from '@apollo/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import client from './lib/apollo.ts'
import { initializeCachePersistence } from './lib/cachePersistence';
import { Toaster } from 'react-hot-toast';

// Service Worker Registration
const registerServiceWorker = async () => {
  if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      console.log('Service Worker registered successfully:', registration);
      
      // Listen for updates
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New content is available, prompt user to refresh
              if (confirm('New version available! Refresh to update?')) {
                window.location.reload();
              }
            }
          });
        }
      });
    } catch (error) {
      console.error('Service Worker registration failed:', error);
    }
  }
};

// Initialize app with performance optimizations
const initializeApp = async () => {
  try {
    // Initialize cache persistence
    await initializeCachePersistence();
    console.log('Cache persistence initialized');
    
    // Register service worker
    await registerServiceWorker();
    
    // Render app
    const renderApp = () => (
      <StrictMode>
        <ApolloProvider client={client}>
          <BrowserRouter>
            <App />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
                success: {
                  duration: 3000,
                  iconTheme: {
                    primary: '#4ade80',
                    secondary: '#fff',
                  },
                },
                error: {
                  duration: 5000,
                  iconTheme: {
                    primary: '#ef4444',
                    secondary: '#fff',
                  },
                },
              }}
            />
          </BrowserRouter>
        </ApolloProvider>
      </StrictMode>
    );
    
    createRoot(document.getElementById('root')!).render(renderApp());
  } catch (error) {
    console.error('Failed to initialize app:', error);
    
    // Render app without optimizations if initialization fails
    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        <ApolloProvider client={client}>
          <BrowserRouter>
            <App />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
                success: {
                  duration: 3000,
                  iconTheme: {
                    primary: '#4ade80',
                    secondary: '#fff',
                  },
                },
                error: {
                  duration: 5000,
                  iconTheme: {
                    primary: '#ef4444',
                    secondary: '#fff',
                  },
                },
              }}
            />
          </BrowserRouter>
        </ApolloProvider>
      </StrictMode>
    );
  }
};

// Start the app
initializeApp();
