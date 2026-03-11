/**
 * Environment-aware logger utility for frontend
 * Prevents sensitive information from being logged in production
 */

const isDevelopment = import.meta.env.DEV;

export const logger = {
    /**
     * Log general information (only in development)
     */
    log: (...args: any[]) => {
        if (isDevelopment) {
            console.log(...args);
        }
    },

    /**
     * Log errors (always logged, but sanitized in production)
     */
    error: (...args: any[]) => {
        if (isDevelopment) {
            console.error(...args);
        } else {
            // In production, log only generic error message
            console.error('An error occurred');
        }
    },

    /**
     * Log warnings (only in development)
     */
    warn: (...args: any[]) => {
        if (isDevelopment) {
            console.warn(...args);
        }
    },

    /**
     * Log debug information (only in development)
     */
    debug: (...args: any[]) => {
        if (isDevelopment) {
            console.debug(...args);
        }
    },

    /**
     * Log information that should always be visible
     */
    info: (...args: any[]) => {
        console.info(...args);
    },
};
