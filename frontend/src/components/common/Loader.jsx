import React from 'react';
import { Briefcase } from 'lucide-react';

const Loader = () => {
    return (
        <div className="flex flex-col items-center justify-center space-y-6">
            <div className="relative flex items-center justify-center">
                {/* Rotating Gradient Ring */}
                <div className="modern-loader-ring" />
                
                {/* Floating Icon in Middle */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <Briefcase className="w-8 h-8 text-primary-accent modern-loader-icon" />
                </div>
            </div>
            
            <div className="flex flex-col items-center space-y-2">
                <span className="text-sm font-bold uppercase tracking-[0.2em] text-navy/40 animate-pulse">
                    Initializing
                </span>
                <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary-accent animate-bounce [animation-delay:-0.3s]" />
                    <div className="w-1.5 h-1.5 rounded-full bg-secondary-accent animate-bounce [animation-delay:-0.15s]" />
                    <div className="w-1.5 h-1.5 rounded-full bg-highlight animate-bounce" />
                </div>
            </div>
        </div>
    );
};

export default Loader;
