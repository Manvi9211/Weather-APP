'use client';
import { MapPin } from 'lucide-react';
import { getWeatherLabel } from '../utils/weatherTheme';

export default function MainHero({ weather, theme }) {
    const { name, sys, main, weather: w } = weather;
    const condition = w[0]?.main || '';
    const description = w[0]?.description || '';
    const label = getWeatherLabel(condition);
    const words = description.split(' ');
    const subtitle = words.length > 1 ? 'with ' + words.slice(1).join(' ') : '';
    const date = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

    return (
        <div style={{
            height: '100%', display: 'flex', flexDirection: 'column',
            background: theme.panelBg,
            border: '1px solid rgba(255,255,255,0.13)',
            borderRadius: '20px', padding: '24px 28px',
            boxShadow: '0 4px 30px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)',
            backdropFilter: 'blur(40px)', WebkitBackdropFilter: 'blur(40px)',
        }}>

            {/* Location + date */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '28px' }}>
                <MapPin size={13} style={{ color: theme.accent, flexShrink: 0 }} />
                <span style={{ color: 'rgba(255,255,255,0.75)', fontSize: '13px', fontWeight: 500 }}>{name}, {sys.country}</span>
                <span style={{ color: 'rgba(255,255,255,0.2)', margin: '0 4px' }}>·</span>
                <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '12px' }}>{date}</span>
            </div>

            {/* Temp + H/L */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '4px' }}>
                <div style={{
                    color: 'white', fontWeight: 100, lineHeight: 1,
                    letterSpacing: '-4px', fontSize: 'clamp(80px, 11vw, 130px)'
                }}>
                    {Math.round(main.temp)}°
                </div>
                <div style={{ marginTop: '18px', display: 'flex', flexDirection: 'column', gap: '7px' }}>
                    <div style={{
                        background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '8px', padding: '4px 12px', fontSize: '11px',
                        color: 'rgba(255,255,255,0.6)', letterSpacing: '0.04em',
                    }}>H {Math.round(main.temp_max)}°</div>
                    <div style={{
                        background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '8px', padding: '4px 12px', fontSize: '11px',
                        color: 'rgba(255,255,255,0.6)', letterSpacing: '0.04em',
                    }}>L {Math.round(main.temp_min)}°</div>
                </div>
            </div>

            {/* Condition text */}
            <div style={{ marginBottom: '6px' }}>
                <div style={{
                    color: 'rgba(255,255,255,0.85)', fontWeight: 300, letterSpacing: '-0.5px',
                    fontSize: 'clamp(30px, 4.5vw, 52px)', lineHeight: 1.1,
                }}>{label}</div>
                {subtitle && (
                    <div style={{
                        color: 'rgba(255,255,255,0.3)', fontWeight: 300, marginTop: '5px',
                        fontSize: 'clamp(14px, 2vw, 22px)',
                    }}>{subtitle}</div>
                )}
            </div>

            <div style={{ color: 'rgba(255,255,255,0.25)', fontSize: '12px', marginTop: '8px' }}>
                Feels like {Math.round(main.feels_like)}°C
            </div>

            {/* Flex spacer */}
            <div style={{ flex: 1 }} />

            {/* Bottom tagline + name */}
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '11px', lineHeight: 1.6, maxWidth: '400px' }}>
                    With real-time data and advanced technology, we provide reliable forecasts for any location around the world.
                </p>
                <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '11px', whiteSpace: 'nowrap', marginLeft: '16px' }}>
                    Built by <span style={{ color: 'rgba(255,255,255,0.55)', fontWeight: 500 }}>Your Name</span>
                </p>
            </div>
        </div>
    );
}