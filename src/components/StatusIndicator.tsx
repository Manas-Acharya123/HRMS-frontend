import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface StatusIndicatorProps {
    isCheckedIn: boolean;
    size?: 'sm' | 'md' | 'lg';
    showLabel?: boolean;
}

export function StatusIndicator({
    isCheckedIn,
    size = 'md',
    showLabel = false
}: StatusIndicatorProps) {
    const sizeClasses = {
        sm: 'h-2 w-2',
        md: 'h-3 w-3',
        lg: 'h-4 w-4'
    };

    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <div className="flex items-center gap-2">
                        <div
                            className={`
                ${sizeClasses[size]} 
                rounded-full 
                ${isCheckedIn
                                    ? 'bg-green-500 animate-pulse shadow-lg shadow-green-500/50'
                                    : 'bg-red-500'
                                }
              `}
                        />
                        {showLabel && (
                            <span className="text-xs font-medium text-gray-600">
                                {isCheckedIn ? 'Active' : 'Inactive'}
                            </span>
                        )}
                    </div>
                </TooltipTrigger>
                <TooltipContent side="right" className="bg-gray-900 text-white">
                    <p>{isCheckedIn ? '✅ Checked In (Active)' : '❌ Checked Out (Inactive)'}</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
}
