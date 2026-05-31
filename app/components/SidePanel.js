'use client';
import { Wind, Droplets, Eye, Gauge, Sunrise, Sunset } from 'lucide-react';

function WeatherSVG({ type, accent, size = 56 }) {
    if (type === 'clear') return (
        <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
            <circle cx="28" cy="28" r="12" fill={accent} opacity="0.95" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => (
                <line key={i}
                    x1={28 + 17 * Math.cos(deg * Math.PI / 180)} y1={28 + 17 * Math.sin(deg * Math.PI / 180)}
                    x2={28 + 22 * Math.cos(deg * Math.PI / 180)} y2={28 + 22 * Math.sin(deg * Math.PI / 180)}
                    stroke={accent} strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
            ))}
        </svg>
    );
    if (type === 'rain' || type === 'drizzle') return (
        <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
            <ellipse cx="28" cy="21" rx="16" ry="10" fill="#64748b" opacity="0.85" />
            <ellipse cx="16" cy="24" rx="10" ry="8" fill="#94a3b8" opacity="0.6" />
            {[[18, 36], [24, 40], [30, 36], [24, 44], [34, 40]].map(([x, y], i) => (
                <line key={i} x1={x} y1={y} x2={x - 2} y2={y + 6} stroke={accent} strokeWidth="2" strokeLinecap="round" opacity="0.9" />
            ))}
        </svg>
    );
    if (type === 'thunderstorm') return (
        <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
            <ellipse cx="28" cy="20" rx="16" ry="10" fill="#334155" opacity="0.9" />
            <ellipse cx="16" cy="23" rx="10" ry="8" fill="#1e293b" opacity="0.7" />
            <polyline points="30,30 23,40 29,40 22,50" stroke={accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
    );
    if (type === 'snow') return (
        <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
            <ellipse cx="28" cy="20" rx="15" ry="9" fill="#cbd5e1" opacity="0.7" />
            {[[18, 34], [24, 38], [30, 38], [36, 34], [21, 44], [33, 44]].map(([x, y], i) => (
                <g key={i}>
                    <line x1={x} y1={y} x2={x} y2={y + 5} stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
                    <line x1={x - 2.5} y1={y + 2.5} x2={x + 2.5} y2={y + 2.5} stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
                </g>
            ))}
        </svg>
    );
    if (type === 'night') return (
        <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
            <path d="M34 10 C20 13 14 26 19 38 C24 50 40 50 48 42 C34 44 20 34 23 21 C25 14 30 10 34 10Z" fill={accent} opacity="0.9" />
            <circle cx="40" cy="16" r="2" fill={accent} opacity="0.5" />
            <circle cx="46" cy="24" r="1.3" fill={accent} opacity="0.4" />
        </svg>
    );
    return (
        <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
            <ellipse cx="30" cy="24" rx="16" ry="10" fill="#475569" opacity="0.85" />
            <ellipse cx="18" cy="27" rx="11" ry="8" fill="#64748b" opacity="0.7" />
            <ellipse cx="34" cy="29" rx="12" ry="8" fill="#334155" opacity="0.65" />
        </svg>
    );
}

export default function SidePanel({ weather, theme }) {
    const { main, wind, visibility, sys, weather: w, name } = weather;
    const toTime = unix => new Date(unix * 1000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

    return (
        <div style={{
            height: '100%', borderRadius: '20px', padding: '20px 18px',
            display: 'flex', flexDirection: 'column', gap: '14px',
            background: theme.panelBg,
            border: '1px solid rgba(255,255,255,0.13)',
            boxShadow: '0 4px 30px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)',
            backdropFilter: 'blur(40px)', WebkitBackdropFilter: 'blur(40px)',
            overflow: 'hidden',
        }}>

            {/* Logo */}
            <div style={{ paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '13px', fontWeight: 600, letterSpacing: '0.06em' }}>WeatherNow</p>
                <div style={{ width: '24px', height: '2px', marginTop: '5px', background: theme.accent, borderRadius: '2px' }} />
            </div>

            {/* Icon + temp */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', padding: '8px 0' }}>
                <WeatherSVG type={theme.type} accent={theme.accent} size={60} />
                <div style={{ textAlign: 'center' }}>
                    <div style={{ color: 'white', fontSize: '44px', fontWeight: 100, letterSpacing: '-2px', lineHeight: 1 }}>
                        {Math.round(main.temp)}°
                    </div>
                    <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10px', marginTop: '5px', textTransform: 'uppercase', letterSpacing: '0.14em' }}>
                        {w[0]?.description}
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '14px', fontSize: '12px' }}>
                    <span style={{ color: 'rgba(255,255,255,0.45)' }}>H <span style={{ color: 'rgba(255,255,255,0.85)', fontWeight: 500 }}>{Math.round(main.temp_max)}°</span></span>
                    <span style={{ color: 'rgba(255,255,255,0.15)' }}>|</span>
                    <span style={{ color: 'rgba(255,255,255,0.45)' }}>L <span style={{ color: 'rgba(255,255,255,0.85)', fontWeight: 500 }}>{Math.round(main.temp_min)}°</span></span>
                </div>
            </div>

            {/* Divider */}
            <div style={{ height: '1px', background: 'rgba(255,255,255,0.07)' }} />

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                {[
                    { Icon: Droplets, label: 'Humidity', value: `${main.humidity}%` },
                    { Icon: Wind, label: 'Wind', value: `${wind.speed} m/s` },
                    { Icon: Eye, label: 'Visibility', value: `${((visibility || 0) / 1000).toFixed(1)} km` },
                    { Icon: Gauge, label: 'Pressure', value: `${main.pressure} hPa` },
                ].map(({ Icon, label, value }) => (
                    <div key={label} style={{
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.09)',
                        borderRadius: '12px', padding: '10px 12px',
                    }}>
                        <Icon size={13} style={{ color: theme.accent, marginBottom: '6px', display: 'block' }} />
                        <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: '13px', fontWeight: 400 }}>{value}</div>
                        <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10px', marginTop: '2px' }}>{label}</div>
                    </div>
                ))}
            </div>

            {/* Sunrise / Sunset */}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                {[
                    { Icon: Sunrise, label: 'Sunrise', time: toTime(sys.sunrise), color: theme.accent },
                    { Icon: Sunset, label: 'Sunset', time: toTime(sys.sunset), color: '#fb923c' },
                ].map(({ Icon, label, time, color }) => (
                    <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Icon size={15} style={{ color }} />
                        <div>
                            <div style={{ color: 'rgba(255,255,255,0.25)', fontSize: '9px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{label}</div>
                            <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12px', marginTop: '2px', fontWeight: 400 }}>{time}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Location */}
            <div style={{
                marginTop: 'auto',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.09)',
                borderRadius: '10px', padding: '8px 12px',
                textAlign: 'center', color: 'rgba(255,255,255,0.5)', fontSize: '11px',
            }}>
                {name}, {sys.country}
            </div>
        </div>
    );
}