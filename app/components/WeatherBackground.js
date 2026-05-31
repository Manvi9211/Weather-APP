'use client';
import { useEffect, useState } from 'react';

function Rain() {
    const [drops, setDrops] = useState([]);
    useEffect(() => {
        setDrops(Array.from({ length: 70 }, (_, i) => ({
            id: i, left: `${Math.random() * 100}%`,
            height: `${Math.random() * 50 + 35}px`,
            duration: `${Math.random() * 0.4 + 0.3}s`,
            delay: `${Math.random() * 2}s`,
            opacity: Math.random() * 0.35 + 0.08,
        })));
    }, []);
    return (
        <div className="rain-container">
            {drops.map(d => (
                <div key={d.id} className="raindrop" style={{
                    left: d.left, height: d.height,
                    animationDuration: d.duration, animationDelay: d.delay, opacity: d.opacity
                }} />
            ))}
        </div>
    );
}

function Stars() {
    const [stars, setStars] = useState([]);
    useEffect(() => {
        setStars(Array.from({ length: 100 }, (_, i) => ({
            id: i, left: `${Math.random() * 100}%`, top: `${Math.random() * 75}%`,
            size: `${Math.random() * 1.5 + 0.8}px`,
            duration: `${Math.random() * 3 + 2}s`, delay: `${Math.random() * 3}s`,
        })));
    }, []);
    return (
        <div className="rain-container">
            {stars.map(s => (
                <div key={s.id} className="star" style={{
                    left: s.left, top: s.top, width: s.size, height: s.size,
                    animationDuration: s.duration, animationDelay: s.delay
                }} />
            ))}
        </div>
    );
}

function Snow() {
    const [flakes, setFlakes] = useState([]);
    useEffect(() => {
        setFlakes(Array.from({ length: 40 }, (_, i) => ({
            id: i, left: `${Math.random() * 100}%`,
            size: `${Math.random() * 4 + 3}px`,
            duration: `${Math.random() * 5 + 5}s`, delay: `${Math.random() * 4}s`,
        })));
    }, []);
    return (
        <div className="rain-container">
            {flakes.map(f => (
                <div key={f.id} className="snowflake" style={{
                    left: f.left, width: f.size, height: f.size,
                    animationDuration: f.duration, animationDelay: f.delay
                }} />
            ))}
        </div>
    );
}

export default function WeatherBackground({ type }) {
    return (
        <>
            {(type === 'rain') && <Rain />}
            {(type === 'thunderstorm') && <><Rain /><div className="rain-container lightning-overlay" style={{ background: 'rgba(180,160,255,1)' }} /></>}
            {type === 'snow' && <Snow />}
            {type === 'night' && <Stars />}
        </>
    );
}