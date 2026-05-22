import React, { useState } from 'react';

const Avatar = ({ src, name, size = 'w-10 h-10', className = '' }) => {
    const [imgError, setImgError] = useState(false);

    // Get initials from name
    const getInitials = (userName) => {
        if (!userName) return '?';
        const parts = userName.trim().split(' ');
        if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    };

    const initials = getInitials(name);
    const hasImage = src && !src.includes('flaticon') && !imgError;

    return (
        <div className={`relative flex-shrink-0 ${size} ${className}`}>
            {hasImage ? (
                <img 
                    src={src} 
                    alt={name}
                    className={`${size} rounded-xl object-cover border border-navy/10 group-hover:border-primary-accent/50 transition-all`}
                    onError={() => setImgError(true)}
                />
            ) : (
                <div className={`${size} rounded-xl bg-gradient-to-br from-primary-accent to-secondary-accent flex items-center justify-center text-white font-bold border border-white/20 shadow-inner group-hover:scale-105 transition-all overflow-hidden`}>
                    <span className={size.includes('w-12') ? 'text-sm' : size.includes('w-16') ? 'text-lg' : 'text-[10px]'}>
                        {initials}
                    </span>
                    {/* Subtle overlay to make initials pop */}
                    <div className="absolute inset-0 bg-white/5 mix-blend-overlay" />
                </div>
            )}
        </div>
    );
};

export default Avatar;
