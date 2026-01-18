import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, LogIn, LogOut } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function CheckInButton() {
    const [isCheckedIn, setIsCheckedIn] = useState(false);
    const [loading, setLoading] = useState(false);
    const [lastCheckIn, setLastCheckIn] = useState<string>("");
    const { toast } = useToast();

    useEffect(() => {
        const userEmail = localStorage.getItem("userEmail");
        const stored = localStorage.getItem(`checkIn_${userEmail}`);
        const storedTime = localStorage.getItem(`checkInTime_${userEmail}`);

        if (stored === "true") {
            setIsCheckedIn(true);
            if (storedTime) {
                const time = new Date(storedTime).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                });
                setLastCheckIn(time);
            }
        }
    }, []);

    const handleToggle = () => {
        setLoading(true);
        const newStatus = !isCheckedIn;
        const userEmail = localStorage.getItem("userEmail");

        setTimeout(() => {
            setIsCheckedIn(newStatus);
            localStorage.setItem(`checkIn_${userEmail}`, newStatus.toString());

            if (newStatus) {
                const now = new Date();
                const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                setLastCheckIn(time);
                localStorage.setItem(`checkInTime_${userEmail}`, now.toISOString());
                toast({
                    title: "Checked In ✅",
                    description: "You're now checked in for work",
                });
            } else {
                localStorage.removeItem(`checkInTime_${userEmail}`);
                toast({
                    title: "Checked Out ❌",
                    description: "You're now checked out",
                });
            }

            // Dispatch custom event to update manager's view
            window.dispatchEvent(new CustomEvent('checkInStatusChanged', {
                detail: { email: userEmail, isCheckedIn: newStatus }
            }));

            setLoading(false);
        }, 500);
    };

    return (
        <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
                {isCheckedIn && lastCheckIn && (
                    <p className="text-xs text-gray-500">Since {lastCheckIn}</p>
                )}
            </div>
            <Button
                onClick={handleToggle}
                disabled={loading}
                className={`
          ${isCheckedIn ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}
          text-white font-semibold transition-all duration-200 shadow-md hover:shadow-lg
        `}
            >
                {loading ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                    </>
                ) : isCheckedIn ? (
                    <>
                        <LogOut className="mr-2 h-4 w-4" />
                        Check Out
                    </>
                ) : (
                    <>
                        <LogIn className="mr-2 h-4 w-4" />
                        Check In
                    </>
                )}
            </Button>
        </div>
    );
}
