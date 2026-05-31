'use client';
import { getDayName, getHour, isNightHour } from '../utils/weatherTheme';

function WeatherDot({ type, isNight, accent, size = 12 }) {
    const c = type?.toLowerCase();
    const colors = {
        clear: isNight ? '#818cf8' : '#fbbf24',
        rain: '#60a5fa', drizzle: '#60a5fa',
        thunderstorm: '#a78bfa', snow: '#bae6fd',
        clouds: '#94a3b8', mist: '#94a3b8', fog: '#94a3b8', haze: '#94a3b8',
    };
    return (
        <div style={{
            width: size, height: size, borderRadius: '50%', flexShrink: 0,
            background: colors[c] || accent || '#94a3b8', opacity: 0.9,
        }} />
    );
}

export default function ForecastPanel({ data, timezone, theme }) {
    if (!data) return null;

    const hourly = data.list.slice(0, 6);
    const daily = [];
    const seen = new Set();
    for (const item of data.list) {
        const day = getDayName(item.dt, timezone);
        if (!seen.has(day) && daily.length < 6) { seen.add(day); daily.push(item); }
    }

    const temps = daily.map(d => d.main.temp_max);
    const minT = Math.min(...temps);
    const maxT = Math.max(...temps);

    const panel = {
        borderRadius: '20px', padding: '18px 16px',
        display: 'flex', flexDirection: 'column', gap: '16px',
        height: '100%', overflow: 'hidden',
        background: theme.panelBg,
        border: '1px solid rgba(255,255,255,0.13)',
        boxShadow: '0 4px 30px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)',
        backdropFilter: 'blur(40px)', WebkitBackdropFilter: 'blur(40px)',
    };

    const sectionLabel = {
        color: 'rgba(255,255,255,0.3)', fontSize: '9px',
        textTransform: 'uppercase', letterSpacing: '0.16em', marginBottom: '10px',
    };

    return (
        <div style={panel}>

            {/* Hourly */}
            <div>
                <p style={sectionLabel}>Hourly</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: '4px' }}>
                    {hourly.map((item, i) => (
                        <div key={i} style={{
                            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
                            padding: '8px 2px', borderRadius: '10px',
                            background: i === 0 ? theme.accentMuted : 'rgba(255,255,255,0.04)',
                            border: i === 0 ? `1px solid ${theme.accent}30` : '1px solid rgba(255,255,255,0.05)',
                        }}>
                            <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '9px' }}>
                                {i === 0 ? 'Now' : getHour(item.dt, timezone)}
                            </span>
                            <WeatherDot type={item.weather[0]?.main} isNight={isNightHour(item.dt, timezone)} accent={theme.accent} size={11} />
                            <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: '11px', fontWeight: 300 }}>
                                {Math.round(item.main.temp)}°
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            <div style={{ height: '1px', background: 'rgba(255,255,255,0.07)' }} />

            {/* 6-day forecast */}
            <div style={{ flex: 1 }}>
                <p style={sectionLabel}>6-Day Forecast</p>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {daily.map((item, i) => {
                        const barPct = maxT === minT ? 50 : ((item.main.temp_max - minT) / (maxT - minT)) * 65 + 20;
                        return (
                            <div key={i} style={{
                                display: 'flex', alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '9px 8px', borderRadius: '10px',
                                background: i === 0 ? 'rgba(255,255,255,0.06)' : 'transparent',
                                gap: '8px',
                            }}>
                                <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px', width: '30px', fontWeight: i === 0 ? 500 : 400 }}>
                                    {i === 0 ? 'Today' : getDayName(item.dt, timezone)}
                                </span>
                                <WeatherDot type={item.weather[0]?.main} accent={theme.accent} size={9} />
                                <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'flex-end' }}>
                                    <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: '11px' }}>
                                        {Math.round(item.main.temp_min)}°
                                    </span>
                                    <div style={{ width: '36px', height: '2px', borderRadius: '2px', background: 'rgba(255,255,255,0.1)' }}>
                                        <div style={{
                                            height: '100%', borderRadius: '2px',
                                            background: `linear-gradient(90deg, ${theme.accent}50, ${theme.accent})`,
                                            width: `${barPct}%`,
                                        }} />
                                    </div>
                                    <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: '11px', width: '26px', textAlign: 'right' }}>
                                        {Math.round(item.main.temp_max)}°
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}