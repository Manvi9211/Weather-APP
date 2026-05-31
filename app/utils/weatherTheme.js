export function getTheme(weatherMain, dt, sunrise, sunset) {
    const isNight = !dt || dt < sunrise || dt > sunset;
    const c = weatherMain?.toLowerCase();

    if (isNight) return {
        gradient: 'linear-gradient(145deg, #06061a 0%, #0a0a24 45%, #0d0d30 75%, #080818 100%)',
        panelBg: 'rgba(12,14,35,0.88)',
        accent: '#818cf8', accentMuted: 'rgba(129,140,248,0.15)',
        type: 'night',
    };
    switch (c) {
        case 'clear': return {
            gradient: 'linear-gradient(145deg, #0a1f3d 0%, #0d2d5a 35%, #1a4a7a 65%, #8b4513 100%)',
            panelBg: 'rgba(8,18,42,0.88)',
            accent: '#fbbf24', accentMuted: 'rgba(251,191,36,0.15)',
            type: 'clear',
        };
        case 'rain': case 'drizzle': return {
            gradient: 'linear-gradient(145deg, #060e1a 0%, #0a1828 40%, #0f2238 70%, #080f1e 100%)',
            panelBg: 'rgba(6,12,24,0.90)',
            accent: '#60a5fa', accentMuted: 'rgba(96,165,250,0.15)',
            type: 'rain',
        };
        case 'thunderstorm': return {
            gradient: 'linear-gradient(145deg, #04040e 0%, #080812 35%, #100c1e 65%, #060410 100%)',
            panelBg: 'rgba(8,6,20,0.92)',
            accent: '#a78bfa', accentMuted: 'rgba(167,139,250,0.15)',
            type: 'thunderstorm',
        };
        case 'snow': return {
            gradient: 'linear-gradient(145deg, #0f1e30 0%, #152840 40%, #1c3454 70%, #0f1e30 100%)',
            panelBg: 'rgba(12,20,36,0.88)',
            accent: '#bae6fd', accentMuted: 'rgba(186,230,253,0.15)',
            type: 'snow',
        };
        case 'clouds': default: return {
            gradient: 'linear-gradient(145deg, #0a1018 0%, #121e2c 40%, #1a2a3c 70%, #0a1018 100%)',
            panelBg: 'rgba(10,14,24,0.90)',
            accent: '#94a3b8', accentMuted: 'rgba(148,163,184,0.15)',
            type: 'clouds',
        };
    }
}

export function getDayName(unix, timezone) {
    const d = new Date((unix + timezone) * 1000);
    return d.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
}

export function getHour(unix, timezone) {
    const d = new Date((unix + timezone) * 1000);
    const h = d.getUTCHours();
    return `${h % 12 || 12} ${h >= 12 ? 'PM' : 'AM'}`;
}

export function isNightHour(unix, timezone) {
    const d = new Date((unix + timezone) * 1000);
    const h = d.getUTCHours();
    return h < 6 || h >= 20;
}

export function getWeatherLabel(main) {
    const map = {
        clear: 'Clear', clouds: 'Cloudy', rain: 'Rainy',
        drizzle: 'Drizzle', thunderstorm: 'Stormy',
        snow: 'Snowing', mist: 'Misty', fog: 'Foggy', haze: 'Hazy',
    };
    return map[main?.toLowerCase()] || main || 'Unknown';
}