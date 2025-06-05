
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Info } from 'lucide-react';

interface HealthTipCardProps {
  healthTip: {
    category: string;
    tip_text: string;
    health_focus: string[];
  };
}

const HealthTipCard = ({ healthTip }: HealthTipCardProps) => {
  return (
    <Card className="hover:shadow-lg transition-all duration-300 border border-accent/10 hover:border-accent/20 bg-white/80 backdrop-blur-sm lg:col-span-2 xl:col-span-1">
      <CardHeader className="pb-2 px-4 sm:px-6 pt-4 sm:pt-6">
        <CardTitle className="text-base sm:text-lg font-medium flex items-center text-primary">
          <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-accent to-accent/80 rounded-lg flex items-center justify-center mr-2 sm:mr-3 flex-shrink-0">
            <Info className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
          </div>
          <span className="truncate">Health Tip</span>
        </CardTitle>
        <CardDescription className="text-accent text-xs sm:text-sm">{healthTip.category}</CardDescription>
      </CardHeader>
      <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
        <div className="bg-gradient-to-br from-accent/10 to-accent/5 p-3 sm:p-4 rounded-lg border border-accent/20">
          <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">{healthTip.tip_text}</p>
          <div className="mt-3 sm:mt-4 flex flex-wrap gap-1 sm:gap-2">
            {healthTip.health_focus && healthTip.health_focus.map((focus: string) => (
              <span key={focus} className="inline-flex items-center px-2 py-0.5 sm:py-1 bg-accent/20 text-xs rounded-full text-accent font-medium">
                {focus}
              </span>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default HealthTipCard;
