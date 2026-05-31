/**
 * Weather Forecast API Service
 * Connects to Flask backend for ensemble model predictions
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_FORECAST_API_URL || 'http://localhost:5000/api';

export const weatherForecastService = {
    /**
     * Get ensemble temperature prediction
     */
    async predict(weatherData) {
        try {
            const response = await fetch(`${API_BASE_URL}/predict`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    humidity: weatherData.main?.humidity || 50,
                    pressure_mb: weatherData.main?.pressure || 1013,
                    wind_mph: (weatherData.wind?.speed || 0) * 2.237, // convert m/s to mph
                    precipitation_in: (weatherData.rain?.['1h'] || 0) * 0.0394, // convert mm to inches
                    uv_index: weatherData.uvi || 0,
                    latitude: weatherData.coord?.lat || 0,
                    longitude: weatherData.coord?.lon || 0,
                    month: new Date().getMonth() + 1,
                    hour: new Date().getHours(),
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to get prediction');
            }

            return await response.json();
        } catch (error) {
            console.error('Prediction error:', error);
            return null;
        }
    },

    /**
     * Check API health
     */
    async health() {
        try {
            const response = await fetch(`${API_BASE_URL}/health`);
            return response.ok;
        } catch {
            return false;
        }
    },

    /**
     * Get model information
     */
    async getModelsInfo() {
        try {
            const response = await fetch(`${API_BASE_URL}/models/info`);
            if (!response.ok) throw new Error('Failed to fetch models info');
            return await response.json();
        } catch (error) {
            console.error('Models info error:', error);
            return null;
        }
    },
};

export default weatherForecastService;
