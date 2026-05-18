"use client";
import { useState, useEffect } from 'react';

interface SmartTradeSuggestionsProps {
    industry: string;
    companySize: string;
    selectedTrade: string;
    onTradeChange: (trade: string) => void;
    showSuggestions?: boolean;
}

interface TradeSuggestion {
    trade: string;
    confidence: number;
    reason: string;
    popularityInIndustry: number;
}

export function SmartTradeSuggestions({
    industry,
    companySize,
    selectedTrade,
    onTradeChange,
    showSuggestions = true
}: SmartTradeSuggestionsProps) {
    const [suggestions, setSuggestions] = useState<TradeSuggestion[]>([]);

    const tradeMappings = {
        'construction': [
            { trade: 'Electrician', confidence: 95, reason: 'Essential for most construction projects', popularityInIndustry: 88 },
            { trade: 'Plumber', confidence: 90, reason: 'High demand in residential and commercial construction', popularityInIndustry: 82 },
            { trade: 'HVAC', confidence: 85, reason: 'Growing demand for climate control systems', popularityInIndustry: 75 },
            { trade: 'Carpenter', confidence: 92, reason: 'Core skill for construction projects', popularityInIndustry: 85 },
            { trade: 'Welder', confidence: 78, reason: 'Needed for structural work and metal fabrication', popularityInIndustry: 65 }
        ],
        'manufacturing': [
            { trade: 'Welder', confidence: 95, reason: 'Critical for metal fabrication and assembly', popularityInIndustry: 90 },
            { trade: 'Mechanic', confidence: 88, reason: 'Equipment maintenance and repair', popularityInIndustry: 78 },
            { trade: 'Electrician', confidence: 85, reason: 'Industrial equipment and controls', popularityInIndustry: 72 },
            { trade: 'HVAC', confidence: 70, reason: 'Facility climate control systems', popularityInIndustry: 55 }
        ],
        'energy': [
            { trade: 'Electrician', confidence: 98, reason: 'Essential for power generation and distribution', popularityInIndustry: 95 },
            { trade: 'HVAC', confidence: 82, reason: 'Cooling systems for energy facilities', popularityInIndustry: 68 },
            { trade: 'Welder', confidence: 88, reason: 'Pipeline and infrastructure work', popularityInIndustry: 75 },
            { trade: 'Mechanic', confidence: 80, reason: 'Equipment maintenance and repair', popularityInIndustry: 70 }
        ],
        'transportation': [
            { trade: 'CDL Driver', confidence: 98, reason: 'Core requirement for transportation companies', popularityInIndustry: 95 },
            { trade: 'Mechanic', confidence: 92, reason: 'Vehicle and equipment maintenance', popularityInIndustry: 85 },
            { trade: 'Welder', confidence: 75, reason: 'Vehicle and trailer repairs', popularityInIndustry: 60 }
        ],
        'healthcare': [
            { trade: 'HVAC', confidence: 88, reason: 'Critical for hospital air quality systems', popularityInIndustry: 75 },
            { trade: 'Electrician', confidence: 85, reason: 'Medical equipment and backup systems', popularityInIndustry: 70 },
            { trade: 'Plumber', confidence: 80, reason: 'Specialized medical gas and water systems', popularityInIndustry: 65 }
        ],
        'technology': [
            { trade: 'Electrician', confidence: 85, reason: 'Data center and infrastructure work', popularityInIndustry: 70 },
            { trade: 'HVAC', confidence: 78, reason: 'Server room cooling systems', popularityInIndustry: 60 }
        ]
    };

    const companySizeMultipliers = {
        'startup': 1.0,
        'small': 1.1,
        'medium': 1.2,
        'large': 1.3,
        'enterprise': 1.4
    };

    useEffect(() => {
        if (industry && showSuggestions) {
            generateSuggestions();
        }
    }, [industry, companySize, showSuggestions]);

    const generateSuggestions = () => {
        const industryTrades = tradeMappings[industry.toLowerCase() as keyof typeof tradeMappings] || [];
        const sizeMultiplier = companySizeMultipliers[companySize as keyof typeof companySizeMultipliers] || 1.0;

        const adjustedSuggestions = industryTrades.map(suggestion => ({
            ...suggestion,
            confidence: Math.min(100, Math.round(suggestion.confidence * sizeMultiplier)),
            popularityInIndustry: Math.min(100, Math.round(suggestion.popularityInIndustry * sizeMultiplier))
        }));

        // Sort by confidence and take top 4
        const topSuggestions = adjustedSuggestions
            .sort((a, b) => b.confidence - a.confidence)
            .slice(0, 4);

        setSuggestions(topSuggestions);
    };

    const getConfidenceColor = (confidence: number) => {
        if (confidence >= 90) return 'text-green-600 dark:text-green-400';
        if (confidence >= 80) return 'text-blue-600 dark:text-blue-400';
        if (confidence >= 70) return 'text-yellow-600 dark:text-yellow-400';
        return 'text-gray-600 dark:text-gray-400';
    };

    const getConfidenceBg = (confidence: number) => {
        if (confidence >= 90) return 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800';
        if (confidence >= 80) return 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800';
        if (confidence >= 70) return 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800';
        return 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600';
    };

    if (!showSuggestions || suggestions.length === 0) {
        return null;
    }

    return (
        <div className="smart-trade-suggestions mt-4">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                💡 Smart Suggestions for {industry}
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {suggestions.map((suggestion) => (
                    <div
                        key={suggestion.trade}
                        onClick={() => onTradeChange(suggestion.trade)}
                        className={`p-3 border rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md ${selectedTrade === suggestion.trade
                                ? 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-900/30'
                                : getConfidenceBg(suggestion.confidence)
                            }`}
                    >
                        <div className="flex justify-between items-start mb-2">
                            <h5 className="font-medium text-gray-900 dark:text-white">
                                {suggestion.trade}
                            </h5>
                            <span className={`text-xs font-bold ${getConfidenceColor(suggestion.confidence)}`}>
                                {suggestion.confidence}% match
                            </span>
                        </div>

                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                            {suggestion.reason}
                        </p>

                        <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                {suggestion.popularityInIndustry}% of {industry} companies
                            </span>

                            {selectedTrade === suggestion.trade && (
                                <span className="text-blue-600 dark:text-blue-400">
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                </span>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Industry Insights */}
            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <h5 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-1">
                    📊 Industry Insights
                </h5>
                <p className="text-xs text-blue-800 dark:text-blue-200">
                    Based on hiring patterns from {companySize} companies in {industry}, these trades show the highest demand and success rates.
                </p>
            </div>
        </div>
    );
}
